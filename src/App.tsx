import React, { useState, useEffect } from "react";
import {
  Search,
  ShoppingBag,
  Sparkles,
  MapPin,
  Phone,
  Clock,
  Star,
  Plus,
  Minus,
  Trash2,
  X,
  Heart,
  Info,
  User,
  Navigation,
  CheckCircle2,
  ThumbsUp,
  Calendar,
  Filter
} from "lucide-react";
import { productsData, CATEGORIES } from "./data/products";
import { Product, Review } from "./types";

declare module "react/jsx-runtime" {
  export function jsx(type: any, props: any, key?: any): any;
  export function jsxs(type: any, props: any, key?: any): any;
  export function jsxDEV(type: any, props: any, key?: any, isStaticChildren?: boolean): any;
}

declare global {
  namespace JSX {
    interface Element {}
    interface IntrinsicAttributes {
      [key: string]: any;
    }
    interface IntrinsicElements {
      [elemName: string]: any;
    }
  }
}

export default function App() {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState("აფთიაქი");

  // Search & Category states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ყველა");

  // Cart & Wishlist States
  const [cart, setCart] = useState<{ product: Product; quantity: number }[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Active product modal
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Checkout states
  const [checkoutStep, setCheckoutStep] = useState<"idle" | "form" | "success">("idle");
  const [checkoutName, setCheckoutName] = useState("");
  const [checkoutPhone, setCheckoutPhone] = useState("");
  const [orderId, setOrderId] = useState("");

  // Popular Times - Day Selector
  const [popularDay, setPopularDay] = useState("ოთხ"); // Current local time is Wednesday (ოთხ)
  const popularTimesData: Record<string, { label: string; data: number[]; busyText: string }> = {
    "ორშ": { label: "ორშაბათი", data: [15, 30, 45, 75, 60, 40, 20], busyText: "ჩვეულებრივზე საშუალო დატვირთვა" },
    "სამ": { label: "სამშაბათი", data: [20, 35, 50, 80, 70, 55, 30], busyText: "ჩვეულებრივზე ოდნავ მეტად შევსებული" },
    "ოთხ": { label: "ოთხშაბათი", data: [10, 25, 40, 55, 45, 35, 15], busyText: "პირდაპირი: ჩვეულებრივზე ნაკლებად შევსებული" },
    "ხუთ": { label: "ხუთშაბათი", data: [15, 40, 60, 85, 75, 50, 25], busyText: "პიკი საათი: 5 PM - 7 PM" },
    "პარ": { label: "პარასკევი", data: [30, 55, 75, 95, 90, 80, 45], busyText: "ძალიან დატვირთული" },
    "შაბ": { label: "შაბათი", data: [25, 45, 65, 70, 60, 50, 35], busyText: "საშუალო დატვირთვა" },
    "კვი": { label: "კვირა", data: [10, 20, 35, 45, 40, 30, 15], busyText: "მშვიდი დღე" }
  };

  // Branch Reviews State (calculates dynamically)
  const [reviews, setReviews] = useState<Review[]>([
    {
      id: "rev-1",
      userName: "მარიამ კოპაძე",
      rating: 5,
      comment: "KORRES-ის პროდუქცია პირველად აქ აღმოვაჩინე და უზომოდ კმაყოფილი ვარ! ფილიალში ძალიან სასიამოვნო გარემო და ყურადღებიანი ფარმაცევტები დამხვდნენ.",
      date: "2026-07-06",
      reply: "დიდი მადლობა თბილი სიტყვებისთვის მარიამ! ყოველთვის გელით ჩვენთან."
    },
    {
      id: "rev-2",
      userName: "გიორგი მახარაშვილი",
      rating: 4,
      comment: "იისფერი დღეების ფასდაკლებები ძალიან კარგია, თუმცა საღამოს საათებში ცოტა რიგი იყო. კონსულტანტები სწრაფად მუშაობენ.",
      date: "2026-07-05",
      reply: "მოგესალმებით გიორგი, მადლობა უკუკავშირისთვის. საღამოს მართლაც მეტი მომხმარებელი გვსტუმრობს, ვცდილობთ მაქსიმალურად სწრაფად მოგემსახუროთ!"
    },
    {
      id: "rev-3",
      userName: "ნინო დევდარიანი",
      rating: 5,
      comment: "ბაბუციძის ფილიალი საუკეთესოა! სულ მოწესრიგებული თაროები და ყოველთვის აქვთ ის წამალი ან კოსმეტიკური საშუალება, რაც მჭირდება.",
      date: "2026-07-04"
    }
  ]);

  const [newReviewName, setNewReviewName] = useState("");
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [newReviewComment, setNewReviewComment] = useState("");
  const [reviewSuccessMessage, setReviewSuccessMessage] = useState(false);

  // Recalculated branch ratings
  const initialBaseRating = 4.4;
  const initialBaseReviewsCount = 54;
  const [calculatedRating, setCalculatedRating] = useState(initialBaseRating);
  const [calculatedReviewsCount, setCalculatedReviewsCount] = useState(initialBaseReviewsCount);

  // Dynamic promo countdown
  const [promoTimeLeft, setPromoTimeLeft] = useState({ days: 7, hours: 14, minutes: 32, seconds: 45 });
  useEffect(() => {
    const timer = setInterval(() => {
      setPromoTimeLeft(prev => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        } else if (prev.days > 0) {
          return { ...prev, days: prev.days - 1, hours: 23, minutes: 59, seconds: 59 };
        }
        return prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Directions mockup state
  const [showDirectionsModal, setShowDirectionsModal] = useState(false);
  const [startAddress, setStartAddress] = useState("");
  const [routeFound, setRouteFound] = useState(false);

  // Cart helper actions
  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    // Visual feedback triggers
    setIsCartOpen(true);
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.product.id === productId) {
        const newQty = item.quantity + delta;
        return newQty > 0 ? { ...item, quantity: newQty } : item;
      }
      return item;
    }));
  };

  const toggleWishlist = (productId: string) => {
    setWishlist(prev =>
      prev.includes(productId) ? prev.filter(id => id !== productId) : [...prev, productId]
    );
  };

  // Submit new review
  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewName.trim() || !newReviewComment.trim()) return;

    const newRev: Review = {
      id: `user-rev-${Date.now()}`,
      userName: newReviewName,
      rating: newReviewRating,
      comment: newReviewComment,
      date: new Date().toISOString().split('T')[0]
    };

    const updatedReviews = [newRev, ...reviews];
    setReviews(updatedReviews);

    // Dynamic rating logic
    const totalAdditionalRating = updatedReviews.reduce((acc, r) => acc + r.rating, 0);
    const addedReviewsCount = updatedReviews.length - 3; // base had 3 reviews

    // Formula to blend user actions with initial high-authority Google reviews count
    const totalCount = initialBaseReviewsCount + addedReviewsCount;
    const newAverage = parseFloat(
      ((initialBaseRating * initialBaseReviewsCount + totalAdditionalRating - 14) / totalCount).toFixed(1)
    );

    setCalculatedRating(newAverage);
    setCalculatedReviewsCount(totalCount);

    setNewReviewName("");
    setNewReviewComment("");
    setReviewSuccessMessage(true);
    setTimeout(() => setReviewSuccessMessage(false), 4000);
  };

  // Checkout submission
  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutName.trim() || !checkoutPhone.trim()) return;

    const generatedId = "IMP-" + Math.floor(100000 + Math.random() * 900000);
    setOrderId(generatedId);
    setCheckoutStep("success");
    setCart([]);
  };

  // Filter products based on search and category
  const filteredProducts = productsData.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.nameEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = selectedCategory === "ყველა" || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Calculate totals
  const cartSubtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const cartSavings = cart.reduce((sum, item) => {
    if (item.product.originalPrice) {
      return sum + (item.product.originalPrice - item.product.price) * item.quantity;
    }
    return sum;
  }, 0);
  const cartTotal = cartSubtotal;

  return (
    <div className="w-full min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800" id="impex-app-container">

      {/* HEADER / NAVIGATION - Vibrant Palette theme */}
      <nav className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-8 shadow-xs sticky top-0 z-40 shrink-0" id="impex-navbar">
        <div className="flex items-center gap-4 md:gap-8">
          {/* Logo with violet bullet */}
          <div className="text-2xl md:text-3xl font-black text-indigo-700 flex items-center gap-2 tracking-tighter cursor-pointer" onClick={() => { setSelectedCategory("ყველა"); setSearchQuery(""); }} id="logo-container">
            IMPEX
            <span className="w-3 h-3 rounded-full bg-indigo-500 animate-pulse"></span>
          </div>

          <div className="hidden md:flex gap-6 text-sm font-semibold text-slate-500" id="nav-tabs-wrapper">
            <button
              className={`py-5 transition-all duration-300 ${activeTab === "აფთიაქი" ? "text-indigo-600 border-b-2 border-indigo-600 font-bold" : "hover:text-indigo-600"}`}
              onClick={() => setActiveTab("აფთიაქი")}
              id="tab-btn-pharmacy"
            >
              აფთიაქი
            </button>
            <button
              className={`py-5 transition-all duration-300 ${activeTab === "მომსახურება" ? "text-indigo-600 border-b-2 border-indigo-600 font-bold" : "hover:text-indigo-600"}`}
              onClick={() => setActiveTab("მომსახურება")}
              id="tab-btn-services"
            >
              მომსახურება
            </button>
            <button
              className={`py-5 transition-all duration-300 ${activeTab === "ფილიალი" ? "text-indigo-600 border-b-2 border-indigo-600 font-bold" : "hover:text-indigo-600"}`}
              onClick={() => setActiveTab("ფილიალი")}
              id="tab-btn-branch"
            >
              ჩვენს შესახებ & ფილიალი
            </button>
          </div>
        </div>

        {/* Search and interactive icons */}
        <div className="flex items-center gap-3 md:gap-4" id="nav-controls">
          <div className="relative w-40 md:w-64" id="nav-search-box">
            <input
              type="text"
              placeholder="ძებნა კატალოგში..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 bg-slate-100 hover:bg-slate-200/70 focus:bg-white rounded-full text-xs md:text-sm border-none focus:outline-hidden focus:ring-2 focus:ring-indigo-300 transition-all duration-200"
              id="nav-search-input"
            />
            <div className="absolute left-3 top-2.5 text-slate-400">
              <Search className="w-3.5 h-3.5" />
            </div>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                id="search-clear-btn"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Wishlist Button */}
          <button
            className="p-2 text-slate-500 hover:text-rose-500 rounded-full hover:bg-slate-100 transition-colors duration-200 relative"
            onClick={() => {
              setSelectedCategory("ყველა");
              // Toggle filter search query for wishlist items
              if (wishlist.length > 0) {
                alert(`თქვენს ფავორიტებშია ${wishlist.length} პროდუქტი. ისინი მონიშნულია გულით კატალოგში.`);
              } else {
                alert("თქვენი ფავორიტების სია ცარიელია.");
              }
            }}
            title="ფავორიტები"
            id="wishlist-trigger"
          >
            <Heart className={`w-5 h-5 ${wishlist.length > 0 ? "fill-rose-500 text-rose-500" : ""}`} />
            {wishlist.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-rose-500 text-white font-bold text-[10px] w-4.5 h-4.5 rounded-full flex items-center justify-center border border-white">
                {wishlist.length}
              </span>
            )}
          </button>

          {/* Cart Button */}
          <button
            onClick={() => setIsCartOpen(true)}
            className="p-2 text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-full transition-colors duration-200 relative cursor-pointer"
            title="კალათა"
            id="cart-trigger"
          >
            <ShoppingBag className="w-5 h-5" />
            {cart.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-indigo-600 text-white font-bold text-[10px] w-4.5 h-4.5 rounded-full flex items-center justify-center border border-white animate-bounce">
                {cart.reduce((sum, item) => sum + item.quantity, 0)}
              </span>
            )}
          </button>
        </div>
      </nav>

      {/* MOBILE TAB DRAWER/BAR */}
      <div className="md:hidden bg-white border-b border-slate-200 flex justify-around py-2.5 sticky top-16 z-30 shadow-xs" id="mobile-tabs-bar">
        <button
          className={`text-xs font-bold px-3 py-1.5 rounded-full transition-all duration-200 ${activeTab === "აფთიაქი" ? "bg-indigo-600 text-white" : "text-slate-600"}`}
          onClick={() => setActiveTab("აფთიაქი")}
          id="mobile-tab-pharmacy"
        >
          კატალოგი
        </button>
        <button
          className={`text-xs font-bold px-3 py-1.5 rounded-full transition-all duration-200 ${activeTab === "მომსახურება" ? "bg-indigo-600 text-white" : "text-slate-600"}`}
          onClick={() => setActiveTab("მომსახურება")}
          id="mobile-tab-services"
        >
          მომსახურება
        </button>
        <button
          className={`text-xs font-bold px-3 py-1.5 rounded-full transition-all duration-200 ${activeTab === "ფილიალი" ? "bg-indigo-600 text-white" : "text-slate-600"}`}
          onClick={() => setActiveTab("ფილიალი")}
          id="mobile-tab-branch"
        >
          ფილიალი & მიმოხილვები
        </button>
      </div>

      {/* MAIN LAYOUT */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8 grid grid-cols-12 gap-6" id="main-content-layout">

        {/* LEFT / CENTER WORKSPACE (Vibrant Promo, Filters, & Product Grid) */}
        <section className={`col-span-12 ${activeTab === "აფთიაქი" ? "lg:col-span-8" : activeTab === "მომსახურება" ? "lg:col-span-6" : "lg:col-span-7"} flex flex-col gap-6 transition-all duration-300`} id="main-left-column">

          {/* VIOLET DAYS PROMO BANNER - Elegant Indigo-to-Purple Gradient */}
          <div className="relative overflow-hidden bg-gradient-to-r from-indigo-700 via-indigo-600 to-purple-600 rounded-3xl p-6 md:p-10 text-white shadow-md flex flex-col justify-center min-h-[280px]" id="promo-banner">
            <div className="absolute top-[-20%] right-[-10%] w-96 h-96 bg-white/10 rounded-full pointer-events-none"></div>
            <div className="absolute bottom-[-10%] left-[-5%] w-64 h-64 bg-purple-500/20 rounded-full rotate-45 pointer-events-none"></div>

            {/* Banner top tags */}
            <div className="z-10 flex flex-wrap items-center gap-2 mb-4" id="banner-tags">
              <span className="bg-white/20 backdrop-blur-md text-white text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                PROMOTION • 8-15 ივლისი
              </span>
              <span className="bg-amber-400 text-slate-900 text-[11px] font-black px-3 py-1 rounded-full uppercase flex items-center gap-1 animate-pulse">
                <Sparkles className="w-3.5 h-3.5 fill-current" /> იისფერი დღეები!
              </span>
            </div>

            <div className="z-10" id="banner-main-content">
              <h1 className="text-3xl md:text-5xl font-black mb-3 leading-tight tracking-tight uppercase" style={{ fontFamily: "Space Grotesk, sans-serif" }}>
                იისფერი დღეები<br className="hidden sm:inline" /> IMPEX-ში!
              </h1>
              <p className="text-purple-100 text-sm md:text-base max-w-lg mb-6 leading-relaxed">
                ისარგებლე საუკეთესო ფასებით თავის მოვლისა და ჰიგიენის საშუალებებზე, დერმატოკოსმეტიკასა და წამყვან პრემიუმ ბრენდებზე!
              </p>

              {/* Interactive Live Countdown */}
              <div className="flex flex-wrap items-center gap-4 bg-black/25 backdrop-blur-xs p-4 rounded-2xl w-fit border border-white/10 mb-2" id="promo-countdown">
                <div className="text-xs font-semibold text-purple-200 uppercase tracking-wider mr-2 hidden sm:block">აქციის დასრულებამდე:</div>
                <div className="flex gap-2">
                  <div className="flex flex-col items-center bg-white/10 px-2.5 py-1 rounded-lg min-w-[50px]">
                    <span className="font-bold text-lg md:text-xl text-amber-300">{promoTimeLeft.days}</span>
                    <span className="text-[9px] text-purple-200">დღე</span>
                  </div>
                  <div className="flex flex-col items-center bg-white/10 px-2.5 py-1 rounded-lg min-w-[50px]">
                    <span className="font-bold text-lg md:text-xl">{promoTimeLeft.hours}</span>
                    <span className="text-[9px] text-purple-200">საათი</span>
                  </div>
                  <div className="flex flex-col items-center bg-white/10 px-2.5 py-1 rounded-lg min-w-[50px]">
                    <span className="font-bold text-lg md:text-xl">{promoTimeLeft.minutes}</span>
                    <span className="text-[9px] text-purple-200">წუთი</span>
                  </div>
                  <div className="flex flex-col items-center bg-white/10 px-2.5 py-1 rounded-lg min-w-[50px]">
                    <span className="font-bold text-lg md:text-xl text-rose-300">{promoTimeLeft.seconds}</span>
                    <span className="text-[9px] text-purple-200">წამი</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* INTERACTIVE PRODUCT CATALOG - SHOWING ALWAYS IN MAIN / FILTERABLE */}
          <div className="bg-white rounded-3xl p-4 md:p-6 shadow-xs border border-slate-100 flex flex-col gap-6" id="catalog-section">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-4" id="catalog-header-actions">
              <div>
                <h2 className="text-xl md:text-2xl font-bold text-slate-800 flex items-center gap-2">
                  <Filter className="w-5 h-5 text-indigo-600" />
                  პროდუქციის კატალოგი
                </h2>
                <p className="text-xs text-slate-400 mt-1">შეარჩიე საუკეთესო პროდუქცია ონლაინ შეკვეთისთვის</p>
              </div>

              {/* Category buttons slider */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-2 sm:pb-0 scrollbar-none" id="categories-tabs-scroll">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer ${selectedCategory === cat
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    id={`category-btn-${cat}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Live Search Status / Active filter helper info */}
            {(searchQuery || selectedCategory !== "ყველა") && (
              <div className="bg-indigo-50/50 p-3 rounded-xl flex items-center justify-between text-xs text-indigo-800" id="filter-status-alert">
                <div className="flex items-center gap-2">
                  <span className="font-medium">
                    აქტიური ფილტრი:
                  </span>
                  <span>
                    {selectedCategory !== "ყველა" ? `კატეგორია "${selectedCategory}"` : ""}
                    {searchQuery ? ` / ძებნა: "${searchQuery}"` : ""}
                  </span>
                  <span className="bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full text-[10px] font-bold">
                    ნაპოვნია {filteredProducts.length}
                  </span>
                </div>
                <button
                  onClick={() => { setSelectedCategory("ყველა"); setSearchQuery(""); }}
                  className="text-indigo-600 hover:text-indigo-800 font-bold underline"
                  id="reset-filters-btn"
                >
                  გასუფთავება
                </button>
              </div>
            )}

            {/* PRODUCT GRID */}
            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6" id="products-grid">
                {filteredProducts.map((product) => {
                  const isInWishlist = wishlist.includes(product.id);
                  const isPromoItem = product.tag?.includes("იისფერი") || product.tag?.includes("ახალი");

                  return (
                    <div
                      key={product.id}
                      className="bg-white rounded-2xl border border-slate-100 p-4 shadow-xs hover:shadow-md hover:border-indigo-100 transition-all duration-300 flex flex-col group relative"
                      id={`product-card-${product.id}`}
                    >
                      {/* Product tag */}
                      {product.tag && (
                        <span className={`absolute top-3 left-3 z-10 text-[10px] font-bold px-2 py-1 rounded-full shadow-xs ${isPromoItem ? "bg-purple-600 text-white" : "bg-emerald-100 text-emerald-800"
                          }`} id={`tag-${product.id}`}>
                          {product.tag}
                        </span>
                      )}

                      {/* Favorite Button */}
                      <button
                        onClick={() => toggleWishlist(product.id)}
                        className="absolute top-3 right-3 z-10 p-1.5 bg-white/80 hover:bg-white text-slate-400 hover:text-rose-500 rounded-full shadow-xs transition-colors duration-200"
                        id={`wishlist-btn-${product.id}`}
                      >
                        <Heart className={`w-4 h-4 ${isInWishlist ? "fill-rose-500 text-rose-500" : ""}`} />
                      </button>

                      {/* Image container */}
                      <div
                        className="aspect-square bg-slate-50 rounded-xl overflow-hidden mb-3 relative flex items-center justify-center cursor-pointer group-hover:scale-[1.02] transition-transform duration-300"
                        onClick={() => setSelectedProduct(product)}
                        id={`product-img-click-${product.id}`}
                      >
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      </div>

                      {/* Brand name */}
                      <div className="text-[10px] font-bold text-indigo-500 tracking-wider uppercase mb-1" id={`brand-${product.id}`}>
                        {product.brand}
                      </div>

                      {/* Product title */}
                      <h3
                        onClick={() => setSelectedProduct(product)}
                        className="font-bold text-slate-800 text-sm mb-1.5 line-clamp-2 hover:text-indigo-600 cursor-pointer min-h-[40px]"
                        id={`title-${product.id}`}
                      >
                        {product.name}
                      </h3>

                      {/* Star Rating */}
                      <div className="flex items-center gap-1 mb-3" id={`rating-${product.id}`}>
                        <div className="flex text-amber-400">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-3 h-3 ${i < Math.floor(product.rating) ? "fill-amber-400" : "text-slate-200"}`}
                            />
                          ))}
                        </div>
                        <span className="text-[10px] text-slate-400">({product.reviewCount})</span>
                      </div>

                      {/* Bottom row (Price & Add to cart button) */}
                      <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between gap-2" id={`price-row-${product.id}`}>
                        <div className="flex flex-col" id={`price-details-${product.id}`}>
                          {product.originalPrice && (
                            <span className="text-xs text-slate-400 line-through">
                              {product.originalPrice.toFixed(2)} ₾
                            </span>
                          )}
                          <span className="text-base font-black text-indigo-600">
                            {product.price.toFixed(2)} ₾
                          </span>
                        </div>

                        <button
                          onClick={() => addToCart(product)}
                          className="bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-1.5 transition-all duration-200 cursor-pointer"
                          id={`add-to-cart-btn-${product.id}`}
                        >
                          <Plus className="w-3.5 h-3.5" />
                          კალათაში
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-12 flex flex-col items-center justify-center text-center" id="no-products-found">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                  <Search className="w-8 h-8 text-slate-400" />
                </div>
                <h3 className="text-lg font-bold text-slate-700 mb-1">პროდუქტები ვერ მოიძებნა</h3>
                <p className="text-sm text-slate-400 max-w-sm">სცადეთ სხვა საძიებო სიტყვა ან შეცვალეთ კატეგორიის ფილტრი.</p>
                <button
                  onClick={() => { setSelectedCategory("ყველა"); setSearchQuery(""); }}
                  className="mt-4 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold px-4 py-2 rounded-xl text-xs transition-colors duration-200"
                  id="reset-filter-no-results"
                >
                  ყველა პროდუქტის ჩვენება
                </button>
              </div>
            )}
          </div>
        </section>

        {/* MIDDLE / RIGHT COLUMN DEPENDING ON THE ACTIVE TAB */}
        {/* TAB 1: SHOWS AI ASSISTANT IN THE THIRD COLUMN (WIDESCREEN PORTAL) */}
        {activeTab === "აფთიაქი" && (
          <section className="col-span-12 lg:col-span-4 flex flex-col gap-6" id="pharmacy-right-sidebar">

            {/* COMPONENT: BRANCH MINI INFO & STATS */}
            <div className="bg-white rounded-3xl p-6 shadow-xs border border-slate-100" id="branch-info-widget">
              <div className="flex justify-between items-start mb-4" id="branch-head">
                <div>
                  <h2 className="text-xl md:text-2xl font-black text-slate-800 mb-1 flex items-center gap-1.5">
                    იმპექსი • IMPEX
                  </h2>
                  <div className="flex items-center gap-2" id="branch-reviews-summary">
                    <span className="text-amber-500 font-bold flex items-center gap-1 text-sm">
                      {calculatedRating} <Star className="w-4 h-4 fill-amber-500 text-amber-500 inline" />
                    </span>
                    <button
                      className="text-slate-400 text-xs hover:text-indigo-600 hover:underline cursor-pointer"
                      onClick={() => setActiveTab("ფილიალი")}
                      id="view-all-reviews-btn"
                    >
                      ({calculatedReviewsCount} Google მიმოხილვა)
                    </button>
                  </div>
                </div>
                <span className="bg-green-100 text-green-700 text-[10px] font-bold px-2 py-1 rounded-sm uppercase tracking-wide">
                  ღიაა
                </span>
              </div>

              {/* Branch Quick Details */}
              <div className="space-y-4 text-xs md:text-sm text-slate-600 border-b border-slate-100 pb-5" id="branch-quick-details">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4 text-indigo-600" />
                  </div>
                  <span>1 ილია ბაბუციძის ქუჩა, თბილისი</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4 text-indigo-600" />
                  </div>
                  <div>
                    <span className="font-bold text-slate-800">დახურვის დრო: 11 PM</span>
                    <p className="text-[10px] text-slate-400">ყოველდღე: 09:00 AM - 11:00 PM</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4 text-indigo-600" />
                  </div>
                  <a href="tel:597751114" className="hover:text-indigo-600 hover:underline font-semibold text-slate-800">
                    597 75 11 14
                  </a>
                </div>
              </div>

              {/* Branch Quick CTA Actions */}
              <div className="mt-5 flex gap-2.5" id="branch-actions-row">
                <button
                  onClick={() => setShowDirectionsModal(true)}
                  className="flex-1 bg-indigo-50 hover:bg-indigo-100 active:bg-indigo-200 text-indigo-700 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors duration-200 cursor-pointer"
                  id="get-directions-btn"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  მიმართულებები
                </button>
                <a
                  href="tel:597751114"
                  className="flex-1 bg-indigo-50 hover:bg-indigo-100 active:bg-indigo-200 text-indigo-700 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 text-center transition-colors duration-200"
                  id="call-branch-link"
                >
                  <Phone className="w-3.5 h-3.5" />
                  დარეკვა
                </a>
              </div>
            </div>

            {/* INTERACTIVE POPULAR TIMES CHART */}
            <div className="bg-white rounded-3xl p-6 shadow-xs border border-slate-100" id="popular-times-widget">
              <div className="flex items-center justify-between mb-4" id="popular-times-header">
                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-indigo-600" />
                  პოპულარული პერიოდები
                </h3>
                <span className="text-[10px] bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-bold">
                  {popularTimesData[popularDay].label}
                </span>
              </div>

              {/* Day Selector Buttons */}
              <div className="flex justify-between border-b border-slate-100 pb-2 mb-4 overflow-x-auto scrollbar-none" id="days-selector-row">
                {Object.keys(popularTimesData).map((day) => (
                  <button
                    key={day}
                    onClick={() => setPopularDay(day)}
                    className={`px-2 py-1 rounded-md text-[11px] font-bold transition-all duration-200 cursor-pointer ${popularDay === day
                      ? "bg-indigo-600 text-white"
                      : "text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                      }`}
                    id={`day-select-${day}`}
                  >
                    {day}
                  </button>
                ))}
              </div>

              {/* Bar Chart Container */}
              <div className="flex items-end justify-between h-28 gap-1.5 px-1 mb-3 bg-slate-50/50 p-2 rounded-xl" id="times-bar-chart">
                {popularTimesData[popularDay].data.map((val, idx) => {
                  const hoursLabel = ["9AM", "11AM", "1PM", "3PM", "5PM", "7PM", "9PM"][idx];
                  const isCurrentLiveHour = popularDay === "ოთხ" && idx === 4; // Mock live hour on Wednesday 5PM

                  return (
                    <div key={idx} className="flex-1 flex flex-col items-center group relative h-full justify-end" id={`chart-col-${idx}`}>
                      {/* Tooltip on hover */}
                      <span className="absolute -top-7 scale-0 group-hover:scale-100 transition-transform duration-200 bg-slate-800 text-white text-[9px] px-1.5 py-0.5 rounded-sm whitespace-nowrap z-15 shadow-xs">
                        {val}% დატვირთვა ({hoursLabel})
                      </span>

                      <div
                        style={{ height: `${val}%` }}
                        className={`w-full rounded-t-sm transition-all duration-500 cursor-pointer ${isCurrentLiveHour
                          ? "bg-amber-500 hover:bg-amber-600 relative animate-pulse"
                          : "bg-indigo-300 hover:bg-indigo-400"
                          }`}
                        id={`bar-${popularDay}-${idx}`}
                      >
                        {isCurrentLiveHour && (
                          <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-amber-500 text-white text-[8px] px-1 rounded-sm font-black tracking-wider shadow-xs">
                            LIVE
                          </div>
                        )}
                      </div>
                      <span className="text-[9px] text-slate-400 mt-1 font-bold tracking-tight">
                        {hoursLabel}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Active Status Box */}
              <div className="p-3 bg-indigo-50 rounded-2xl border border-indigo-100/50" id="live-status-box">
                <div className="text-xs font-bold text-indigo-800 mb-1 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                  {popularTimesData[popularDay].busyText}
                </div>
                <div className="text-[10px] text-indigo-500 font-medium">
                  როგორც წესი, ადამიანები აქ 10 წთ-დან 1.5 სთ-მდე ყოვნდებიან.
                </div>
              </div>
            </div>

            {/* AI ASSISTANT MINI PANEL (Quick Access Widget) */}
            <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-md border border-slate-800 flex flex-col gap-4 relative overflow-hidden" id="mini-ai-widget">
              <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl pointer-events-none"></div>

              <div className="flex items-center justify-between" id="mini-services-header">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-indigo-500/20 rounded-full flex items-center justify-center border border-indigo-500/30">
                    <User className="w-4.5 h-4.5 text-indigo-300" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm tracking-tight">IMPEX სერვისები</h3>
                    <p className="text-[10px] text-indigo-300">ყველა საჭირო ფარმაცევტული მხარდაჭერა ერთ ადგილას</p>
                  </div>
                </div>
                <button
                  onClick={() => setActiveTab("მომსახურება")}
                  className="text-xs text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-0.5 cursor-pointer"
                  id="open-services-btn"
                >
                  ნახვა
                </button>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                აირჩიე სწრაფი შეკვეთა, უსაფრთხო წამლები და ფარმაცევტული დახმარება იმპექსის ფილიალში.
              </p>

              <div className="grid grid-cols-2 gap-2 mt-1" id="quick-service-chips">
                <button
                  onClick={() => setActiveTab("მომსახურება")}
                  className="bg-slate-800 hover:bg-slate-700 text-left p-2 rounded-xl text-[10px] font-semibold text-slate-200 border border-slate-700/50 hover:border-indigo-500 transition-all duration-200 cursor-pointer"
                  id="chip-fast-order"
                >
                  სწრაფი შეკვეთა
                </button>
                <button
                  onClick={() => setActiveTab("მომსახურება")}
                  className="bg-slate-800 hover:bg-slate-700 text-left p-2 rounded-xl text-[10px] font-semibold text-slate-200 border border-slate-700/50 hover:border-indigo-500 transition-all duration-200 cursor-pointer"
                  id="chip-pharmacy-support"
                >
                  ფარმაცევტული მხარდაჭერა
                </button>
              </div>
            </div>

          </section>
        )}

        {/* TAB 2: FULL SERVICE OVERVIEW VIEW */}
        {activeTab === "მომსახურება" && (
          <section className="col-span-12 lg:col-span-6 flex flex-col bg-white rounded-3xl border border-slate-100 shadow-xs overflow-hidden h-[600px]" id="services-container">
            <div className="p-4 md:p-5 bg-gradient-to-r from-slate-950 to-indigo-700 text-white flex items-center justify-between border-b border-slate-800 shrink-0" id="services-header">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-500/20 rounded-full flex items-center justify-center border border-indigo-500/30">
                  <User className="w-5 h-5 text-indigo-200" />
                </div>
                <div>
                  <h3 className="font-bold text-sm md:text-base">IMPEX-ის მომსახურებები</h3>
                  <div className="text-[10px] text-indigo-200 font-medium">სწრაფი შეკვეთა, ფარმაცევტული მხარდაჭერა და მაღაზიის სერვისები</div>
                </div>
              </div>
              <button
                onClick={() => setActiveTab("აფთიაქი")}
                className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-xl font-bold transition-colors cursor-pointer"
                id="back-to-catalog-from-services"
              >
                კატალოგი
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6" id="service-overview-body">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-50 border border-slate-100 rounded-3xl p-5 text-slate-800 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h4 className="text-sm font-bold">ფარმაცევტული კონსულტაცია</h4>
                      <p className="text-[11px] text-slate-500 mt-1">პასუხები წამლების შერჩევის, დოზირების და გვერდითი ეფექტების შესახებ.</p>
                    </div>
                    <Phone className="w-5 h-5 text-indigo-600" />
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">გაიგე რა წამლებია საუკეთესო შენს საჭიროებისთვის და მიიღე პროფესიონალური რჩევა ჩვენი ფარმაცევტებისგან.</p>
                </div>

                <div className="bg-slate-50 border border-slate-100 rounded-3xl p-5 text-slate-800 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h4 className="text-sm font-bold">სწრაფი შეკვეთა & Pickup</h4>
                      <p className="text-[11px] text-slate-500 mt-1">შეარჩიეთ, შეუკვეთეთ და აიღეთ თქვენი პროდუქტი მაქსიმალურად სწრაფად.</p>
                    </div>
                    <Calendar className="w-5 h-5 text-indigo-600" />
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">ავსტრირებული ონლაინ შეკვეთები იმპექსის ნებისმიერი ფილიალისთვის, სწრაფი გადაზიდვა და დაცვა.</p>
                </div>

                <div className="bg-slate-50 border border-slate-100 rounded-3xl p-5 text-slate-800 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h4 className="text-sm font-bold">პრემიუმ პროდუქცია</h4>
                      <p className="text-[11px] text-slate-500 mt-1">ვიტამინები, კოსმეტიკა და მოვლის საშუალებები წამყვანი ბრენდებიდან.</p>
                    </div>
                    <CheckCircle2 className="w-5 h-5 text-indigo-600" />
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">იხილეთ ყველაზე მოთხოვნადი კუთხეები და მიიღეთ საუკეთესო შეთავაზებები IMPEX-ში.</p>
                </div>

                <div className="bg-slate-50 border border-slate-100 rounded-3xl p-5 text-slate-800 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h4 className="text-sm font-bold">ფილიალის დეტალები</h4>
                      <p className="text-[11px] text-slate-500 mt-1">სამუშაო საათები, მისამართი და სწრაფი კონტაქტი ყველა ფილიალთან.</p>
                    </div>
                    <MapPin className="w-5 h-5 text-indigo-600" />
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">იმპექსის ფილიალების მდებარეობა, ტელეფონი და ახალი შეთავაზებები.</p>
                </div>
              </div>

              <div className="bg-indigo-50 rounded-3xl p-5 border border-indigo-100 text-slate-800">
                <h4 className="text-sm font-bold mb-3">რატომ აირჩიო IMPEX?</h4>
                <ul className="space-y-3 text-[12px] text-slate-600">
                  <li className="flex items-start gap-2">
                    <span className="mt-1 text-indigo-600">•</span>
                    <span>პირადი ფარმაცევტული დახმარება და სწრაფი შეკვეთა ერთ გვერდზე.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-1 text-indigo-600">•</span>
                    <span>სწრაფი მიღება, ჯანდაცვის პროდუქტები და პრემიუმ ბრენდები დასაკლებზე.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-1 text-indigo-600">•</span>
                    <span>ერთგული მომსახურება, ფილიალის მხარდაჭერა და გამოიყენება კლინიკური გამოცდილებით.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-1 text-indigo-600">•</span>
                    <span>გაყიდვები, აქციები და სწრაფი შეკვეთები მუდმივ რეგულაციებში.</span>
                  </li>
                </ul>
              </div>
            </div>
          </section>
        )}

        {/* TAB 3: FULL BRANCH, POPULAR TIMES & REVIEWS VIEW */}
        {activeTab === "ფილიალი" && (
          <section className="col-span-12 lg:col-span-5 flex flex-col gap-6" id="full-branch-reviews-view">

            {/* Google Reviews rating logic */}
            <div className="bg-white rounded-3xl p-6 shadow-xs border border-slate-100" id="google-reviews-card">
              <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
                მიმოხილვები Google-ში ({calculatedReviewsCount})
              </h3>

              {/* Big Score Summary */}
              <div className="flex items-center gap-6 bg-slate-50 p-4 rounded-2xl mb-6" id="rating-score-summary-box">
                <div className="text-center" id="score-block">
                  <div className="text-4xl md:text-5xl font-black text-slate-800 tracking-tight">{calculatedRating}</div>
                  <div className="flex justify-center text-amber-400 my-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${i < Math.floor(calculatedRating) ? "fill-amber-400" : "text-slate-200"}`}
                      />
                    ))}
                  </div>
                  <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">საშუალო რეიტინგი</div>
                </div>

                <div className="flex-1 space-y-1.5" id="rating-bars-stack">
                  {/* Rating progress bars (visual only, dynamically sized based on 5 stars) */}
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="w-3">5</span>
                    <div className="flex-1 bg-slate-200 h-2 rounded-full overflow-hidden">
                      <div className="bg-amber-400 h-full rounded-full" style={{ width: "75%" }}></div>
                    </div>
                    <span className="w-8 text-right text-[10px] text-slate-400 font-bold">75%</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="w-3">4</span>
                    <div className="flex-1 bg-slate-200 h-2 rounded-full overflow-hidden">
                      <div className="bg-amber-400 h-full rounded-full" style={{ width: "15%" }}></div>
                    </div>
                    <span className="w-8 text-right text-[10px] text-slate-400 font-bold">15%</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="w-3">3</span>
                    <div className="flex-1 bg-slate-200 h-2 rounded-full overflow-hidden">
                      <div className="bg-amber-400 h-full rounded-full" style={{ width: "5%" }}></div>
                    </div>
                    <span className="w-8 text-right text-[10px] text-slate-400 font-bold">5%</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="w-3">2</span>
                    <div className="flex-1 bg-slate-200 h-2 rounded-full overflow-hidden">
                      <div className="bg-amber-400 h-full rounded-full" style={{ width: "2%" }}></div>
                    </div>
                    <span className="w-8 text-right text-[10px] text-slate-400 font-bold">2%</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="w-3">1</span>
                    <div className="flex-1 bg-slate-200 h-2 rounded-full overflow-hidden">
                      <div className="bg-amber-400 h-full rounded-full" style={{ width: "3%" }}></div>
                    </div>
                    <span className="w-8 text-right text-[10px] text-slate-400 font-bold">3%</span>
                  </div>
                </div>
              </div>

              {/* Write a review form */}
              <form onSubmit={handleAddReview} className="bg-indigo-50/50 p-4 rounded-2xl border border-indigo-100/50 mb-6" id="write-review-form">
                <h4 className="text-xs font-bold text-indigo-900 uppercase tracking-wider mb-3">დატოვეთ თქვენი შეფასება</h4>

                {reviewSuccessMessage && (
                  <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl p-3 mb-3 text-xs flex items-center gap-2" id="review-success-notif">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    მიმოხილვა წარმატებით დაემატა და აისახა საერთო რეიტინგში! მადლობა.
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3" id="review-inputs-row">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">თქვენი სახელი</label>
                    <input
                      type="text"
                      required
                      placeholder="მაგ: ანა ბერიძე"
                      value={newReviewName}
                      onChange={(e) => setNewReviewName(e.target.value)}
                      className="w-full px-3 py-1.5 bg-white rounded-lg text-xs border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-300"
                      id="new-review-name-input"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">შეფასება (ვარსკვლავები)</label>
                    <div className="flex items-center gap-1.5 py-1" id="star-rating-selector">
                      {[1, 2, 3, 4, 5].map((starVal) => (
                        <button
                          key={starVal}
                          type="button"
                          onClick={() => setNewReviewRating(starVal)}
                          className="text-amber-400 hover:scale-110 transition-transform cursor-pointer"
                          id={`star-select-${starVal}`}
                        >
                          <Star className={`w-5 h-5 ${starVal <= newReviewRating ? "fill-amber-400 text-amber-400" : "text-slate-300"}`} />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mb-3" id="review-comment-box">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">კომენტარი</label>
                  <textarea
                    required
                    rows={2}
                    placeholder="გაგვიზიარეთ თქვენი გამოცდილება იმპექსის ბაბუციძის ფილიალში..."
                    value={newReviewComment}
                    onChange={(e) => setNewReviewComment(e.target.value)}
                    className="w-full px-3 py-1.5 bg-white rounded-lg text-xs border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-300 resize-none"
                    id="new-review-comment-input"
                  />
                </div>

                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all cursor-pointer"
                  id="submit-review-btn"
                >
                  გამოქვეყნება
                </button>
              </form>

              {/* Reviews List */}
              <div className="space-y-4 max-h-[350px] overflow-y-auto pr-1" id="reviews-list-container">
                {reviews.map((rev) => (
                  <div key={rev.id} className="border-b border-slate-100 pb-4 last:border-none" id={`review-item-${rev.id}`}>
                    <div className="flex items-center justify-between mb-1.5" id={`review-header-${rev.id}`}>
                      <div className="flex items-center gap-2" id={`review-author-${rev.id}`}>
                        <div className="w-7 h-7 bg-indigo-100 text-indigo-700 font-bold rounded-full flex items-center justify-center text-xs">
                          {rev.userName[0]}
                        </div>
                        <div>
                          <h5 className="font-bold text-xs text-slate-800">{rev.userName}</h5>
                          <span className="text-[9px] text-slate-400">{rev.date}</span>
                        </div>
                      </div>

                      <div className="flex text-amber-400" id={`review-stars-${rev.id}`}>
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3 h-3 ${i < rev.rating ? "fill-amber-400 text-amber-400" : "text-slate-200"}`}
                          />
                        ))}
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed pl-9 mb-2" id={`review-comment-text-${rev.id}`}>
                      {rev.comment}
                    </p>

                    {/* Official Branch Reply */}
                    {rev.reply ? (
                      <div className="ml-9 p-2.5 bg-indigo-50/50 border-l-2 border-indigo-500 rounded-r-lg text-[11px] text-indigo-900" id={`review-reply-${rev.id}`}>
                        <span className="font-bold block mb-0.5">იმპექსის პასუხი:</span>
                        {rev.reply}
                      </div>
                    ) : (
                      // Interactive dummy like button
                      <div className="ml-9" id={`review-like-${rev.id}`}>
                        <button className="text-[10px] text-slate-400 hover:text-indigo-600 flex items-center gap-1 cursor-pointer">
                          <ThumbsUp className="w-3 h-3" /> სასარგებლოა
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

          </section>
        )}

      </main>

      {/* FOOTER - Vibrant Palette design theme */}
      <footer className="mt-auto bg-slate-900 text-slate-400 py-10 px-4 md:px-8 border-t border-slate-800" id="impex-footer">
        <div className="max-w-7xl w-full mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 mb-8" id="footer-links-grid">
          <div>
            <div className="text-2xl font-black text-white flex items-center gap-2 mb-3" id="footer-logo">
              IMPEX
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              იმპექსი არის ერთ-ერთი წამყვანი სააფთიაქო ქსელი საქართველოში, რომელიც მომხმარებელს სთავაზობს მაღალი ხარისხის მედიკამენტებს, კოსმეტიკასა და ჰიგიენის საშუალებებს საუკეთესო ფასად.
            </p>
          </div>
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">ფილიალის მისამართი</h4>
            <div className="text-xs space-y-2 text-slate-400" id="footer-address">
              <p className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-indigo-400 shrink-0" /> თბილისი, ილია ბაბუციძის ქუჩა 1</p>
              <p className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-indigo-400 shrink-0" /> 09:00 AM - 11:00 PM (ყოველდღე)</p>
              <p className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-indigo-400 shrink-0" /> +995 597 75 11 14</p>
            </div>
          </div>
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">სწრაფი ლინკები</h4>
            <ul className="text-xs space-y-2" id="footer-quick-links">
              <li><button onClick={() => { setActiveTab("აფთიაქი"); setSelectedCategory("ყველა"); }} className="hover:text-indigo-400 transition-colors">პროდუქციის კატალოგი</button></li>
              <li><button onClick={() => { setActiveTab("მომსახურება"); }} className="hover:text-indigo-400 transition-colors">IMPEX მომსახურებები</button></li>
              <li><button onClick={() => { setActiveTab("ფილიალი"); }} className="hover:text-indigo-400 transition-colors">Google მიმოხილვები</button></li>
              <li><a href="https://www.facebook.com" target="_blank" rel="noopener noreferrer" className="hover:text-indigo-400 transition-colors">იმპექსი ფეისბუქზე</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">სოციალური მედია</h4>
            <div className="flex gap-3" id="social-links-footer">
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 bg-slate-800 hover:bg-indigo-600 hover:text-white rounded-lg text-xs font-bold transition-colors">FACEBOOK</a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 bg-slate-800 hover:bg-indigo-600 hover:text-white rounded-lg text-xs font-bold transition-colors">INSTAGRAM</a>
              <a href="https://tiktok.com" target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 bg-slate-800 hover:bg-indigo-600 hover:text-white rounded-lg text-xs font-bold transition-colors">TIKTOK</a>
            </div>
          </div>
        </div>
        <div className="border-t border-slate-800 pt-6 text-center text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em]" id="footer-copyright">
          © 2026 IMPEX PHARMACY NETWORK. ALL RIGHTS RESERVED.
        </div>
      </footer>

      {/* COMPONENT: PRODUCT DETAIL DIALOG / MODAL */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4" id="product-detail-modal">
          <div className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200" id="modal-container-box">

            {/* Modal header & image columns */}
            <div className="grid grid-cols-1 md:grid-cols-2" id="modal-grid">

              {/* Left Image column */}
              <div className="bg-slate-50 p-6 flex items-center justify-center relative" id="modal-img-col">
                <img
                  src={selectedProduct.image}
                  alt={selectedProduct.name}
                  className="max-h-[250px] w-auto object-contain rounded-xl"
                />

                {selectedProduct.tag && (
                  <span className="absolute top-4 left-4 bg-purple-600 text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow-xs">
                    {selectedProduct.tag}
                  </span>
                )}
              </div>

              {/* Right Details column */}
              <div className="p-6 md:p-8 flex flex-col justify-between" id="modal-details-col">
                <div id="modal-header-section">
                  <div className="flex justify-between items-start mb-2" id="modal-close-row">
                    <span className="text-[11px] font-bold text-indigo-600 uppercase tracking-widest">{selectedProduct.brand}</span>
                    <button
                      onClick={() => setSelectedProduct(null)}
                      className="text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-100 transition-colors"
                      id="close-modal-btn"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <h3 className="font-bold text-slate-800 text-base md:text-lg mb-2 leading-snug">{selectedProduct.name}</h3>
                  <p className="text-[11px] text-slate-400 mb-4">{selectedProduct.nameEn}</p>

                  <div className="flex items-center gap-2 mb-4" id="modal-stars-row">
                    <div className="flex text-amber-400">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${i < Math.floor(selectedProduct.rating) ? "fill-amber-400 text-amber-400" : "text-slate-200"}`}
                        />
                      ))}
                    </div>
                    <span className="text-xs text-slate-500 font-medium">({selectedProduct.reviewCount} მიმოხილვა)</span>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed mb-6 bg-slate-50 p-3 rounded-xl border border-slate-100">
                    {selectedProduct.description}
                  </p>
                </div>

                <div id="modal-action-row">
                  <div className="flex items-baseline gap-2 mb-4" id="modal-price-box">
                    <span className="text-2xl font-black text-indigo-600">{selectedProduct.price.toFixed(2)} ₾</span>
                    {selectedProduct.originalPrice && (
                      <span className="text-sm text-slate-400 line-through">{selectedProduct.originalPrice.toFixed(2)} ₾</span>
                    )}
                  </div>

                  <div className="flex gap-2" id="modal-buttons">
                    <button
                      onClick={() => {
                        addToCart(selectedProduct);
                        setSelectedProduct(null);
                      }}
                      className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
                      id="modal-add-to-cart"
                    >
                      <Plus className="w-4 h-4" />
                      კალათაში დამატება
                    </button>
                    <button
                      onClick={() => {
                        toggleWishlist(selectedProduct.id);
                      }}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-rose-600 p-3 rounded-xl transition-colors"
                      title="სურვილების სია"
                      id="modal-toggle-wishlist"
                    >
                      <Heart className={`w-4 h-4 ${wishlist.includes(selectedProduct.id) ? "fill-rose-500 text-rose-500" : ""}`} />
                    </button>
                  </div>
                </div>

              </div>

            </div>
          </div>
        </div>
      )}

      {/* COMPONENT: SHOPPING CART SLIDE-OUT DRAWER */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end" id="shopping-cart-drawer">
          <div className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-200" id="drawer-container-box">

            {/* Drawer Header */}
            <div className="p-4 md:p-6 border-b border-slate-100 flex items-center justify-between shrink-0 bg-slate-50" id="drawer-header">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-indigo-600" />
                <h3 className="font-bold text-slate-800 text-base md:text-lg">თქვენი კალათა</h3>
                <span className="bg-indigo-100 text-indigo-700 font-bold text-xs px-2.5 py-0.5 rounded-full">
                  {cart.reduce((sum, item) => sum + item.quantity, 0)}
                </span>
              </div>
              <button
                onClick={() => {
                  setIsCartOpen(false);
                  setCheckoutStep("idle");
                }}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-200 transition-colors"
                id="close-drawer-btn"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4" id="drawer-body-scroll">

              {checkoutStep === "idle" && (
                <>
                  {cart.length > 0 ? (
                    <div className="space-y-4" id="cart-items-list">
                      {cart.map((item) => (
                        <div
                          key={item.product.id}
                          className="flex gap-3 bg-white p-3 rounded-xl border border-slate-100 shadow-2xs"
                          id={`cart-item-${item.product.id}`}
                        >
                          <div className="w-16 h-16 bg-slate-50 rounded-lg overflow-hidden shrink-0" id={`cart-img-box-${item.product.id}`}>
                            <img src={item.product.image} alt={item.product.name} className="w-full h-full object-cover" />
                          </div>

                          <div className="flex-1 flex flex-col justify-between" id={`cart-details-box-${item.product.id}`}>
                            <div>
                              <h4 className="font-bold text-xs text-slate-800 line-clamp-1">{item.product.name}</h4>
                              <p className="text-[10px] text-slate-400 uppercase font-semibold">{item.product.brand}</p>
                            </div>

                            <div className="flex items-center justify-between mt-1" id={`cart-quantity-row-${item.product.id}`}>
                              <div className="flex items-center gap-1.5 bg-slate-100 rounded-lg p-0.5" id={`quantity-counter-${item.product.id}`}>
                                <button
                                  onClick={() => updateQuantity(item.product.id, -1)}
                                  className="w-5 h-5 rounded-md hover:bg-white text-slate-600 flex items-center justify-center text-xs"
                                  id={`qty-minus-${item.product.id}`}
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="text-xs font-bold w-5 text-center text-slate-800" id={`qty-num-${item.product.id}`}>{item.quantity}</span>
                                <button
                                  onClick={() => updateQuantity(item.product.id, 1)}
                                  className="w-5 h-5 rounded-md hover:bg-white text-slate-600 flex items-center justify-center text-xs"
                                  id={`qty-plus-${item.product.id}`}
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>

                              <div className="flex items-center gap-2" id={`cart-price-box-${item.product.id}`}>
                                <span className="text-xs font-bold text-slate-800">{(item.product.price * item.quantity).toFixed(2)} ₾</span>
                                <button
                                  onClick={() => removeFromCart(item.product.id)}
                                  className="text-slate-400 hover:text-rose-500 p-1"
                                  title="წაშლა"
                                  id={`cart-item-delete-${item.product.id}`}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="py-16 text-center flex flex-col items-center justify-center" id="empty-cart-state">
                      <div className="w-16 h-16 bg-slate-50 text-slate-300 rounded-full flex items-center justify-center mb-4">
                        <ShoppingBag className="w-8 h-8" />
                      </div>
                      <h4 className="font-bold text-slate-700 mb-1">კალათა ცარიელია</h4>
                      <p className="text-xs text-slate-400 max-w-xs leading-relaxed">დაამატეთ სასურველი პროდუქტები კატალოგიდან შეკვეთის გასაფორმებლად.</p>
                      <button
                        onClick={() => setIsCartOpen(false)}
                        className="mt-4 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all"
                        id="empty-cart-close-btn"
                      >
                        კატალოგის დათვალიერება
                      </button>
                    </div>
                  )}
                </>
              )}

              {checkoutStep === "form" && (
                <form onSubmit={handleCheckoutSubmit} className="space-y-4" id="checkout-form-container">
                  <div className="bg-indigo-50/50 p-4 rounded-2xl border border-indigo-100/50 text-xs text-indigo-950" id="checkout-notif-box">
                    <span className="font-bold block mb-1">სწრაფი ონლაინ რეზერვაცია:</span>
                    თქვენს მიერ შერჩეული პროდუქციის გატანა მოხდება <span className="font-bold">ილია ბაბუციძის ქუჩა 1</span> ფილიალიდან. გადახდა ხდება ადგილზე ნაღდი/უნაღდო ანგარიშსწორებით.
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">თქვენი სახელი და გვარი</label>
                    <input
                      type="text"
                      required
                      placeholder="მაგ: დავით კობახიძე"
                      value={checkoutName}
                      onChange={(e) => setCheckoutName(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs md:text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-300 focus:bg-white"
                      id="checkout-name-input"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">მობილურის ნომერი</label>
                    <input
                      type="tel"
                      required
                      placeholder="მაგ: 599 XX XX XX"
                      value={checkoutPhone}
                      onChange={(e) => setCheckoutPhone(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs md:text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-300 focus:bg-white"
                      id="checkout-phone-input"
                    />
                  </div>

                  <div className="bg-slate-50 p-4 rounded-2xl space-y-2 border border-slate-100" id="checkout-total-breakdown">
                    <div className="flex justify-between text-xs text-slate-500">
                      <span>ქვეჯამი</span>
                      <span>{cartSubtotal.toFixed(2)} ₾</span>
                    </div>
                    {cartSavings > 0 && (
                      <div className="flex justify-between text-xs text-emerald-600">
                        <span>იისფერი დღეების ფასდაკლება</span>
                        <span>-{cartSavings.toFixed(2)} ₾</span>
                      </div>
                    )}
                    <div className="border-t border-slate-200 pt-2 flex justify-between text-sm font-bold text-slate-800">
                      <span>სულ გადასახდელი ადგილზე:</span>
                      <span className="text-indigo-600">{cartTotal.toFixed(2)} ₾</span>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-4" id="checkout-buttons-row">
                    <button
                      type="button"
                      onClick={() => setCheckoutStep("idle")}
                      className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold py-3 rounded-xl transition-all"
                      id="checkout-back-btn"
                    >
                      უკან კალათაში
                    </button>
                    <button
                      type="submit"
                      className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2"
                      id="checkout-confirm-btn"
                    >
                      შეკვეთის დადასტურება
                    </button>
                  </div>
                </form>
              )}

              {checkoutStep === "success" && (
                <div className="py-8 text-center flex flex-col items-center justify-center" id="checkout-success-container">
                  <div className="w-16 h-16 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mb-4">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>

                  <h4 className="font-bold text-slate-800 text-lg mb-1">ჯავშანი წარმატებით გაფორმდა!</h4>
                  <p className="text-xs text-slate-500 max-w-sm mb-6 leading-relaxed">
                    თქვენს მობილურზე ({checkoutPhone}) გაიგზავნა SMS შეტყობინება კოდით.
                  </p>

                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-center w-full max-w-xs mb-6" id="success-code-box">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">ჯავშნის უნიკალური კოდი</span>
                    <span className="text-2xl font-black text-indigo-700 tracking-wider" id="reservation-id-value">{orderId}</span>
                  </div>

                  <div className="text-xs text-slate-500 space-y-2 text-left bg-indigo-50/50 p-4 rounded-xl border border-indigo-100/50 w-full" id="success-pickup-details">
                    <div className="font-bold text-indigo-900 mb-1">მიღების წესები:</div>
                    <p>• მიბრძანდით ფილიალში: <span className="font-bold text-slate-800">ილია ბაბუციძის ქუჩა 1</span>.</p>
                    <p>• წარუდგინეთ ჯავშნის კოდი ფარმაცევტს 11 PM-მდე.</p>
                    <p>• პროდუქტები შენახულია თქვენთვის 24 საათის განმავლობაში.</p>
                  </div>

                  <button
                    onClick={() => {
                      setIsCartOpen(false);
                      setCheckoutStep("idle");
                    }}
                    className="mt-6 w-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-3 rounded-xl transition-all"
                    id="finish-checkout-btn"
                  >
                    მთავარ გვერდზე დაბრუნება
                  </button>
                </div>
              )}

            </div>

            {/* Drawer Footer (Only visible in cart view) */}
            {checkoutStep === "idle" && cart.length > 0 && (
              <div className="p-4 md:p-6 border-t border-slate-100 bg-slate-50 shrink-0 space-y-4" id="drawer-footer-checkout">

                <div className="space-y-1.5" id="cart-drawer-total-block">
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>ქვეჯამი</span>
                    <span>{cartSubtotal.toFixed(2)} ₾</span>
                  </div>
                  {cartSavings > 0 && (
                    <div className="flex justify-between text-xs text-emerald-600">
                      <span>იისფერი დღეების ფასდაკლება</span>
                      <span>-{cartSavings.toFixed(2)} ₾</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm font-bold text-slate-800">
                    <span>სულ:</span>
                    <span className="text-indigo-600">{cartTotal.toFixed(2)} ₾</span>
                  </div>
                </div>

                <button
                  onClick={() => setCheckoutStep("form")}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-bold py-3 rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs"
                  id="start-checkout-drawer-btn"
                >
                  ჯავშნის გაფორმება ადგილზე გატანით
                </button>
              </div>
            )}

          </div>
        </div>
      )}

      {/* COMPONENT: GET DIRECTIONS MODAL */}
      {showDirectionsModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4" id="directions-modal">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl relative" id="directions-box">

            <button
              onClick={() => {
                setShowDirectionsModal(false);
                setStartAddress("");
                setRouteFound(false);
              }}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1"
              id="close-directions-btn"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Navigation className="w-5 h-5 text-indigo-600" />
              მარშრუტის დაგეგმვა
            </h3>

            <div className="space-y-4" id="directions-form">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">საწყისი წერტილი</label>
                <input
                  type="text"
                  placeholder="მაგ: ვაჟა-ფშაველას გამზირი, თბილისი"
                  value={startAddress}
                  onChange={(e) => setStartAddress(e.target.value)}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs md:text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-300 focus:bg-white"
                  id="directions-start-input"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">დანიშნულების ადგილი</label>
                <input
                  type="text"
                  disabled
                  value="1 ილია ბაბუციძის ქუჩა, თბილისი (იმპექსი აფთიაქი)"
                  className="w-full px-4 py-2 bg-slate-100 border border-slate-200 rounded-xl text-xs text-slate-600"
                  id="directions-end-input"
                />
              </div>

              {!routeFound ? (
                <button
                  type="button"
                  disabled={!startAddress.trim()}
                  onClick={() => setRouteFound(true)}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-100 disabled:text-slate-400 text-white font-bold py-2.5 rounded-xl text-xs transition-all cursor-pointer"
                  id="find-route-btn"
                >
                  მარშრუტის ჩვენება
                </button>
              ) : (
                <div className="space-y-3 pt-2" id="directions-result">
                  {/* Visual route indicator */}
                  <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-xl" id="route-stats">
                    <div className="text-xs font-bold text-indigo-900 mb-1">სწრაფად მისასვლელი მარშრუტი ნაპოვნია!</div>
                    <div className="text-[11px] text-indigo-700 space-y-1">
                      <p>🚗 ავტომობილით: <span className="font-bold">14 წთ</span> (6.2 კმ)</p>
                      <p>🚶 ფეხით: <span className="font-bold">1 სთ 15 წთ</span> (4.8 კმ)</p>
                    </div>
                  </div>

                  {/* Turn-by-turn directions Mock */}
                  <div className="max-h-40 overflow-y-auto space-y-2 text-[11px] text-slate-600 border border-slate-100 p-2 rounded-xl" id="directions-steps-list">
                    <div className="flex gap-2">
                      <span className="font-bold text-indigo-600">1.</span>
                      <p>დაიწყეთ მოძრაობა {startAddress}-დან ჩრდილო-აღმოსავლეთით.</p>
                    </div>
                    <div className="flex gap-2">
                      <span className="font-bold text-indigo-600">2.</span>
                      <p>გააგრძელეთ მოძრაობა მტკვრის მარჯვენა სანაპიროს მიმართულებით.</p>
                    </div>
                    <div className="flex gap-2">
                      <span className="font-bold text-indigo-600">3.</span>
                      <p>შეუხვიეთ ილია ბაბუციძის ქუჩაზე.</p>
                    </div>
                    <div className="flex gap-2 font-semibold text-slate-800">
                      <span className="font-bold text-indigo-600">4.</span>
                      <p>დანიშნულების ადგილი (ილია ბაბუციძის ქუჩა 1, იმპექსი) იქნება მარჯვნივ.</p>
                    </div>
                  </div>
                </div>
              )}

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
