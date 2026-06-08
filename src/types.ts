export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  created_at: string;
}

export interface ClothingItem {
  id: string;
  user_id: string;
  name: string;
  category: string; // Shirts, T-Shirts, Pants, Jeans, Jackets, Hoodies, Dresses, Shoes, Accessories
  color: string;
  season: string; // Summer, Winter, Spring, Autumn, All-Season
  occasion: string; // Casual, Office, Party, Wedding, Travel, Gym
  brand: string;
  image_url: string;
  wear_count: number;
  created_at: string;
}

export interface Outfit {
  id: string;
  user_id: string;
  name: string;
  top_id: string;
  bottom_id: string;
  shoes_id: string;
  occasion: string;
  season: string;
  created_at: string;
}

export interface DayPlan {
  top_id?: string;
  bottom_id?: string;
  shoes_id?: string;
  worn?: boolean;
}

export interface WeeklyPlan {
  id: string; // "YYYY-MM-DD" of the week's Monday
  user_id: string;
  week_start: string; // "YYYY-MM-DD"
  plan_data: {
    Monday?: DayPlan;
    Tuesday?: DayPlan;
    Wednesday?: DayPlan;
    Thursday?: DayPlan;
    Friday?: DayPlan;
    Saturday?: DayPlan;
    Sunday?: DayPlan;
  };
}

export interface HistoryRecord {
  id: string;
  user_id: string;
  date: string; // "YYYY-MM-DD"
  top_id?: string;
  bottom_id?: string;
  shoes_id?: string;
  occasion?: string;
}

export const CATEGORIES = [
  "Shirts",
  "T-Shirts",
  "Pants",
  "Jeans",
  "Jackets",
  "Hoodies",
  "Dresses",
  "Shoes",
  "Accessories",
];

export const SEASONS = ["Summer", "Winter", "Spring", "Autumn", "All-Season"];

export const OCCASIONS = [
  "Casual",
  "Office",
  "Party",
  "Wedding",
  "Travel",
  "Gym",
];

export const COLORS = [
  "Black",
  "White",
  "Gray",
  "Navy Blue",
  "Royal Blue",
  "Emerald Green",
  "Olive Green",
  "Beige",
  "Brown",
  "Red",
  "Burgundy",
  "Pink",
  "Yellow",
  "Orange",
  "Purple",
];
