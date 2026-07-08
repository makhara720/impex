export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export interface Product {
  id: string;
  name: string;
  nameEn: string;
  category: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  image: string;
  description: string;
  tag?: string;
  stock: number;
  brand: string;
}

export interface Review {
  id: string;
  userName: string;
  rating: number;
  comment: string;
  date: string;
  reply?: string;
}

export interface Branch {
  name: string;
  address: string;
  addressEn: string;
  phone: string;
  rating: number;
  totalReviews: number;
  workingHours: string;
  popularTimes: { day: string; data: number[] }[];
}
