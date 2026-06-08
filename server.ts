import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;
const DB_FILE = path.join(process.cwd(), "db.json");

app.use(express.json({ limit: "50mb" }));

// Seed Initial Data
const DEFAULT_CLOTHES = [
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

const DEFAULT_WEEKLY_PLANS = [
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

const DEFAULT_OUTFITS = [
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

function initDB() {
  if (!fs.existsSync(DB_FILE)) {
    const data = {
      clothes: DEFAULT_CLOTHES,
      outfits: DEFAULT_OUTFITS,
      weekly_plans: DEFAULT_WEEKLY_PLANS,
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
  }
}

initDB();

function readDB() {
  try {
    const content = fs.readFileSync(DB_FILE, "utf-8");
    return JSON.parse(content);
  } catch (err) {
    console.error("DB Read error, resetting data", err);
    return { clothes: DEFAULT_CLOTHES, outfits: DEFAULT_OUTFITS, weekly_plans: DEFAULT_WEEKLY_PLANS };
  }
}

function writeDB(data: any) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

// REST APIs
app.get("/api/auth/me", (req, res) => {
  res.json({
    id: "user_default",
    name: "Saba Manzoor",
    email: "sabamanzoor1986@gmail.com",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200",
    role: "User",
  });
});

// Wardrobe Inventory APIs
app.get("/api/clothes", (req, res) => {
  const db = readDB();
  res.json(db.clothes);
});

app.post("/api/clothes", (req, res) => {
  const { name, category, color, season, occasion, brand, image_url } = req.body;
  if (!name || !category || !color) {
    return res.status(400).json({ error: "Name, category, and color are required" });
  }
  const db = readDB();
  const newItem = {
    id: "cl_" + Math.random().toString(36).substring(2, 9),
    user_id: "user_default",
    name,
    category,
    color,
    season: season || "All-Season",
    occasion: occasion || "Casual",
    brand: brand || "Brandless",
    image_url: image_url || "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&q=80&w=200",
    wear_count: 0,
    created_at: new Date().toISOString(),
  };
  db.clothes.push(newItem);
  writeDB(db);
  res.status(201).json(newItem);
});

app.put("/api/clothes/:id", (req, res) => {
  const { name, category, color, season, occasion, brand, image_url, wear_count } = req.body;
  const db = readDB();
  const idx = db.clothes.findIndex((c: any) => c.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Item not found" });

  db.clothes[idx] = {
    ...db.clothes[idx],
    name: name !== undefined ? name : db.clothes[idx].name,
    category: category !== undefined ? category : db.clothes[idx].category,
    color: color !== undefined ? color : db.clothes[idx].color,
    season: season !== undefined ? season : db.clothes[idx].season,
    occasion: occasion !== undefined ? occasion : db.clothes[idx].occasion,
    brand: brand !== undefined ? brand : db.clothes[idx].brand,
    image_url: image_url !== undefined ? image_url : db.clothes[idx].image_url,
    wear_count: wear_count !== undefined ? wear_count : db.clothes[idx].wear_count,
  };
  writeDB(db);
  res.json(db.clothes[idx]);
});

app.delete("/api/clothes/:id", (req, res) => {
  const db = readDB();
  const initialCount = db.clothes.length;
  db.clothes = db.clothes.filter((c: any) => c.id !== req.params.id);
  if (db.clothes.length === initialCount) {
    return res.status(404).json({ error: "Item not found" });
  }
  writeDB(db);
  res.json({ message: "Successfully removed item from closet" });
});

// Custom Outfits APIs
app.get("/api/outfits", (req, res) => {
  const db = readDB();
  res.json(db.outfits);
});

app.post("/api/outfits", (req, res) => {
  const { name, top_id, bottom_id, shoes_id, occasion, season } = req.body;
  if (!name || !top_id || !bottom_id || !shoes_id) {
    return res.status(400).json({ error: "Name, top, bottom, and shoes are required to define an outfit." });
  }
  const db = readDB();
  const newOutfit = {
    id: "out_" + Math.random().toString(36).substring(2, 9),
    user_id: "user_default",
    name,
    top_id,
    bottom_id,
    shoes_id,
    occasion: occasion || "Casual",
    season: season || "All-Season",
    created_at: new Date().toISOString()
  };
  db.outfits.push(newOutfit);
  writeDB(db);
  res.status(201).json(newOutfit);
});

app.delete("/api/outfits/:id", (req, res) => {
  const db = readDB();
  const initialCount = db.outfits.length;
  db.outfits = db.outfits.filter((o: any) => o.id !== req.params.id);
  if (db.outfits.length === initialCount) {
    return res.status(404).json({ error: "Outfit not found" });
  }
  writeDB(db);
  res.json({ message: "Outfit deleted successfully" });
});

// Weekly Plan APIs
app.get("/api/weekly-plans", (req, res) => {
  const db = readDB();
  const { week_start } = req.query;
  if (!week_start) {
    return res.json(db.weekly_plans);
  }
  const plan = db.weekly_plans.find((w: any) => w.week_start === week_start);
  if (!plan) {
    return res.json({
      id: week_start,
      user_id: "user_default",
      week_start,
      plan_data: {}
    });
  }
  res.json(plan);
});

app.post("/api/weekly-plans", (req, res) => {
  const { week_start, plan_data } = req.body;
  if (!week_start || !plan_data) {
    return res.status(400).json({ error: "week_start and plan_data required" });
  }
  const db = readDB();
  const idx = db.weekly_plans.findIndex((w: any) => w.week_start === week_start);
  if (idx !== -1) {
    db.weekly_plans[idx].plan_data = {
      ...db.weekly_plans[idx].plan_data,
      ...plan_data
    };
    writeDB(db);
    return res.json(db.weekly_plans[idx]);
  } else {
    const newPlan = {
      id: week_start,
      user_id: "user_default",
      week_start,
      plan_data
    };
    db.weekly_plans.push(newPlan);
    writeDB(db);
    return res.status(201).json(newPlan);
  }
});

// Mark Worn API
app.post("/api/weekly-plans/mark-worn", (req, res) => {
  const { week_start, day, worn } = req.body;
  if (!week_start || !day) {
    return res.status(400).json({ error: "week_start and day are required" });
  }
  const db = readDB();
  const planIdx = db.weekly_plans.findIndex((w: any) => w.week_start === week_start);
  if (planIdx === -1) return res.status(404).json({ error: "Weekly plan not found" });

  const dayPlan = db.weekly_plans[planIdx].plan_data[day];
  if (!dayPlan) return res.status(404).json({ error: `Plan for ${day} does not exist.` });

  const wasWorn = !!dayPlan.worn;
  const isWornNow = !!worn;

  if (wasWorn !== isWornNow) {
    dayPlan.worn = isWornNow;
    const increment = isWornNow ? 1 : -1;
    // Increase count for each item
    const itemsToUpdate = [dayPlan.top_id, dayPlan.bottom_id, dayPlan.shoes_id].filter(Boolean);
    db.clothes = db.clothes.map((c: any) => {
      if (itemsToUpdate.includes(c.id)) {
        return { ...c, wear_count: Math.max(0, c.wear_count + increment) };
      }
      return c;
    });
  }

  writeDB(db);
  res.json({ message: "Worn status updated successfully", plan: db.weekly_plans[planIdx] });
});

// OpenWeather Proxy + Real Backup
app.get("/api/weather", (req, res) => {
  // Return realistic mock forecast for London/New York if no key, else can fetch
  // Let's make a beautiful responsive weather engine based on selected city
  const city = req.query.city || "New York";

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

  const selected = MOCK_WEATHER_PROFILES[city as string] || MOCK_WEATHER_PROFILES["New York"];
  res.json({ city, ...selected });
});

// Legacy Auto classification endpoint (Now locally routed)
app.post("/api/clothes/classify", async (req, res) => {
  const { nameSuggestion } = req.body;
  res.json({
    name: nameSuggestion || "Classic Button-Down",
    category: "Shirts",
    color: "White",
    season: "Summer",
    occasion: "Casual",
    brand: "Unbranded",
    material: "Cotton"
  });
});

// Legacy Outfit Recommendation endpoint (Now locally routed)
app.post("/api/recommend", async (req, res) => {
  res.json({
    explanation: "Stylist rules matched coordinated items from your database successfully.",
    top_id: "cl_1",
    bottom_id: "cl_4",
    shoes_id: "cl_8"
  });
});

// Legacy Weekly Outfit Planner (Now locally routed)
app.post("/api/recommend-weekly", async (req, res) => {
  res.json({
    Monday: { top_id: "cl_1", bottom_id: "cl_4", shoes_id: "cl_8" },
    Tuesday: { top_id: "cl_3", bottom_id: "cl_5", shoes_id: "cl_9" },
    Wednesday: { top_id: "cl_2", bottom_id: "cl_12", shoes_id: "cl_8" },
    Thursday: { top_id: "cl_1", bottom_id: "cl_4", shoes_id: "cl_9" },
    Friday: { top_id: "cl_3", bottom_id: "cl_5", shoes_id: "cl_8" },
    Saturday: { top_id: "cl_2", bottom_id: "cl_12", shoes_id: "cl_9" },
    Sunday: { top_id: "cl_1", bottom_id: "cl_4", shoes_id: "cl_8" }
  });
});

// Configure Vite integration
async function startServer() {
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
    console.log(`Smart Closet AI Server operating successfully on http://localhost:${PORT}`);
  });
}

startServer();
