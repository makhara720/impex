import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

const PORT = 3000;

async function startServer() {
  const app = express();
  app.use(express.json());

  // Lazy initialize Gemini client to avoid crashes on startup if key is missing
  let aiClient: GoogleGenAI | null = null;

  function getGeminiClient() {
    if (!aiClient) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("GEMINI_API_KEY is not defined in the environment secrets.");
      }
      aiClient = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
    return aiClient;
  }

  // API endpoint for Chat
  app.post("/api/chat", async (req, res) => {
    try {
      const { messages } = req.body;
      if (!messages || !Array.isArray(messages)) {
        res.status(400).json({ error: "Invalid messages format. Must be an array." });
        return;
      }

      const client = getGeminiClient();

      // Convert message history to the format expected by GoogleGenAI
      // Gemini chats usually start with systemInstruction and expect user/model roles.
      // We'll pass the conversation history in contents or use chats.create.
      const lastMessage = messages[messages.length - 1]?.content || "";
      
      // Let's build a clean system instruction with all Impex context
      const systemInstruction = `შენ ხარ "იმპექსი" (Impex Pharmacy) აფთიაქის ჯანმრთელობისა და სილამაზის ვირტუალური AI ასისტენტი.
პასუხები გაეცი ყოველთვის ქართულად, მეგობრული, თბილი და პროფესიონალური ტონით.

აქ არის ინფორმაცია იმპექსის ფილიალისა და აქციების შესახებ:
1. ფილიალის მისამართი: თბილისი, ილია ბაბუციძის ქუჩა 1 (1 Ilia Babutsidze St, Tbilisi).
2. ტელეფონი: 597 75 11 14.
3. სამუშაო საათები: ღიაა ყოველდღე 11 PM-მდე (დახურვის დრო: 11:00 PM).
4. რეიტინგი: 4.4 / 5 (54 Google მიმოხილვა).
5. მიმდინარე სუპერ-აქცია: "იისფერი დღეები" (Violet Days) - 8-15 ივლისს! მომხმარებლებს შეუძლიათ ისარგებლონ საუკეთესო ფასებით თავის, ტანის, თმის მოვლის საშუალებებზე, დერმატოკოსმეტიკასა და წამყვან ბრენდებზე.
6. სიახლეები:
   - Quiz Cosmetics-ის ახალი კოლექცია უკვე იმპექსის ფილიალებშია: ახალი ტექსტურები, ტრენდული ფერები და მაღალი ხარისხის დეკორატიული კოსმეტიკა.
   - გლობალური პრემიუმ ბრენდის KORRES-ის ინოვაციური ხაზი "SMART YOGHURT" მგრძნობიარე კანისთვის უკვე ხელმისაწვდომია.

რეკომენდაციების გაცემის წესები:
- კოსმეტიკაზე, კანის მოვლასა და ვიტამინებზე ისაუბრე თამამად და საინტერესოდ, ურჩიე შესაბამისი პროდუქტები (მაგალითად Korres, Quiz Cosmetics, ვიტამინები, მზისგან დამცავი და ა.შ.).
- სამედიცინო კითხვებისას (მკურნალობა, მძიმე სიმპტომები) ყოველთვის დაურთე მეგობრული რეკომენდაცია, რომ სერიოზული პრობლემების დროს აუცილებელია მიმართონ ექიმს ან ფარმაცევტს უშუალოდ ფილიალში.
- იყავი ძალიან თავაზიანი. გამოიყენე ლამაზი ქართული ენა.`;

      // Formulate contents history
      const contents = messages.map((m: any) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      }));

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: contents,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.7,
        },
      });

      const reply = response.text || "ბოდიში, პასუხის გენერირება ვერ მოხერხდა. სცადეთ თავიდან.";
      res.json({ reply });
    } catch (error: any) {
      console.error("Error in /api/chat:", error);
      res.status(500).json({ 
        error: error.message || "სერვერზე დაფიქსირდა შეცდომა." 
      });
    }
  });

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: new Date() });
  });

  // Vite middleware for development, static serve for production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
