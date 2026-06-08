import React, { useState } from "react";
import { 
  Sparkles, Calendar, CloudSun, Check, CheckCircle, RefreshCw, Plus, 
  HelpCircle, Trash2, Heart, ClipboardCheck, ArrowRight, X
} from "lucide-react";
import { ClothingItem, WeeklyPlan, Outfit, CATEGORIES, OCCASIONS, SEASONS } from "../types";
import { recommendWeeklyPlanLocal } from "../lib/dbService";

interface OutfitPlannerProps {
  clothes: ClothingItem[];
  outfits: Outfit[];
  weeklyPlan: WeeklyPlan | null;
  onSaveWeeklyPlan: (weekStart: string, planData: any) => Promise<any>;
  onSaveOutfit: (outfit: Partial<Outfit>) => Promise<any>;
  onDeleteOutfit: (id: string) => Promise<boolean>;
  weather: any;
  onMarkWorn: (day: string, worn: boolean) => void;
}

export default function OutfitPlanner({
  clothes,
  outfits,
  weeklyPlan,
  onSaveWeeklyPlan,
  onSaveOutfit,
  onDeleteOutfit,
  weather,
  onMarkWorn,
}: OutfitPlannerProps) {
  // Weekly structure (start date defaulting to current week starting June 8, 2026)
  const currentWeekStart = "2026-06-08";
  const daysOfWeek = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  // Planner states
  const [loadingWeeklyAI, setLoadingWeeklyAI] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Editor states (assigning manually to a specific weekday)
  const [activeDayToEdit, setActiveDayToEdit] = useState<string | null>(null);
  const [selectedTopId, setSelectedTopId] = useState("");
  const [selectedBottomId, setSelectedBottomId] = useState("");
  const [selectedShoesId, setSelectedShoesId] = useState("");

  // Outfit Builder states
  const [isBuilderOpen, setIsBuilderOpen] = useState(false);
  const [newOutfitName, setNewOutfitName] = useState("");
  const [builderTop, setBuilderTop] = useState("");
  const [builderBottom, setBuilderBottom] = useState("");
  const [builderShoes, setBuilderShoes] = useState("");
  const [builderOccasion, setBuilderOccasion] = useState(OCCASIONS[0]);
  const [builderSeason, setBuilderSeason] = useState(SEASONS[0]);

  // Utility: Map item id to object
  const getClothingItem = (id?: string) => clothes.find(c => c.id === id);

  // Grouped clothes for manual select
  const topWearItems = clothes.filter(c => ["Shirts", "T-Shirts", "Jackets", "Hoodies"].includes(c.category));
  const bottomWearItems = clothes.filter(c => ["Pants", "Jeans", "Dresses"].includes(c.category));
  const shoeItems = clothes.filter(c => c.category === "Shoes");

  // Weekly Suggestion execution
  const triggerAIWeeklyPlanner = async () => {
    if (clothes.length < 5) {
      setErrorMsg("Your wardrobe needs to contain at least 5 clothing items to construct a week-long rotation.");
      return;
    }
    setLoadingWeeklyAI(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      // Calculate local rotation schedule
      const result = recommendWeeklyPlanLocal(clothes, currentWeekStart, weather?.forecast || []);
      
      // Save results
      await onSaveWeeklyPlan(currentWeekStart, result);
      setSuccessMsg("Styling engine successfully generated 7 days of non-repeating looks to optimize your closet rotation!");
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to generate weekly plan.");
    } finally {
      setLoadingWeeklyAI(false);
    }
  };

  const handleManualAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDayToEdit) return;

    const updatedPlan: any = {};
    updatedPlan[activeDayToEdit] = {
      top_id: selectedTopId || undefined,
      bottom_id: selectedBottomId || undefined,
      shoes_id: selectedShoesId || undefined,
      worn: weeklyPlan?.plan_data?.[activeDayToEdit as keyof typeof weeklyPlan.plan_data]?.worn || false,
    };

    try {
      await onSaveWeeklyPlan(currentWeekStart, updatedPlan);
      setActiveDayToEdit(null);
      setSuccessMsg(`Manual schedule for ${activeDayToEdit} updated successfully.`);
    } catch (err: any) {
      setErrorMsg("Failed to assign outfit.");
    }
  };

  const openAssignModal = (dayName: string) => {
    const existing = weeklyPlan?.plan_data?.[dayName as keyof typeof weeklyPlan.plan_data];
    setSelectedTopId(existing?.top_id || "");
    setSelectedBottomId(existing?.bottom_id || "");
    setSelectedShoesId(existing?.shoes_id || "");
    setActiveDayToEdit(dayName);
    setErrorMsg("");
    setSuccessMsg("");
  };

  // Custom Outfit Creation
  const handleCreateCustomOutfit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOutfitName || !builderTop || !builderBottom || !builderShoes) {
      setErrorMsg("Please select all item types (Top, Bottom, Shoes) to create an outfit combo!");
      return;
    }

    try {
      await onSaveOutfit({
        name: newOutfitName,
        top_id: builderTop,
        bottom_id: builderBottom,
        shoes_id: builderShoes,
        occasion: builderOccasion,
        season: builderSeason,
      });

      setNewOutfitName("");
      setBuilderTop("");
      setBuilderBottom("");
      setBuilderShoes("");
      setIsBuilderOpen(false);
      setSuccessMsg("Successfully created & cataloged custom matched outfit combo!");
    } catch (err: any) {
      setErrorMsg("Failed to catalog combo.");
    }
  };

  // Quick Apply Saved Outfit Combo to active Wednesday/Friday
  const applyOutfitComboToDay = async (outfit: Outfit, dayName: string) => {
    const updatedPlan: any = {};
    updatedPlan[dayName] = {
      top_id: outfit.top_id,
      bottom_id: outfit.bottom_id,
      shoes_id: outfit.shoes_id,
      worn: false,
    };
    try {
      await onSaveWeeklyPlan(currentWeekStart, updatedPlan);
      setSuccessMsg(`Applied outfit combo "${outfit.name}" to ${dayName}!`);
    } catch (err) {
      setErrorMsg("Failed to apply outfit.");
    }
  };

  return (
    <div className="space-y-8 pb-20">
      
      {/* Title & Setup Buttons */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-800 font-sans">Rotational Outfit Planner</h2>
          <p className="text-sm text-slate-500">Plan daily garments, build lookbooks, and let the smart style engine coordinate comfortable options.</p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {/* Create Combo */}
          <button
            onClick={() => { setIsBuilderOpen(true); setErrorMsg(""); setSuccessMsg(""); }}
            className="px-4 py-2 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 font-bold text-xs rounded-xl cursor-pointer transition-all flex items-center space-x-1"
          >
            <Plus className="w-4 h-4" />
            <span>Create Custom Outfit</span>
          </button>

          {/* Smart Rotation */}
          <button
            onClick={triggerAIWeeklyPlanner}
            disabled={loadingWeeklyAI || clothes.length < 5}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-xs rounded-xl transition-all flex items-center space-x-1 shadow-md cursor-pointer"
          >
            {loadingWeeklyAI ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Running Stylist...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Generate Week Rotation</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Messages */}
      {errorMsg && (
        <div className="p-3.5 bg-red-50 border border-red-100 rounded-xl text-red-700 text-xs font-semibold text-left">
          {errorMsg}
        </div>
      )}

      {successMsg && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-800 text-xs font-semibold text-left flex items-center gap-2">
          <CheckCircle className="w-4.5 h-4.5 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Climate Outlook Header widget */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100/60 shadow-[0_4px_20px_rgba(148,163,184,0.03)] text-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 font-sans">
        <div className="text-left">
          <div className="flex items-center space-x-2">
            <span className="text-sm">📍</span>
            <span className="font-bold text-slate-700 text-xs uppercase tracking-wider">{weather?.city || "New York"} Weather Outlook</span>
          </div>
          <h3 className="text-xl font-bold text-slate-900 mt-1.5">7-Day Local Forecast</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-lg leading-relaxed font-medium">
            Stylist recommendations leverage these forecasts directly, matching light jackets for breezy spring spans and linen shorts for summer heatwaves!
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-7 gap-3 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          {(weather?.forecast || []).map((f: any, i: number) => (
            <div key={i} className="bg-slate-50 border border-slate-100/80 py-2.5 px-3 rounded-xl text-center shrink-0 min-w-[75px] hover:border-slate-200 transition-colors">
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">{f.day}</p>
              <h4 className="text-sm font-extrabold text-slate-800 mt-1">{f.temp}°C</h4>
              <p className="text-[9px] text-slate-500 font-bold truncate mt-1" title={f.condition}>{f.condition}</p>
            </div>
          ))}
        </div>
      </div>

      {/* The 7-Day Planned Outfit Board */}
      <div className="space-y-4">
        <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2 text-left">
          <Calendar className="w-5 h-5 text-emerald-600" />
          <span>Weekly Styling Schedule</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
          {daysOfWeek.map((day) => {
            const plan = weeklyPlan?.plan_data?.[day as keyof typeof weeklyPlan.plan_data];
            const topItem = getClothingItem(plan?.top_id);
            const bottomItem = getClothingItem(plan?.bottom_id);
            const shoesItem = getClothingItem(plan?.shoes_id);

            // Fetch matched forecast details
            const matchedForecast = (weather?.forecast || []).find((f: any) => f.day === day.substring(0, 3));

            return (
              <div 
                key={day} 
                className={`bg-white rounded-2xl border relative flex flex-col justify-between overflow-hidden shadow-[0_2px_12px_rgba(148,163,184,0.02)] hover:border-slate-350 transition-all duration-300 ${
                  plan?.worn ? "border-slate-900/60 ring-2 ring-slate-900/5" : "border-slate-100/60"
                }`}
              >
                {/* Board Day Head */}
                <div className="p-3 bg-slate-50/60 border-b border-slate-100/80 text-left flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-slate-800 text-xs leading-tight">{day}</h4>
                    {matchedForecast && (
                      <p className="text-[9px] text-slate-400 font-bold mt-0.5">{matchedForecast.temp}°C • {matchedForecast.condition}</p>
                    )}
                  </div>
                  {plan?.worn && (
                    <span className="text-[8px] font-extrabold text-slate-800 uppercase bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded-md">
                      Worn
                    </span>
                  )}
                </div>

                {/* Day Elements Content */}
                <div className="p-3 flex-1 space-y-2.5">
                  {plan && (plan.top_id || plan.bottom_id || plan.shoes_id) ? (
                    <div className="space-y-2 text-left">
                      
                      {/* Top Item */}
                      {topItem ? (
                        <div className="flex items-center space-x-2 text-xs">
                          <img 
                            src={topItem.image_url} 
                            className="w-8 h-8 rounded-lg object-cover cursor-pointer border border-slate-150 shadow-xsshrink-0" 
                            title={topItem.name} 
                            onError={(e) => { (e.target as any).src = "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&q=80&w=200"; }}
                            alt=""
                          />
                          <p className="font-bold text-slate-700 truncate text-[11px]" title={topItem.name}>{topItem.name}</p>
                        </div>
                      ) : (
                        <p className="text-[9px] text-slate-400 italic">No Top assigned</p>
                      )}

                      {/* Bottom Item */}
                      {bottomItem ? (
                        <div className="flex items-center space-x-2 text-xs">
                          <img 
                            src={bottomItem.image_url} 
                            className="w-8 h-8 rounded-lg object-cover border border-slate-150 shadow-xs shrink-0" 
                            title={bottomItem.name} 
                            onError={(e) => { (e.target as any).src = "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&q=80&w=200"; }}
                            alt=""
                          />
                          <p className="font-bold text-slate-700 truncate text-[11px]" title={bottomItem.name}>{bottomItem.name}</p>
                        </div>
                      ) : (
                        <p className="text-[9px] text-slate-400 italic">No Bottomwear assigned</p>
                      )}

                      {/* Shoes Item */}
                      {shoesItem ? (
                        <div className="flex items-center space-x-2 text-xs">
                          <img 
                            src={shoesItem.image_url} 
                            className="w-8 h-8 rounded-lg object-cover border border-slate-150 shadow-xs shrink-0" 
                            title={shoesItem.name}
                            onError={(e) => { (e.target as any).src = "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&q=80&w=200"; }}
                            alt=""
                          />
                          <p className="font-bold text-slate-700 truncate text-[11px]" title={shoesItem.name}>{shoesItem.name}</p>
                        </div>
                      ) : (
                        <p className="text-[9px] text-slate-400 italic">No Footwear assigned</p>
                      )}

                    </div>
                  ) : (
                    <div className="h-28 flex flex-col items-center justify-center text-center p-2 text-slate-400 text-[10px]">
                      <span>Rest Day</span>
                      <span className="text-slate-300 font-medium mt-1">Unassigned</span>
                    </div>
                  )}
                </div>

                {/* Day Action Bar */}
                <div className="p-2 border-t border-slate-100 flex items-center justify-between gap-1.5 bg-slate-50/40">
                  <button
                    onClick={() => openAssignModal(day)}
                    className="flex-1 py-1 px-1 text-[9px] font-bold bg-white text-slate-700 hover:text-slate-900 hover:bg-slate-100 border border-slate-200/60 rounded-lg cursor-pointer transition-colors"
                  >
                    Set Outfit
                  </button>
                  
                  {plan && (plan.top_id || plan.bottom_id || plan.shoes_id) && (
                    <button
                      onClick={() => onMarkWorn(day, !plan.worn)}
                      className={`px-2 py-1 text-[9px] font-bold rounded-lg border cursor-pointer transition-colors ${
                        plan.worn 
                          ? "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200" 
                          : "bg-slate-900 text-white border-transparent hover:bg-slate-800"
                      }`}
                    >
                      {plan.worn ? "Logged" : "Log"}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Custom Outfits Showcase */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100/60 shadow-[0_4px_20px_rgba(148,163,184,0.03)] space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-800 text-base">My Custom Outfit Combinations</h3>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{outfits.length} Lookbooks Saved</p>
        </div>

        {outfits.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {outfits.map((combo) => {
              const top = getClothingItem(combo.top_id);
              const bottom = getClothingItem(combo.bottom_id);
              const shoes = getClothingItem(combo.shoes_id);

              return (
                <div key={combo.id} className="p-4 bg-slate-50/50 rounded-2xl border border-slate-100/80 flex flex-col justify-between text-left group hover:border-emerald-500/20 hover:bg-slate-50 transition-all duration-300 shadow-[0_2px_8px_rgba(148,163,184,0.01)]">
                  <div>
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <div>
                        <h4 className="font-bold text-slate-800 text-xs leading-snug">{combo.name}</h4>
                        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">{combo.occasion} • {combo.season}</p>
                      </div>
                      <button
                        onClick={() => onDeleteOutfit(combo.id)}
                        className="p-1 text-slate-300 hover:text-red-650 opacity-0 group-hover:opacity-100 rounded-lg transition-all cursor-pointer"
                        title="Delete combination"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5 py-1 bg-white p-2.5 rounded-xl border border-slate-100/50">
                      {/* Top */}
                      <div className="flex flex-col items-center">
                        <img 
                          src={top?.image_url} 
                          className="w-11 h-11 object-cover rounded-lg border border-slate-200/50" 
                          onError={(e) => { (e.target as any).src = "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&q=80&w=200"; }}
                          alt=""
                        />
                        <span className="text-[8px] text-slate-500 truncate w-full text-center mt-1.5 font-bold uppercase tracking-wider">{top?.name || "Missing Item"}</span>
                      </div>

                      {/* Bottom */}
                      <div className="flex flex-col items-center">
                        <img 
                          src={bottom?.image_url} 
                          className="w-11 h-11 object-cover rounded-lg border border-slate-200/50"
                          onError={(e) => { (e.target as any).src = "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&q=80&w=200"; }}
                          alt=""
                        />
                        <span className="text-[8px] text-slate-500 truncate w-full text-center mt-1.5 font-bold uppercase tracking-wider">{bottom?.name || "Missing Item"}</span>
                      </div>

                      {/* Shoes */}
                      <div className="flex flex-col items-center">
                        <img 
                          src={shoes?.image_url} 
                          className="w-11 h-11 object-cover rounded-lg border border-slate-200/50"
                          onError={(e) => { (e.target as any).src = "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&q=80&w=200"; }}
                          alt=""
                        />
                        <span className="text-[8px] text-slate-500 truncate w-full text-center mt-1.5 font-bold uppercase tracking-wider">{shoes?.name || "Missing Item"}</span>
                      </div>
                    </div>
                  </div>

                  {/* Apply Schedule Dropdown */}
                  <div className="border-t border-slate-100/80 pt-3.5 mt-3">
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Quick Apply To Plan:</p>
                    <div className="flex flex-wrap gap-1">
                      {daysOfWeek.map((day) => (
                        <button
                          key={day}
                          onClick={() => applyOutfitComboToDay(combo, day)}
                          className="px-2.5 py-1 text-[9px] font-bold bg-white hover:bg-slate-900 hover:text-white text-slate-700 border border-slate-150 rounded-lg transition-colors cursor-pointer"
                        >
                          {day.substring(0, 3)}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8 text-slate-400 text-xs bg-slate-50 rounded-2xl border border-dashed">
            No Lookbook combos cataloged yet. Turn on the "Create Custom Outfit" drawer above to match individual items!
          </div>
        )}
      </div>

      {/* Modal: Manual Assign Outfits Drawer */}
      {activeDayToEdit && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-100">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-55/60">
              <h3 className="font-bold text-slate-800 text-base flex items-center gap-1.5">
                <Calendar className="w-5 h-5 text-emerald-600" />
                <span>Plan Outfits for {activeDayToEdit}</span>
              </h3>
              <button onClick={() => setActiveDayToEdit(null)} className="p-1 text-slate-400 hover:text-slate-600 rounded">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleManualAssign} className="p-6 space-y-4 text-left">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Topwear Piece</label>
                <select
                  value={selectedTopId}
                  onChange={(e) => setSelectedTopId(e.target.value)}
                  className="w-full text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-2.5 cursor-pointer focus:outline-none"
                >
                  <option value="">-- Choose Shirt / Jacket / Pullover --</option>
                  {topWearItems.map(item => (
                    <option key={item.id} value={item.id}>{item.name} ({item.color})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Bottomwear Pants/Dresses</label>
                <select
                  value={selectedBottomId}
                  onChange={(e) => setSelectedBottomId(e.target.value)}
                  className="w-full text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-2.5 cursor-pointer focus:outline-none"
                >
                  <option value="">-- Choose Denim / Chinos / Skirt --</option>
                  {bottomWearItems.map(item => (
                    <option key={item.id} value={item.id}>{item.name} ({item.color})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Footwear / Shoes</label>
                <select
                  value={selectedShoesId}
                  onChange={(e) => setSelectedShoesId(e.target.value)}
                  className="w-full text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-2.5 cursor-pointer focus:outline-none"
                >
                  <option value="">-- Choose Sneakers / Boots / Formal --</option>
                  {shoeItems.map(item => (
                    <option key={item.id} value={item.id}>{item.name} ({item.color})</option>
                  ))}
                </select>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setActiveDayToEdit(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl cursor-pointer"
                >
                  Confirm Outfit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Custom Outfit lookbook maker */}
      {isBuilderOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-100">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-md">
                Generate Custom Matching Lookbook Combo
              </h3>
              <button onClick={() => setIsBuilderOpen(false)} className="p-1 text-slate-400 hover:text-slate-600 rounded">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCustomOutfit} className="p-6 space-y-4 text-left">
              <div>
                <label className="block text-xs font-bold text-slate-650 mb-1">Combo Title Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sharp Minimalist Oxford Suit"
                  value={newOutfitName}
                  onChange={(e) => setNewOutfitName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-sm text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all animate-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Top Item</label>
                  <select
                    value={builderTop}
                    onChange={(e) => setBuilderTop(e.target.value)}
                    className="w-full text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:outline-none cursor-pointer"
                  >
                    <option value="">-- Select Top --</option>
                    {topWearItems.map(item => (
                      <option key={item.id} value={item.id}>{item.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Bottom Item</label>
                  <select
                    value={builderBottom}
                    onChange={(e) => setBuilderBottom(e.target.value)}
                    className="w-full text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:outline-none cursor-pointer"
                  >
                    <option value="">-- Select Bottom --</option>
                    {bottomWearItems.map(item => (
                      <option key={item.id} value={item.id}>{item.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Shoes wear</label>
                  <select
                    value={builderShoes}
                    onChange={(e) => setBuilderShoes(e.target.value)}
                    className="w-full text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:outline-none cursor-pointer"
                  >
                    <option value="">-- Select Footwear --</option>
                    {shoeItems.map(item => (
                      <option key={item.id} value={item.id}>{item.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Occasion suitability</label>
                  <select
                    value={builderOccasion}
                    onChange={(e) => setBuilderOccasion(e.target.value)}
                    className="w-full text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:outline-none cursor-pointer"
                  >
                    {OCCASIONS.map(occ => (
                      <option key={occ} value={occ}>{occ}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsBuilderOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl cursor-pointer"
                >
                  Save Combination
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
