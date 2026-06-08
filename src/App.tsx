import React, { useState, useEffect } from "react";
import { 
  Shirt, LayoutDashboard, Calendar, ClipboardCheck, Sparkles, 
  BarChart3, User, LogOut, CheckCircle2, CloudSun, RefreshCw, AlertCircle
} from "lucide-react";

import LandingPage from "./components/LandingPage";
import Dashboard from "./components/Dashboard";
import Closet from "./components/Closet";
import OutfitPlanner from "./components/OutfitPlanner";
import CalendarView from "./components/CalendarView";
import AnalyticsView from "./components/AnalyticsView";
import ProfileView from "./components/ProfileView";

import { ClothingItem, WeeklyPlan, Outfit } from "./types";
import { 
  getClothes, 
  addClothingItem, 
  updateClothingItem, 
  deleteClothingItem, 
  getOutfits, 
  addOutfit, 
  deleteOutfit, 
  getWeeklyPlan, 
  saveWeeklyPlan, 
  markWornStatus, 
  getWeatherForecast,
  recommendOutfitLocal
} from "./lib/dbService";

export default function App() {
  // Navigation & Splash controls
  const [hasEntered, setHasEntered] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");

  // Closet & Planning states
  const [clothes, setClothes] = useState<ClothingItem[]>([]);
  const [outfits, setOutfits] = useState<Outfit[]>([]);
  const [weeklyPlan, setWeeklyPlan] = useState<WeeklyPlan | null>(null);
  const [loading, setLoading] = useState(true);

  // Weather States
  const [selectedCity, setSelectedCity] = useState("New York");
  const [weatherData, setWeatherData] = useState<any>(null);

  // Home Suggestion states
  const [aiRecommendation, setAiRecommendation] = useState<any>(null);
  const [aiRecLoading, setAiRecLoading] = useState(false);

  // Global Sync Status
  const [syncError, setSyncError] = useState("");
  const [syncSuccess, setSyncSuccess] = useState("");

  // Load initial data from Unified Service Engine (supports dynamic Firebase Firestore or LocalStorage)
  const loadData = async () => {
    setLoading(true);
    setSyncError("");
    try {
      const [dataClothes, dataOutfits, dataPlan] = await Promise.all([
        getClothes(),
        getOutfits(),
        getWeeklyPlan("2026-06-08")
      ]);

      setClothes(dataClothes);
      setOutfits(dataOutfits);
      setWeeklyPlan(dataPlan);
    } catch (err: any) {
      console.error(err);
      setSyncError(err.message || "Unable to synchronize closet inventory from database.");
    } finally {
      setLoading(false);
    }
  };

  // Load weather forecasts
  const loadWeather = async (city: string) => {
    try {
      const result = await getWeatherForecast(city);
      setWeatherData(result);
    } catch (err) {
      console.error("Failed to fetch weather forecast:", err);
    }
  };

  useEffect(() => {
    loadData();
    loadWeather(selectedCity);
  }, []);

  useEffect(() => {
    loadWeather(selectedCity);
  }, [selectedCity]);

  // Wardrobe callbacks
  const handleAddItem = async (item: Partial<ClothingItem>) => {
    try {
      const saved = await addClothingItem(item);
      await loadData();
      setSyncSuccess("Item successfully deposited to closet!");
      setTimeout(() => setSyncSuccess(""), 4000);
      return saved;
    } catch (err: any) {
      setSyncError(err.message);
      throw err;
    }
  };

  const handleUpdateItem = async (id: string, updatedFields: Partial<ClothingItem>) => {
    try {
      const updated = await updateClothingItem(id, updatedFields);
      await loadData();
      setSyncSuccess("Sartorial item coordinates modified successfully.");
      setTimeout(() => setSyncSuccess(""), 4000);
      return updated;
    } catch (err: any) {
      setSyncError(err.message);
      throw err;
    }
  };

  const handleDeleteItem = async (id: string): Promise<boolean> => {
    if (!window.confirm("Are you sure you want to discard this item from your closet?")) {
      return false;
    }
    try {
      await deleteClothingItem(id);
      await loadData();
      setSyncSuccess("Garment removed from digital repository.");
      setTimeout(() => setSyncSuccess(""), 4000);
      return true;
    } catch (err: any) {
      setSyncError(err.message);
      return false;
    }
  };

  // Outfit / Lookbook callbacks
  const handleSaveOutfit = async (combo: Partial<Outfit>) => {
    try {
      const saved = await addOutfit(combo);
      await loadData();
      setSyncSuccess("Style matched combination cataloged successfully!");
      setTimeout(() => setSyncSuccess(""), 4000);
      return saved;
    } catch (err: any) {
      setSyncError(err.message);
      throw err;
    }
  };

  const handleDeleteOutfit = async (id: string): Promise<boolean> => {
    if (!window.confirm("Do you want to disband this style lookbook combination?")) {
      return false;
    }
    try {
      await deleteOutfit(id);
      await loadData();
      setSyncSuccess("Disbanded styling combination.");
      setTimeout(() => setSyncSuccess(""), 4000);
      return true;
    } catch (err: any) {
      setSyncError(err.message);
      return false;
    }
  };

  // Schedule planning callbacks
  const handleSaveWeeklyPlan = async (weekStart: string, planData: any) => {
    try {
      const saved = await saveWeeklyPlan(weekStart, planData);
      await loadData();
      setSyncSuccess("Sartorial itinerary updated successfully.");
      setTimeout(() => setSyncSuccess(""), 4000);
      return saved;
    } catch (err: any) {
      setSyncError(err.message);
      throw err;
    }
  };

  const handleMarkWorn = async (day: string, worn: boolean) => {
    try {
      await markWornStatus("2026-06-08", day, worn);
      await loadData();
      setSyncSuccess("Wear count recorded. Wardrobe analytics indices refreshed!");
      setTimeout(() => setSyncSuccess(""), 4000);
    } catch (err: any) {
      setSyncError(err.message);
    }
  };

  // Trigger Individual Outfit style advice locally and deterministically
  const triggerAISO = async (occasion: string) => {
    if (clothes.length === 0) {
      setSyncError("Wardrobe inventory is currently empty! Register item pieces first.");
      return;
    }
    setAiRecLoading(true);
    setSyncError("");
    setAiRecommendation(null);

    try {
      const temp = weatherData?.temp || 22;
      const weatherName = weatherData?.condition || "Sunny";
      
      // Determine matching season
      const calculatedSeason = weatherData?.condition?.includes("Snow") || temp < 12 ? "Winter" : "Summer";

      // Execute smart matching ruleset
      const result = recommendOutfitLocal(clothes, occasion, calculatedSeason, weatherName, temp);
      
      // Artificial short delay to make the style transition feel satisfying
      await new Promise(r => setTimeout(r, 600));
      setAiRecommendation(result);
    } catch (err: any) {
      setSyncError(err.message || "Failed to contact style recommendation engine.");
    } finally {
      setAiRecLoading(false);
    }
  };

  // If splash was not cleared
  if (!hasEntered) {
    return <LandingPage onEnter={() => setHasEntered(true)} />;
  }

  // Navigation Render mapping
  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[400px] text-slate-500">
          <RefreshCw className="w-10 h-10 animate-spin text-emerald-600 mb-3" />
          <p className="font-bold text-sm">Syncing Closet Data...</p>
          <p className="text-xs text-slate-400 mt-1">Downloading wardrobe metrics and styling combinations safely.</p>
        </div>
      );
    }

    switch (activeTab) {
      case "dashboard":
        return (
          <Dashboard 
            clothes={clothes} 
            weeklyPlan={weeklyPlan} 
            onNavigate={(tab) => setActiveTab(tab)}
            weather={weatherData}
            setCity={setSelectedCity}
            triggerAISO={triggerAISO}
            aiRecommendation={aiRecommendation}
            aiRecLoading={aiRecLoading}
            onMarkWorn={handleMarkWorn}
          />
        );
      case "closet":
        return (
          <Closet 
            clothes={clothes}
            onAddItem={handleAddItem}
            onUpdateItem={handleUpdateItem}
            onDeleteItem={handleDeleteItem}
          />
        );
      case "planner":
        return (
          <OutfitPlanner 
            clothes={clothes}
            outfits={outfits}
            weeklyPlan={weeklyPlan}
            onSaveWeeklyPlan={handleSaveWeeklyPlan}
            onSaveOutfit={handleSaveOutfit}
            onDeleteOutfit={handleDeleteOutfit}
            weather={weatherData}
            onMarkWorn={handleMarkWorn}
          />
        );
      case "calendar":
        return (
          <CalendarView 
            clothes={clothes} 
            weeklyPlan={weeklyPlan} 
            onSaveWeeklyPlan={handleSaveWeeklyPlan}
          />
        );
      case "analytics":
        return <AnalyticsView clothes={clothes} />;
      case "profile":
        return <ProfileView />;
      default:
        return <div className="text-slate-400 text-sm">Page tab does not exist.</div>;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/65 flex flex-col md:flex-row font-sans text-slate-850">
      
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-white border-r border-slate-100/80 flex flex-col justify-between shrink-0 shadow-[4px_0_24px_rgba(148,163,184,0.03)] z-10">
        <div>
          {/* Logo brand */}
          <div className="px-6 py-6 border-b border-slate-50 flex items-center space-x-3">
            <div className="w-9 h-9 bg-slate-900 text-white rounded-xl flex items-center justify-center shadow-md shadow-slate-950/10 shrink-0">
              <Shirt className="w-5 h-5 text-emerald-400" />
            </div>
            <span className="font-extrabold text-slate-900 text-base tracking-tight">Smart Closet <span className="text-emerald-600">Pro</span></span>
          </div>
  
          {/* Nav Links */}
          <nav className="p-4 space-y-1.5 text-left">
            {[
              { id: "dashboard", label: "Dashboard", Icon: LayoutDashboard },
              { id: "closet", label: "My Closet", Icon: Shirt },
              { id: "planner", label: "Outfit Planner", Icon: ClipboardCheck },
              { id: "calendar", label: "Calendar Rotation", Icon: Calendar },
              { id: "closet-metrics", label: "Closet Metrics", Icon: BarChart3, tabId: "analytics" },
              { id: "profile", label: "Stylist Profile", Icon: User },
            ].map((link) => {
              const targetTab = link.tabId || link.id;
              const active = activeTab === targetTab;
              return (
                <button
                  key={link.id}
                  onClick={() => setActiveTab(targetTab)}
                  className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                    active 
                      ? "bg-slate-900 text-white shadow-md shadow-slate-950/10" 
                      : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  <link.Icon className={`w-4.5 h-4.5 shrink-0 ${active ? "text-emerald-400" : "text-slate-400"}`} />
                  <span>{link.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
  
        {/* Sync panel and Profile info */}
        <div className="p-4 border-t border-slate-50 text-left space-y-4">
          <div className="flex items-center space-x-3 px-2 py-1 bg-slate-50/55 rounded-xl border border-slate-100/50">
            <img 
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200" 
              className="w-9 h-9 rounded-xl object-cover ring-2 ring-emerald-500/10"
              alt="Saba Manzoor avatar"
            />
            <div className="overflow-hidden">
              <p className="text-xs font-bold text-slate-800 truncate">Saba Manzoor</p>
              <p className="text-[10px] text-slate-400 font-medium truncate">sabamanzoor1986@gmail.com</p>
            </div>
          </div>
  
          <button
            onClick={() => setHasEntered(false)}
            className="w-full flex items-center justify-center space-x-2 py-2.5 px-3 bg-slate-50 hover:bg-slate-100/80 hover:text-slate-800 text-slate-500 text-xs font-bold rounded-xl border border-slate-150 transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Close Application</span>
          </button>
        </div>
      </aside>
  
      {/* Main Body */}
      <div className="flex-1 flex flex-col min-h-screen">
        
        {/* Top bar alerts for success / failure synced notifications */}
        {(syncError || syncSuccess) && (
          <div className="sticky top-0 z-40 w-full animate-in slide-in-from-top duration-200">
            {syncError && (
              <div className="bg-red-50 text-red-800 px-6 py-3.5 border-b border-red-100 font-bold text-xs flex items-center space-x-2 text-left">
                <AlertCircle className="w-4.5 h-4.5 text-red-650 shrink-0" />
                <span>Error: {syncError}</span>
              </div>
            )}
            {syncSuccess && (
              <div className="bg-emerald-50 text-emerald-800 px-6 py-3.5 border-b border-emerald-100 font-bold text-xs flex items-center space-x-2 text-left">
                <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600 shrink-0 animate-bounce" />
                <span>Success: {syncSuccess}</span>
              </div>
            )}
          </div>
        )}
  
        {/* Interactive content area */}
        <main className="flex-1 p-6 md:p-10 max-w-7xl mx-auto w-full">
          {renderContent()}
        </main>
      </div>
  
    </div>
  );
}
