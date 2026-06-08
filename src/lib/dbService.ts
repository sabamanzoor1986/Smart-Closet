import { 
  getFirebaseInstance, 
  isFirebaseEnabled 
} from "./firebase";
import { 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  deleteDoc, 
  collection 
} from "firebase/firestore";
import { ClothingItem, Outfit, WeeklyPlan } from "../types";

// Operation Types for error logs
enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
  };
}

// Global helper for logging standard firestore validation issues
function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: "user_default" // default sandbox scope
    },
    operationType,
    path
  };
  console.error('Firestore Operation Failed: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Fallback / Initial Seed Data
const DEFAULT_CLOTHES: ClothingItem[] = [
  {
    id: "cl_1",
    user_id: "user_default",
    name: "White Linen Button-Down",
    category: "Shirts",
    color: "White",
    season: "Summer",
    occasion: "Casual",
    brand: "Uniqlo",
    image_url: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&q=80&w=200",
    wear_count: 5,
    created_at: new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString(),
  },
  {
    id: "cl_2",
    user_id: "user_default",
    name: "Classic Black cotton Tee",
    category: "T-Shirts",
    color: "Black",
    season: "Summer",
    occasion: "Casual",
    brand: "Gildan",
    image_url: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&q=80&w=200",
    wear_count: 14,
    created_at: new Date(Date.now() - 25 * 24 * 3600 * 1000).toISOString(),
  },
  {
    id: "cl_3",
    user_id: "user_default",
    name: "Blue Oxford Cotton Shirt",
    category: "Shirts",
    color: "Royal Blue",
    season: "Spring",
    occasion: "Office",
    brand: "Ralph Lauren",
    image_url: "https://images.unsplash.com/photo-1603252109303-2751441dd157?auto=format&fit=crop&q=80&w=200",
    wear_count: 8,
    created_at: new Date(Date.now() - 20 * 24 * 3600 * 1000).toISOString(),
  },
  {
    id: "cl_4",
    user_id: "user_default",
    name: "Navy Blue Tailored Chinos",
    category: "Pants",
    color: "Navy Blue",
    season: "All-Season",
    occasion: "Office",
    brand: "Zara",
    image_url: "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&q=80&w=200",
    wear_count: 9,
    created_at: new Date(Date.now() - 15 * 24 * 3600 * 1000).toISOString(),
  },
  {
    id: "cl_5",
    user_id: "user_default",
    name: "Classic Indigo Denim Jeans",
    category: "Jeans",
    color: "Blue",
    season: "All-Season",
    occasion: "Casual",
    brand: "Levi's",
    image_url: "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&q=80&w=200",
    wear_count: 12,
    created_at: new Date(Date.now() - 12 * 24 * 3600 * 1000).toISOString(),
  },
  {
    id: "cl_6",
    user_id: "user_default",
    name: "Suede Trucker Jacket",
    category: "Jackets",
    color: "Brown",
    season: "Autumn",
    occasion: "Casual",
    brand: "AllSaints",
    image_url: "https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?auto=format&fit=crop&q=80&w=200",
    wear_count: 3,
    created_at: new Date(Date.now() - 8 * 24 * 3600 * 1000).toISOString(),
  },
  {
    id: "cl_7",
    user_id: "user_default",
    name: "Grey Melange Pullover Hoodie",
    category: "Hoodies",
    color: "Gray",
    season: "Winter",
    occasion: "Casual",
    brand: "Nike",
    image_url: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&q=80&w=200",
    wear_count: 6,
    created_at: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
  },
  {
    id: "cl_8",
    user_id: "user_default",
    name: "White Leather Retro Sneakers",
    category: "Shoes",
    color: "White",
    season: "All-Season",
    occasion: "Casual",
    brand: "Adidas",
    image_url: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&q=80&w=200",
    wear_count: 22,
    created_at: new Date(Date.now() - 25 * 24 * 3600 * 1000).toISOString(),
  },
  {
    id: "cl_9",
    user_id: "user_default",
    name: "Oxford Leather Shoes",
    category: "Shoes",
    color: "Brown",
    season: "All-Season",
    occasion: "Office",
    brand: "Cole Haan",
    image_url: "https://images.unsplash.com/photo-1533867617858-e7b97e060509?auto=format&fit=crop&q=80&w=200",
    wear_count: 4,
    created_at: new Date(Date.now() - 18 * 24 * 3600 * 1000).toISOString(),
  },
  {
    id: "cl_10",
    user_id: "user_default",
    name: "Floral Wrap Summer Dress",
    category: "Dresses",
    color: "Pink",
    season: "Summer",
    occasion: "Party",
    brand: "H&M",
    image_url: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&q=80&w=200",
    wear_count: 2,
    created_at: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString(),
  },
  {
    id: "cl_11",
    user_id: "user_default",
    name: "Chronograph Leather Strap Watch",
    category: "Accessories",
    color: "Gray",
    season: "All-Season",
    occasion: "Office",
    brand: "Seiko",
    image_url: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&q=80&w=200",
    wear_count: 18,
    created_at: new Date(Date.now() - 28 * 24 * 3600 * 1000).toISOString(),
  },
  {
    id: "cl_12",
    user_id: "user_default",
    name: "Linen Warm-Beige Trousers",
    category: "Pants",
    color: "Beige",
    season: "Summer",
    occasion: "Travel",
    brand: "Mango",
    image_url: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&q=80&w=200",
    wear_count: 5,
    created_at: new Date(Date.now() - 14 * 24 * 3600 * 1000).toISOString(),
  }
];

const DEFAULT_WEEKLY_PLANS: WeeklyPlan[] = [
  {
    id: "2026-06-08",
    user_id: "user_default",
    week_start: "2026-06-08",
    plan_data: {
      Monday: { top_id: "cl_1", bottom_id: "cl_12", shoes_id: "cl_8", worn: true },
      Tuesday: { top_id: "cl_3", bottom_id: "cl_4", shoes_id: "cl_9", worn: false },
      Wednesday: { top_id: "cl_2", bottom_id: "cl_5", shoes_id: "cl_8", worn: false }
    }
  }
];

const DEFAULT_OUTFITS: Outfit[] = [
  {
    id: "out_1",
    user_id: "user_default",
    name: "Breathable Summer Style",
    top_id: "cl_1",
    bottom_id: "cl_12",
    shoes_id: "cl_8",
    occasion: "Casual",
    season: "Summer",
    created_at: new Date().toISOString()
  },
  {
    id: "out_2",
    user_id: "user_default",
    name: "Classic Corporate Casual",
    top_id: "cl_3",
    bottom_id: "cl_4",
    shoes_id: "cl_9",
    occasion: "Office",
    season: "All-Season",
    created_at: new Date().toISOString()
  }
];

// Helper to pre-load arrays in localStorage if missing
function prepLocalStorage() {
  if (!localStorage.getItem("clothes_data")) {
    localStorage.setItem("clothes_data", JSON.stringify(DEFAULT_CLOTHES));
  }
  if (!localStorage.getItem("outfits_data")) {
    localStorage.setItem("outfits_data", JSON.stringify(DEFAULT_OUTFITS));
  }
  if (!localStorage.getItem("weekly_plans_data")) {
    localStorage.setItem("weekly_plans_data", JSON.stringify(DEFAULT_WEEKLY_PLANS));
  }
}

// ----------------------------------------------------
// DATABASE SERVICE FUNCTIONS (EXPORTS)
// ----------------------------------------------------

export async function getClothes(): Promise<ClothingItem[]> {
  if (isFirebaseEnabled()) {
    const { db } = getFirebaseInstance();
    if (db) {
      try {
        const snap = await getDocs(collection(db, "clothes_items"));
        const list: ClothingItem[] = [];
        snap.forEach((docSnap) => {
          list.push({ id: docSnap.id, ...docSnap.data() } as ClothingItem);
        });
        if (list.length > 0) {
          return list;
        }
      } catch (e) {
        handleFirestoreError(e, OperationType.LIST, "clothes_items");
      }
    }
  }

  // Fallback to local storage
  prepLocalStorage();
  const c = localStorage.getItem("clothes_data");
  return c ? JSON.parse(c) : DEFAULT_CLOTHES;
}

export async function addClothingItem(item: Partial<ClothingItem>): Promise<ClothingItem> {
  const newItem: ClothingItem = {
    id: item.id || "cl_" + Math.random().toString(36).substring(2, 9),
    user_id: "user_default",
    name: item.name || "New Garment",
    category: item.category || "Shirts",
    color: item.color || "White",
    season: item.season || "All-Season",
    occasion: item.occasion || "Casual",
    brand: item.brand || "Brandless",
    image_url: item.image_url || "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&q=80&w=200",
    wear_count: item.wear_count || 0,
    created_at: new Date().toISOString()
  };

  if (isFirebaseEnabled()) {
    const { db } = getFirebaseInstance();
    if (db) {
      try {
        await setDoc(doc(db, "clothes_items", newItem.id), newItem);
        // Force sync back to local storage cache for absolute bulletproof fallback
        const current = await getClothes();
        const updated = [...current.filter(x => x.id !== newItem.id), newItem];
        localStorage.setItem("clothes_data", JSON.stringify(updated));
        return newItem;
      } catch (e) {
        handleFirestoreError(e, OperationType.WRITE, `clothes_items/${newItem.id}`);
      }
    }
  }

  prepLocalStorage();
  const current = JSON.parse(localStorage.getItem("clothes_data") || "[]");
  current.push(newItem);
  localStorage.setItem("clothes_data", JSON.stringify(current));
  return newItem;
}

export async function updateClothingItem(id: string, fields: Partial<ClothingItem>): Promise<ClothingItem> {
  const current = await getClothes();
  const foundIdx = current.findIndex(x => x.id === id);
  if (foundIdx === -1) {
    throw new Error("Sartorial item not found.");
  }
  const updatedItem: ClothingItem = {
    ...current[foundIdx],
    ...fields
  };

  if (isFirebaseEnabled()) {
    const { db } = getFirebaseInstance();
    if (db) {
      try {
        await setDoc(doc(db, "clothes_items", id), updatedItem);
        const latest = await getClothes();
        const localUpdated = latest.map(x => x.id === id ? updatedItem : x);
        localStorage.setItem("clothes_data", JSON.stringify(localUpdated));
        return updatedItem;
      } catch (e) {
        handleFirestoreError(e, OperationType.WRITE, `clothes_items/${id}`);
      }
    }
  }

  prepLocalStorage();
  const localList = JSON.parse(localStorage.getItem("clothes_data") || "[]") as ClothingItem[];
  const mapped = localList.map(x => x.id === id ? updatedItem : x);
  localStorage.setItem("clothes_data", JSON.stringify(mapped));
  return updatedItem;
}

export async function deleteClothingItem(id: string): Promise<boolean> {
  if (isFirebaseEnabled()) {
    const { db } = getFirebaseInstance();
    if (db) {
      try {
        await deleteDoc(doc(db, "clothes_items", id));
        const latest = await getClothes();
        const localFiltered = latest.filter(x => x.id !== id);
        localStorage.setItem("clothes_data", JSON.stringify(localFiltered));
        return true;
      } catch (e) {
        handleFirestoreError(e, OperationType.DELETE, `clothes_items/${id}`);
      }
    }
  }

  prepLocalStorage();
  const localList = JSON.parse(localStorage.getItem("clothes_data") || "[]") as ClothingItem[];
  const remaining = localList.filter(x => x.id !== id);
  localStorage.setItem("clothes_data", JSON.stringify(remaining));
  return true;
}

export async function getOutfits(): Promise<Outfit[]> {
  if (isFirebaseEnabled()) {
    const { db } = getFirebaseInstance();
    if (db) {
      try {
        const snap = await getDocs(collection(db, "clothes_outfits"));
        const list: Outfit[] = [];
        snap.forEach((docSnap) => {
          list.push({ id: docSnap.id, ...docSnap.data() } as Outfit);
        });
        if (list.length > 0) {
          return list;
        }
      } catch (e) {
        handleFirestoreError(e, OperationType.LIST, "clothes_outfits");
      }
    }
  }

  prepLocalStorage();
  const o = localStorage.getItem("outfits_data");
  return o ? JSON.parse(o) : DEFAULT_OUTFITS;
}

export async function addOutfit(outfitData: Partial<Outfit>): Promise<Outfit> {
  const newOutfit: Outfit = {
    id: outfitData.id || "out_" + Math.random().toString(36).substring(2, 9),
    user_id: "user_default",
    name: outfitData.name || "My Cool Outfit",
    top_id: outfitData.top_id || "",
    bottom_id: outfitData.bottom_id || "",
    shoes_id: outfitData.shoes_id || "",
    occasion: outfitData.occasion || "Casual",
    season: outfitData.season || "All-Season",
    created_at: new Date().toISOString()
  };

  if (isFirebaseEnabled()) {
    const { db } = getFirebaseInstance();
    if (db) {
      try {
        await setDoc(doc(db, "clothes_outfits", newOutfit.id), newOutfit);
        const current = await getOutfits();
        const updated = [...current.filter(x => x.id !== newOutfit.id), newOutfit];
        localStorage.setItem("outfits_data", JSON.stringify(updated));
        return newOutfit;
      } catch (e) {
        handleFirestoreError(e, OperationType.WRITE, `clothes_outfits/${newOutfit.id}`);
      }
    }
  }

  prepLocalStorage();
  const current = JSON.parse(localStorage.getItem("outfits_data") || "[]");
  current.push(newOutfit);
  localStorage.setItem("outfits_data", JSON.stringify(current));
  return newOutfit;
}

export async function deleteOutfit(id: string): Promise<boolean> {
  if (isFirebaseEnabled()) {
    const { db } = getFirebaseInstance();
    if (db) {
      try {
        await deleteDoc(doc(db, "clothes_outfits", id));
        const latest = await getOutfits();
        const localFiltered = latest.filter(x => x.id !== id);
        localStorage.setItem("outfits_data", JSON.stringify(localFiltered));
        return true;
      } catch (e) {
        handleFirestoreError(e, OperationType.DELETE, `clothes_outfits/${id}`);
      }
    }
  }

  prepLocalStorage();
  const localList = JSON.parse(localStorage.getItem("outfits_data") || "[]") as Outfit[];
  const remaining = localList.filter(x => x.id !== id);
  localStorage.setItem("outfits_data", JSON.stringify(remaining));
  return true;
}

export async function getWeeklyPlans(): Promise<WeeklyPlan[]> {
  if (isFirebaseEnabled()) {
    const { db } = getFirebaseInstance();
    if (db) {
      try {
        const snap = await getDocs(collection(db, "weekly_plans"));
        const list: WeeklyPlan[] = [];
        snap.forEach((docSnap) => {
          list.push({ id: docSnap.id, ...docSnap.data() } as WeeklyPlan);
        });
        if (list.length > 0) {
          return list;
        }
      } catch (e) {
        handleFirestoreError(e, OperationType.LIST, "weekly_plans");
      }
    }
  }

  prepLocalStorage();
  const w = localStorage.getItem("weekly_plans_data");
  return w ? JSON.parse(w) : DEFAULT_WEEKLY_PLANS;
}

export async function getWeeklyPlan(weekStart: string): Promise<WeeklyPlan> {
  const all = await getWeeklyPlans();
  const plan = all.find(w => w.week_start === weekStart);
  if (plan) {
    return plan;
  }
  return {
    id: weekStart,
    user_id: "user_default",
    week_start: weekStart,
    plan_data: {}
  };
}

export async function saveWeeklyPlan(weekStart: string, planData: any): Promise<WeeklyPlan> {
  const currentPlan = await getWeeklyPlan(weekStart);
  const updatedPlan: WeeklyPlan = {
    ...currentPlan,
    plan_data: {
      ...currentPlan.plan_data,
      ...planData
    }
  };

  if (isFirebaseEnabled()) {
    const { db } = getFirebaseInstance();
    if (db) {
      try {
        await setDoc(doc(db, "weekly_plans", weekStart), updatedPlan);
        const all = await getWeeklyPlans();
        const updatedAll = [...all.filter(x => x.week_start !== weekStart), updatedPlan];
        localStorage.setItem("weekly_plans_data", JSON.stringify(updatedAll));
        return updatedPlan;
      } catch (e) {
        handleFirestoreError(e, OperationType.WRITE, `weekly_plans/${weekStart}`);
      }
    }
  }

  prepLocalStorage();
  const allLocal = JSON.parse(localStorage.getItem("weekly_plans_data") || "[]") as WeeklyPlan[];
  const updatedAllLocal = [...allLocal.filter(x => x.week_start !== weekStart), updatedPlan];
  localStorage.setItem("weekly_plans_data", JSON.stringify(updatedAllLocal));
  return updatedPlan;
}

export async function markWornStatus(weekStart: string, day: string, worn: boolean): Promise<any> {
  const plan = await getWeeklyPlan(weekStart);
  const dayPlan = plan.plan_data[day as keyof typeof plan.plan_data];
  if (!dayPlan) {
    throw new Error(`Plan for ${day} does not exist.`);
  }

  const wasWorn = !!dayPlan.worn;
  const isWornNow = !!worn;

  if (wasWorn !== isWornNow) {
    dayPlan.worn = isWornNow;
    const increment = isWornNow ? 1 : -1;
    // Increase wear count for each associated item ID
    const itemsToUpdate = [dayPlan.top_id, dayPlan.bottom_id, dayPlan.shoes_id].filter(Boolean);
    const clothesList = await getClothes();

    for (const c of clothesList) {
      if (itemsToUpdate.includes(c.id)) {
        const newCount = Math.max(0, c.wear_count + increment);
        await updateClothingItem(c.id, { wear_count: newCount });
      }
    }
  }

  const saved = await saveWeeklyPlan(weekStart, { [day]: dayPlan });
  return saved;
}

// ----------------------------------------------------
// OFFLINE DETERMINISTIC REPLACEMENTS FOR AI ENGINES
// ----------------------------------------------------

export function classifyClothingItemLocal(name: string): any {
  const norm = name.toLowerCase();
  
  // 1. Determine Category
  let category = "Shirts";
  if (norm.includes("t-shirt") || norm.includes("tee") || norm.includes("tshirt") || norm.includes("polo")) {
    category = "T-Shirts";
  } else if (norm.includes("shirt") || norm.includes("blouse") || norm.includes("button-down")) {
    category = "Shirts";
  } else if (norm.includes("jeans") || norm.includes("denim")) {
    category = "Jeans";
  } else if (norm.includes("pants") || norm.includes("trousers") || norm.includes("chinos") || norm.includes("leggings") || norm.includes("shorts")) {
    category = "Pants";
  } else if (norm.includes("jacket") || norm.includes("coat") || norm.includes("blazer") || norm.includes("outerwear")) {
    category = "Jackets";
  } else if (norm.includes("hoodie") || norm.includes("sweatshirt") || norm.includes("sweater") || norm.includes("pullover")) {
    category = "Hoodies";
  } else if (norm.includes("dress") || norm.includes("skirt")) {
    category = "Dresses";
  } else if (norm.includes("shoes") || norm.includes("sneakers") || norm.includes("boots") || norm.includes("loafers") || norm.includes("flats") || norm.includes("heels")) {
    category = "Shoes";
  } else if (norm.includes("watch") || norm.includes("belt") || norm.includes("scarf") || norm.includes("glasses") || norm.includes("bag") || norm.includes("cap") || norm.includes("hat")) {
    category = "Accessories";
  }

  // 2. Determine Color matching list
  let color = "White";
  const availableColors = [
    "Black", "White", "Gray", "Navy Blue", "Royal Blue", 
    "Emerald Green", "Olive Green", "Beige", "Brown", 
    "Red", "Burgundy", "Pink", "Yellow", "Orange", "Purple"
  ];
  for (const c of availableColors) {
    if (norm.includes(c.toLowerCase())) {
      color = c;
      break;
    }
  }

  // 3. Determine Season matching
  let season = "All-Season";
  if (norm.includes("summer") || norm.includes("linen") || norm.includes("short") || norm.includes("breeze") || norm.includes("thin")) {
    season = "Summer";
  } else if (norm.includes("winter") || norm.includes("wool") || norm.includes("heavy") || norm.includes("fleece") || norm.includes("fur") || norm.includes("snow")) {
    season = "Winter";
  } else if (norm.includes("spring") || norm.includes("floral") || norm.includes("lightweight")) {
    season = "Spring";
  } else if (norm.includes("autumn") || norm.includes("fall") || norm.includes("suede") || norm.includes("trench")) {
    season = "Autumn";
  }

  // 4. Determine Occasion
  let occasion = "Casual";
  if (norm.includes("office") || norm.includes("work") || norm.includes("corporate") || norm.includes("business") || norm.includes("meeting") || norm.includes("suit")) {
    occasion = "Office";
  } else if (norm.includes("party") || norm.includes("club") || norm.includes("night") || norm.includes("cocktail") || norm.includes("gala")) {
    occasion = "Party";
  } else if (norm.includes("wedding") || norm.includes("formal") || norm.includes("gown") || norm.includes("tuxedo")) {
    occasion = "Wedding";
  } else if (norm.includes("travel") || norm.includes("vacation") || norm.includes("holiday") || norm.includes("cruise")) {
    occasion = "Travel";
  } else if (norm.includes("gym") || norm.includes("sport") || norm.includes("workout") || norm.includes("running") || norm.includes("athletic") || norm.includes("active")) {
    occasion = "Gym";
  }

  // 5. Material guess
  let material = "Cotton";
  if (norm.includes("linen")) material = "Linen";
  else if (norm.includes("wool")) material = "Wool";
  else if (norm.includes("silk")) material = "Silk";
  else if (norm.includes("denim")) material = "Denim";
  else if (norm.includes("leather")) material = "Leather";
  else if (norm.includes("suede")) material = "Suede";
  else if (norm.includes("fleece")) material = "Fleece";
  else if (norm.includes("polyester")) material = "Polyester";
  else if (norm.includes("nylon")) material = "Nylon";

  // 6. Guess Brand
  let brand = "Unbranded";
  const knownBrands = ["Nike", "Adidas", "Uniqlo", "Zara", "Levi's", "H&M", "Puma", "Gucci", "Ralph Lauren"];
  for (const b of knownBrands) {
    if (norm.includes(b.toLowerCase())) {
      brand = b;
      break;
    }
  }

  return {
    name: name,
    category,
    color,
    season,
    occasion,
    brand,
    material
  };
}

export function recommendOutfitLocal(
  clothes: ClothingItem[],
  occasion: string,
  season: string,
  weather: string,
  temperature: number
): {
  explanation: string;
  top_id: string;
  bottom_id: string;
  shoes_id: string;
} {
  // Filter pieces by standard categories
  const tops = clothes.filter(c => ["Shirts", "T-Shirts", "Jackets", "Hoodies"].includes(c.category));
  const bottoms = clothes.filter(c => ["Pants", "Jeans", "Dresses"].includes(c.category));
  const shoes = clothes.filter(c => c.category === "Shoes");

  if (tops.length === 0 || bottoms.length === 0 || shoes.length === 0) {
    return {
      explanation: "Please add more diverse clothes (at least one top, one bottomwear, and one footwear) to construct clean recommended lookbooks!",
      top_id: tops[0]?.id || "",
      bottom_id: bottoms[0]?.id || "",
      shoes_id: shoes[0]?.id || ""
    };
  }

  // Smart scoring system
  const scoreItem = (item: ClothingItem) => {
    let score = 0;
    if (item.occasion === occasion) score += 4;
    if (item.season === season || item.season === "All-Season") score += 3;
    // Boost items that have less wear counts so we rotate nicely!
    score += (100 - item.wear_count) * 0.05;
    return score;
  };

  const sortedTops = [...tops].sort((a, b) => scoreItem(b) - scoreItem(a));
  const sortedBottoms = [...bottoms].sort((a, b) => scoreItem(b) - scoreItem(a));
  const sortedShoes = [...shoes].sort((a, b) => scoreItem(b) - scoreItem(a));

  const bestTop = sortedTops[0];
  const bestBottom = sortedBottoms[0];
  const bestShoes = sortedShoes[0];

  const explanation = `Matched the classic ${bestTop.name} with your clean ${bestBottom.name} and completed by ${bestShoes.name}. Fused perfectly to suit a ${occasion} wear profile matching today's climate outlook (${temperature}°C, ${weather || "Sunny"}), ensuring a cost-efficient rotation cycle!`;

  return {
    explanation,
    top_id: bestTop.id,
    bottom_id: bestBottom.id,
    shoes_id: bestShoes.id
  };
}

export function recommendWeeklyPlanLocal(
  clothes: ClothingItem[],
  week_start: string,
  weather_forecast: any[]
): any {
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const plan_data: any = {};

  const tops = clothes.filter(c => ["Shirts", "T-Shirts", "Jackets", "Hoodies"].includes(c.category));
  const bottoms = clothes.filter(c => ["Pants", "Jeans", "Dresses"].includes(c.category));
  const shoes = clothes.filter(c => c.category === "Shoes");

  if (tops.length === 0 || bottoms.length === 0 || shoes.length === 0) {
    return {};
  }

  // To prevent duplicates within 5 days, keep a rolling list of last used ids
  const usedTops: string[] = [];
  const usedBottoms: string[] = [];
  const usedShoes: string[] = [];

  const getRotatedItem = (items: ClothingItem[], queue: string[]) => {
    // Try to find items not in index list
    const available = items.filter(it => !queue.includes(it.id));
    let chosenId = "";

    if (available.length > 0) {
      // Pick random one from available items
      chosenId = available[Math.floor(Math.random() * available.length)].id;
    } else {
      // Fallback: pick the first item
      chosenId = items[Math.floor(Math.random() * items.length)].id;
    }

    queue.push(chosenId);
    if (queue.length > 5) {
      queue.shift(); // keep length bounded to 5 days
    }
    return chosenId;
  };

  days.forEach((day, idx) => {
    plan_data[day] = {
      top_id: getRotatedItem(tops, usedTops),
      bottom_id: getRotatedItem(bottoms, usedBottoms),
      shoes_id: getRotatedItem(shoes, usedShoes),
      worn: idx === 0 // Default Monday as worn/logged for immediate visual layout representation
    };
  });

  return plan_data;
}

// ----------------------------------------------------
// WEATHER ENGINE
// ----------------------------------------------------

export async function getWeatherForecast(city: string): Promise<any> {
  const MOCK_WEATHER_PROFILES: any = {
    "New York": { temp: 22, condition: "Mostly Sunny", wind: 10, humidity: 55, forecast: [
      { day: "Mon", temp: 21, condition: "Sunny" },
      { day: "Tue", temp: 23, condition: "Cloudy" },
      { day: "Wed", temp: 22, condition: "Mostly Sunny" },
      { day: "Thu", temp: 19, condition: "Rainy" },
      { day: "Fri", temp: 20, condition: "Partly Cloudy" },
      { day: "Sat", temp: 24, condition: "Sunny" },
      { day: "Sun", temp: 25, condition: "Sunny" }
    ]},
    "London": { temp: 16, condition: "Light Drizzle", wind: 18, humidity: 82, forecast: [
      { day: "Mon", temp: 15, condition: "Rainy" },
      { day: "Tue", temp: 16, condition: "Drizzle" },
      { day: "Wed", temp: 17, condition: "Cloudy" },
      { day: "Thu", temp: 18, condition: "Mostly Sunny" },
      { day: "Fri", temp: 15, condition: "Rainy" },
      { day: "Sat", temp: 19, condition: "Partly Cloudy" },
      { day: "Sun", temp: 20, condition: "Sunny" }
    ]},
    "Tokyo": { temp: 28, condition: "Humid & Rainy", wind: 12, humidity: 78, forecast: [
      { day: "Mon", temp: 26, condition: "Rainy" },
      { day: "Tue", temp: 27, condition: "Overcast" },
      { day: "Wed", temp: 29, condition: "Sunny" },
      { day: "Thu", temp: 28, condition: "Thunderstorm" },
      { day: "Fri", temp: 30, condition: "Humid & Sunny" },
      { day: "Sat", temp: 31, condition: "Sunny" },
      { day: "Sun", temp: 29, condition: "Partly Cloudy" }
    ]},
    "Sydney": { temp: 14, condition: "Cool Breeze", wind: 15, humidity: 45, forecast: [
      { day: "Mon", temp: 13, condition: "Sunny" },
      { day: "Tue", temp: 14, condition: "Partly Cloudy" },
      { day: "Wed", temp: 15, condition: "Sunny" },
      { day: "Thu", temp: 14, condition: "Sunny" },
      { day: "Fri", temp: 13, condition: "Rainy" },
      { day: "Sat", temp: 14, condition: "Cool & Sunny" },
      { day: "Sun", temp: 15, condition: "Sunny" }
    ]},
    "Paris": { temp: 19, condition: "Partly Cloudy", wind: 8, humidity: 60, forecast: [
      { day: "Mon", temp: 18, condition: "Cloudy" },
      { day: "Tue", temp: 19, condition: "Mostly Sunny" },
      { day: "Wed", temp: 20, condition: "Sunny" },
      { day: "Thu", temp: 21, condition: "Sunny" },
      { day: "Fri", temp: 19, condition: "Showers" },
      { day: "Sat", temp: 18, condition: "Overcast" },
      { day: "Sun", temp: 21, condition: "Sunny" }
    ]}
  };

  const selected = MOCK_WEATHER_PROFILES[city] || MOCK_WEATHER_PROFILES["New York"];
  return { city, ...selected };
}
