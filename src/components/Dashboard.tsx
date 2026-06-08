import React, { useState } from "react";
import { 
  Shirt, Sparkles, TrendingUp, CloudSun, Calendar, AlertCircle, ShoppingBag, 
  MapPin, CheckCircle2, ChevronRight, HelpCircle
} from "lucide-react";
import { ClothingItem, WeeklyPlan, CATEGORIES, OCCASIONS } from "../types";

interface DashboardProps {
  clothes: ClothingItem[];
  weeklyPlan: WeeklyPlan | null;
  onNavigate: (tab: string) => void;
  weather: any;
  setCity: (city: string) => void;
  triggerAISO: (occasion: string) => void;
  aiRecommendation: any;
  aiRecLoading: boolean;
  onMarkWorn: (day: string, worn: boolean) => void;
}

export default function Dashboard({
  clothes,
  weeklyPlan,
  onNavigate,
  weather,
  setCity,
  triggerAISO,
  aiRecommendation,
  aiRecLoading,
  onMarkWorn,
}: DashboardProps) {
  const [selectedOccasion, setSelectedOccasion] = useState("Casual");

  // Calculations
  const totalItems = clothes.length;
  
  // Seasonal Counts
  const seasonalStats = {
    Summer: clothes.filter(c => c.season === "Summer").length,
    Winter: clothes.filter(c => c.season === "Winter").length,
    Spring: clothes.filter(c => c.season === "Spring").length,
    Autumn: clothes.filter(c => c.season === "Autumn").length,
    "All-Season": clothes.filter(c => c.season === "All-Season").length,
  };

  // Most Worn Items
  const sortedByWear = [...clothes]
    .filter(c => c.wear_count > 0)
    .sort((a, b) => b.wear_count - a.wear_count)
    .slice(0, 4);

  // Today is defined by current local date info
  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const currentDayIndex = new Date().getDay();
  // Ensure we don't crash on Sunday (we can default Sunday plan)
  const todayName = dayNames[currentDayIndex];
  
  const todayPlan = weeklyPlan?.plan_data?.[todayName as keyof typeof weeklyPlan.plan_data];

  // Map IDs to Items
  const getClothingItem = (id?: string) => clothes.find(c => c.id === id);

  const todayTop = getClothingItem(todayPlan?.top_id);
  const todayBottom = getClothingItem(todayPlan?.bottom_id);
  const todayShoes = getClothingItem(todayPlan?.shoes_id);

  // Suggestions for Temperatures
  const getTemperatureAdvice = (temp: number) => {
    if (temp >= 30) return "If temperature exceeds 30°C, prioritize breathable cotton & linen clothing and avoid layering.";
    if (temp <= 12) return "Cold temperatures below 12°C. Prioritize wool sweaters, thermal bases, and windbreaker jackets.";
    if (temp <= 18) return "Mild breeze. Perfect weather for light jackets, hoodies, and layer-friendly oxford shirts.";
    return "Pleasant weather conditions. Most casual and standard office wardrobes fit perfectly.";
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Top Welcome Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-800">Hello, Saba</h2>
          <p className="text-sm text-slate-500">Welcome back to your curated digital wardrobe.</p>
        </div>
        
        {/* Weather Status Controls */}
        <div className="flex items-center space-x-3 bg-white px-4 py-3 rounded-2xl border border-slate-100 shadow-sm">
          <CloudSun className="w-6 h-6 text-emerald-600 animate-bounce duration-1000" />
          <div className="text-left">
            <div className="flex items-center space-x-2">
              <select 
                value={weather?.city || "New York"}
                onChange={(e) => setCity(e.target.value)}
                className="font-semibold text-slate-800 bg-transparent py-0.5 pr-8 border border-transparent hover:border-slate-200 rounded text-sm cursor-pointer focus:outline-none"
              >
                <option value="New York">New York</option>
                <option value="London">London</option>
                <option value="Tokyo">Tokyo</option>
                <option value="Sydney">Sydney</option>
                <option value="Paris">Paris</option>
              </select>
            </div>
            <p className="text-xs text-slate-500">{weather?.temp}°C • {weather?.condition}</p>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Total Garments */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100/60 shadow-[0_2px_12px_rgba(148,163,184,0.04)] flex items-center space-x-4">
          <div className="w-11 h-11 bg-slate-900 text-white rounded-xl flex items-center justify-center shadow-md shadow-slate-950/10">
            <Shirt className="w-5 h-5 text-emerald-450" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Wardrobe</p>
            <h3 className="text-xl font-extrabold text-slate-800 mt-0.5">{totalItems} Items</h3>
          </div>
        </div>

        {/* Summer Items */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100/60 shadow-[0_2px_12px_rgba(148,163,184,0.04)] flex items-center space-x-4 cursor-pointer hover:border-emerald-500/25 hover:shadow-md transition-all duration-350" onClick={() => onNavigate("closet")}>
          <div className="w-11 h-11 bg-amber-50 rounded-xl flex items-center justify-center text-amber-500 text-lg">
            ☀️
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Summer Wear</p>
            <h3 className="text-xl font-extrabold text-slate-800 mt-0.5">{seasonalStats.Summer} Items</h3>
          </div>
        </div>

        {/* Winter Items */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100/60 shadow-[0_2px_12px_rgba(148,163,184,0.04)] flex items-center space-x-4 cursor-pointer hover:border-emerald-500/25 hover:shadow-md transition-all duration-350" onClick={() => onNavigate("closet")}>
          <div className="w-11 h-11 bg-blue-50 rounded-xl flex items-center justify-center text-blue-500 text-lg">
            ❄️
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Winter Wear</p>
            <h3 className="text-xl font-extrabold text-slate-800 mt-0.5">{seasonalStats.Winter} Items</h3>
          </div>
        </div>

        {/* Most Worn */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100/60 shadow-[0_2px_12px_rgba(148,163,184,0.04)] flex items-center space-x-4 cursor-pointer hover:border-emerald-500/25 hover:shadow-md transition-all duration-350" onClick={() => onNavigate("analytics")}>
          <div className="w-11 h-11 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Rotation Quality</p>
            <h3 className="text-xl font-extrabold text-slate-800 mt-0.5">Excellent</h3>
          </div>
        </div>
      </div>

      {/* Main sections: Today's Outfit & Custom AI Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left: Today's Planned Outfit or Prompt */}
        <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-100/60 shadow-[0_4px_20px_rgba(148,163,184,0.03)] flex flex-col justify-between h-full min-h-[460px]">
          <div>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
                <Calendar className="w-4.5 h-4.5 text-slate-900" />
                <span>Today's Outfit</span>
              </h3>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 bg-slate-900 text-white rounded-full">
                {todayName}
              </span>
            </div>

            {/* If Today contains a plan */}
            {todayPlan ? (
              <div className="space-y-4">
                <div className="bg-slate-50/50 border border-slate-100 rounded-xl p-3.5 space-y-3.5">
                  {/* Top */}
                  <div className="flex items-center space-x-3.5">
                    <img 
                      src={todayTop?.image_url} 
                      alt="" 
                      className="w-12 h-12 rounded-xl object-cover border border-slate-200/40 ring-4 ring-slate-100/30 shrink-0"
                      onError={(e) => { (e.target as any).src = "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&q=80&w=200"; }}
                    />
                    <div>
                      <p className="text-[9px] uppercase font-bold tracking-wider text-slate-400">Topwear</p>
                      <p className="text-xs font-bold text-slate-700">{todayTop?.name || "No shirt selected"}</p>
                    </div>
                  </div>

                  {/* Bottom */}
                  <div className="flex items-center space-x-3.5 border-t border-slate-200/30 pt-3">
                    <img 
                      src={todayBottom?.image_url} 
                      alt="" 
                      className="w-12 h-12 rounded-xl object-cover border border-slate-200/40 ring-4 ring-slate-100/30 shrink-0"
                      onError={(e) => { (e.target as any).src = "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&q=80&w=200"; }}
                    />
                    <div>
                      <p className="text-[9px] uppercase font-bold tracking-wider text-slate-400">Bottomwear</p>
                      <p className="text-xs font-bold text-slate-700">{todayBottom?.name || "No trousers selected"}</p>
                    </div>
                  </div>

                  {/* Shoes */}
                  <div className="flex items-center space-x-3.5 border-t border-slate-200/30 pt-3">
                    <img 
                      src={todayShoes?.image_url} 
                      alt="" 
                      className="w-12 h-12 rounded-xl object-cover border border-slate-200/40 ring-4 ring-slate-100/30 shrink-0"
                      onError={(e) => { (e.target as any).src = "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&q=80&w=200"; }}
                    />
                    <div>
                      <p className="text-[9px] uppercase font-bold tracking-wider text-slate-400">Footwear</p>
                      <p className="text-xs font-bold text-slate-700">{todayShoes?.name || "No footwear selected"}</p>
                    </div>
                  </div>
                </div>

                {/* Mark Worn controls */}
                <div className="border-t border-slate-100/80 pt-4 mt-2">
                  {todayPlan.worn ? (
                    <div className="bg-emerald-50 text-emerald-800 py-3 px-4 rounded-xl flex items-center justify-center space-x-2 text-xs font-bold border border-emerald-100/50">
                      <CheckCircle2 className="w-4.5 h-4.5 text-emerald-605" />
                      <span>Outfit Logged as Worn Today</span>
                    </div>
                  ) : (
                    <button
                      onClick={() => onMarkWorn(todayName, true)}
                      className="w-full text-center py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-all shadow-sm cursor-pointer"
                    >
                      Log Outfit as Worn
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center py-10 flex flex-col items-center justify-center h-56 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                <ShoppingBag className="w-8 h-8 text-slate-300 mb-3" />
                <p className="text-xs font-bold text-slate-800">No Outfit Planned Today</p>
                <p className="text-[11px] text-slate-400 max-w-[200px] mt-1 text-center">Plan your week to schedule custom daily wears.</p>
                <button
                  onClick={() => onNavigate("planner")}
                  className="mt-4 px-4.5 py-2 bg-slate-900 text-white hover:bg-slate-800 text-[11px] font-bold rounded-lg transition-all cursor-pointer"
                >
                  Create Plan
                </button>
              </div>
            )}
          </div>

          <div className="mt-6 border-t border-slate-100 pt-4">
            <div className="flex items-start space-x-2.5 text-xs text-slate-500 bg-slate-50/60 p-3.5 rounded-xl border border-slate-100">
              <AlertCircle className="w-4.5 h-4.5 text-slate-650 shrink-0 mt-0.5" />
              <p className="leading-relaxed">{getTemperatureAdvice(weather?.temp)}</p>
            </div>
          </div>
        </div>

        {/* Right: AI Styling recommendations playground */}
        <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-100/60 shadow-[0_4px_20px_rgba(148,163,184,0.03)] flex flex-col justify-between">
          <div>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-5 h-5 text-emerald-500" />
                <h3 className="font-bold text-slate-800 text-base">Smart Outfit Generator</h3>
              </div>
              
              {/* Controls */}
              <div className="flex items-center space-x-3.5">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Occasion:</span>
                <select
                  value={selectedOccasion}
                  onChange={(e) => setSelectedOccasion(e.target.value)}
                  className="text-xs font-bold text-slate-700 bg-slate-100/80 hover:bg-slate-150 border-none rounded-xl px-3 py-2 focus:outline-none cursor-pointer transition-all"
                >
                  {OCCASIONS.map(occ => (
                    <option key={occ} value={occ}>{occ}</option>
                  ))}
                </select>

                <button
                  onClick={() => triggerAISO(selectedOccasion)}
                  disabled={aiRecLoading || clothes.length < 3}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-all flex items-center space-x-1.5 border-none disabled:bg-slate-100 disabled:text-slate-400 cursor-pointer shadow-sm"
                >
                  {aiRecLoading ? (
                    <span className="flex items-center gap-1.5">
                      <div className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                      <span>Styling...</span>
                    </span>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Ask AI Stylist</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* AI Recommendation Outcome Card */}
            {aiRecommendation ? (
              <div className="bg-slate-50/50 border border-slate-100/85 rounded-2xl p-5 space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold text-sm shrink-0">
                    ✨
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 text-sm">Suggested Outfit Proposal</h4>
                    <p className="text-xs text-slate-600 font-semibold mt-1 bg-white/75 px-3 py-2.5 rounded-xl border border-slate-100/70 flex items-center gap-1.5 leading-relaxed">
                      "{aiRecommendation.explanation}"
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 pt-2">
                  {/* Topwear option */}
                  {(() => {
                    const recTop = getClothingItem(aiRecommendation.top_id);
                    return (
                      <div className="bg-white p-3.5 rounded-xl border border-slate-100/80 hover:border-emerald-500/20 transition-all flex flex-col items-center shadow-[0_2px_8px_rgba(148,163,184,0.02)]">
                        <img 
                          src={recTop?.image_url} 
                          className="w-16 h-16 object-cover rounded-xl border border-slate-150 ring-4 ring-slate-100/10" 
                          onError={(e) => { (e.target as any).src = "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&q=80&w=200"; }}
                          alt=""
                        />
                        <span className="text-[9px] font-bold text-emerald-600 mt-2.5 uppercase tracking-wider">Suggested Top</span>
                        <p className="text-xs font-bold text-slate-700 text-center mt-1.5 line-clamp-1 w-full">{recTop?.name || "Custom top matching"}</p>
                      </div>
                    );
                  })()}

                  {/* Bottomwear option */}
                  {(() => {
                    const recBottom = getClothingItem(aiRecommendation.bottom_id);
                    return (
                      <div className="bg-white p-3.5 rounded-xl border border-slate-100/80 hover:border-emerald-500/20 transition-all flex flex-col items-center shadow-[0_2px_8px_rgba(148,163,184,0.02)]">
                        <img 
                          src={recBottom?.image_url} 
                          className="w-16 h-16 object-cover rounded-xl border border-slate-150 ring-4 ring-slate-100/10" 
                          onError={(e) => { (e.target as any).src = "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&q=80&w=200"; }}
                          alt=""
                        />
                        <span className="text-[9px] font-bold text-emerald-600 mt-2.5 uppercase tracking-wider">Suggested Trousers</span>
                        <p className="text-xs font-bold text-slate-700 text-center mt-1.5 line-clamp-1 w-full">{recBottom?.name || "Custom bottoms matching"}</p>
                      </div>
                    );
                  })()}

                  {/* Footwear option */}
                  {(() => {
                    const recShoes = getClothingItem(aiRecommendation.shoes_id);
                    return (
                      <div className="bg-white p-3.5 rounded-xl border border-slate-100/80 hover:border-emerald-500/20 transition-all flex flex-col items-center shadow-[0_2px_8px_rgba(148,163,184,0.02)]">
                        <img 
                          src={recShoes?.image_url} 
                          className="w-16 h-16 object-cover rounded-xl border border-slate-150 ring-4 ring-slate-100/10" 
                          onError={(e) => { (e.target as any).src = "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&q=80&w=200"; }}
                          alt=""
                        />
                        <span className="text-[9px] font-bold text-emerald-600 mt-2.5 uppercase tracking-wider">Suggested Shoes</span>
                        <p className="text-xs font-bold text-slate-700 text-center mt-1.5 line-clamp-1 w-full">{recShoes?.name || "Shoes choice"}</p>
                      </div>
                    );
                  })()}
                </div>
              </div>
            ) : (
              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-8 text-center flex flex-col items-center justify-center min-h-[220px]">
                <Sparkles className="w-10 h-10 text-emerald-600/30 mb-2 animate-pulse" />
                <h4 className="font-bold text-slate-700 text-sm">Need styling inspiration today?</h4>
                <p className="text-xs text-slate-400 mt-1.5 max-w-sm">
                  Let Gemini analyze your closet pieces and formulate the ultimate combination for {selectedOccasion} wear in {weather?.city} today.
                </p>
              </div>
            )}
          </div>

          {/* Seasonal breakdown charts context & analytics preview block */}
          <div className="mt-8 border-t border-slate-100 pt-6">
            <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider mb-4">Wardrobe Seasonal Distribution</h4>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5">
              {Object.entries(seasonalStats).map(([season, count]) => {
                const colorsMap: any = {
                  Summer: "bg-amber-50/40 text-amber-800 border-amber-200/40",
                  Winter: "bg-blue-50/40 text-blue-800 border-blue-200/40",
                  Spring: "bg-emerald-50/40 text-emerald-800 border-emerald-200/40",
                  Autumn: "bg-orange-50/40 text-orange-850 border-orange-200/40",
                  "All-Season": "bg-slate-50/50 text-slate-700 border-slate-200/40"
                };
                return (
                  <div key={season} className={`p-3.5 rounded-xl border text-center ${colorsMap[season]} shadow-[0_2px_8px_rgba(148,163,184,0.01)] hover:scale-[1.02] transition-transform`}>
                    <p className="text-[9px] font-bold uppercase tracking-wider">{season}</p>
                    <p className="text-base font-extrabold mt-1">{count} items</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Most Worn Row */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100/60 shadow-[0_4px_20px_rgba(148,163,184,0.03)] font-sans">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
            <TrendingUp className="w-4.5 h-4.5 text-slate-900" />
            <span>Frequently Worn Garments</span>
          </h3>
          <button 
            onClick={() => onNavigate("analytics")} 
            className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-0.5 cursor-pointer transition-colors"
          >
            <span>Full statistics</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {sortedByWear.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {sortedByWear.map((item) => (
              <div key={item.id} className="p-3 bg-slate-50/50 border border-slate-100/80 rounded-xl flex items-center space-x-3 hover:border-slate-200 hover:bg-slate-50 transition-all">
                <img 
                  src={item.image_url} 
                  alt="" 
                  className="w-11 h-11 rounded-lg object-cover border border-slate-150 ring-2 ring-slate-100/20"
                  onError={(e) => { (e.target as any).src = "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&q=80&w=200"; }}
                />
                <div className="text-left overflow-hidden">
                  <p className="text-xs font-bold text-slate-800 truncate">{item.name}</p>
                  <p className="text-[10px] text-slate-400 font-semibold">{item.category} • {item.color}</p>
                  <p className="text-[10px] font-bold text-emerald-600 mt-0.5">{item.wear_count} wears logged</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-6 text-slate-400 text-xs font-medium">
            Start logging worn outfits in your calendar & planner to compute usage frequency statistics!
          </div>
        )}
      </div>
    </div>
  );
}
