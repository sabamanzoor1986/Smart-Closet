import React, { useState } from "react";
import { 
  Calendar as CalendarIcon, ChevronLeft, ChevronRight, CheckCircle2, 
  Trash2, X, Plus, Sparkles, PlusCircle, Bookmark
} from "lucide-react";
import { ClothingItem, WeeklyPlan, CATEGORIES } from "../types";

interface CalendarViewProps {
  clothes: ClothingItem[];
  weeklyPlan: WeeklyPlan | null;
  onSaveWeeklyPlan: (weekStart: string, planData: any) => Promise<any>;
}

export default function CalendarView({
  clothes,
  weeklyPlan,
  onSaveWeeklyPlan,
}: CalendarViewProps) {
  // June 2026 dates (represented in standard calendar grid)
  // June 1, 2026 was a Monday. June has 30 days.
  // Perfect! June starts on Monday, so a grid layout from June 1 to June 30 aligns perfectly with Monday-headed grids!
  const monthName = "June 2026";
  const daysInMonth = 30;

  // Selected date modal state
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  // Quick allocation selectors inside date modal
  const [assignTopId, setAssignTopId] = useState("");
  const [assignBottomId, setAssignBottomId] = useState("");
  const [assignShoesId, setAssignShoesId] = useState("");

  const getDayOfWeekName = (dayNumber: number) => {
    const days = [
      "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"
    ];
    // Since June 1st is Monday, Sunday will be dayNumber matching multiples or index % 7
    return days[(dayNumber - 1) % 7];
  };

  const getClothingItem = (id?: string) => clothes.find(c => c.id === id);

  const handleSaveDayGarments = async (dayNumber: number) => {
    const dayOfWeek = getDayOfWeekName(dayNumber);
    
    const updatedPlan: any = {};
    updatedPlan[dayOfWeek] = {
      top_id: assignTopId || undefined,
      bottom_id: assignBottomId || undefined,
      shoes_id: assignShoesId || undefined,
      worn: weeklyPlan?.plan_data?.[dayOfWeek as keyof typeof weeklyPlan.plan_data]?.worn || false,
    };

    try {
      // Save weekly plan automatically
      await onSaveWeeklyPlan("2026-06-08", updatedPlan);
      setSelectedDay(null);
    } catch (err) {
      console.error("Failed to commit calendar outfits:", err);
    }
  };

  const openDayDetails = (dayNumber: number) => {
    const dayOfWeek = getDayOfWeekName(dayNumber);
    const existing = weeklyPlan?.plan_data?.[dayOfWeek as keyof typeof weeklyPlan.plan_data];

    setAssignTopId(existing?.top_id || "");
    setAssignBottomId(existing?.bottom_id || "");
    setAssignShoesId(existing?.shoes_id || "");
    setSelectedDay(dayNumber);
  };

  // Filter clothes
  const tops = clothes.filter(c => ["Shirts", "T-Shirts", "Jackets", "Hoodies"].includes(c.category));
  const bottoms = clothes.filter(c => ["Pants", "Jeans", "Dresses"].includes(c.category));
  const shoesItems = clothes.filter(c => c.category === "Shoes");

  return (
    <div className="space-y-6 pb-20">
      
      {/* Head section */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-800">Wardrobe Calendar</h2>
          <p className="text-sm text-slate-500">Track previously worn items and upcoming planned outfits dynamically.</p>
        </div>

        {/* Current Month display indicator */}
        <div className="flex items-center space-x-2.5 bg-white px-4 py-2 border border-slate-100/60 rounded-xl shadow-[0_2px_8px_rgba(148,163,184,0.02)]">
          <CalendarIcon className="w-4.5 h-4.5 text-slate-900" />
          <span className="text-xs font-bold text-slate-800">{monthName}</span>
        </div>
      </div>

      {/* Grid Calendaring Layout */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100/60 shadow-[0_4px_20px_rgba(148,163,184,0.03)] font-sans">
        
        {/* Days Header */}
        <div className="grid grid-cols-7 gap-2.5 text-center mb-5">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((header) => (
            <span key={header} className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              {header}
            </span>
          ))}
        </div>

        {/* Dynamic Dates Blocks */}
        <div className="grid grid-cols-7 gap-3.5 min-h-[480px]">
          {Array.from({ length: daysInMonth }).map((_, idx) => {
            const dayNumber = idx + 1;
            const dayOfWeek = getDayOfWeekName(dayNumber);

            // Fetch any planned items for this weekday
            // June 2026 starts June 1. June 8 is week plan start. We can map repeating weeks or bind to standard days
            const dayPlan = weeklyPlan?.plan_data?.[dayOfWeek as keyof typeof weeklyPlan.plan_data];
            const topItem = getClothingItem(dayPlan?.top_id);
            const bottomItem = getClothingItem(dayPlan?.bottom_id);

            return (
              <div
                key={dayNumber}
                onClick={() => openDayDetails(dayNumber)}
                className={`p-3 min-h-[96px] border rounded-2xl text-left hover:border-slate-350 transition-all duration-300 flex flex-col justify-between cursor-pointer shadow-[0_2px_8px_rgba(148,163,184,0.01)] hover:-translate-y-[1px] ${
                  dayPlan ? "bg-slate-50/70 border-slate-900/15" : "bg-slate-50/20 border-slate-100/70"
                }`}
              >
                {/* Date header */}
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-bold ${dayPlan ? "text-slate-850 font-extrabold" : "text-slate-450"}`}>
                    {dayNumber}
                  </span>
                  
                  {dayPlan?.worn && (
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-900" title="Worn" />
                  )}
                </div>

                {/* Planned Outfit Details Preview */}
                {dayPlan && (dayPlan.top_id || dayPlan.bottom_id) ? (
                  <div className="mt-1.5 pb-1 space-y-0.5">
                    <p className="text-[9px] font-bold text-slate-800 truncate leading-tight">
                      {topItem?.name || "Planned Top"}
                    </p>
                    <p className="text-[8px] text-slate-400 font-bold truncate">
                      {bottomItem?.name || "Planned Bottom"}
                    </p>
                  </div>
                ) : (
                  <div className="text-[9px] text-slate-400 italic">
                    Unplanned
                  </div>
                )}
                
                {/* Visual mini-pill */}
                {dayPlan && (
                  <span className={`text-[8px] font-extrabold uppercase mt-1 tracking-wider ${dayPlan.worn ? "text-slate-450" : "text-slate-900"}`}>
                    {dayPlan.worn ? "Logged" : "Planned"}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Date Assignment Drawer / Modal Popup */}
      {selectedDay !== null && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-100 text-left">
            
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div>
                <h3 className="font-extrabold text-slate-800 text-base">
                  Daily Outfit: June {selectedDay}, 2026
                </h3>
                <p className="text-xs text-slate-500">Scheduled on: {getDayOfWeekName(selectedDay)}</p>
              </div>
              
              <button onClick={() => setSelectedDay(null)} className="p-1 text-slate-400 hover:text-slate-600 rounded">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Custom selectors inside modal */}
            <div className="p-6 space-y-5">
              
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Top wear</label>
                <select
                  value={assignTopId}
                  onChange={(e) => setAssignTopId(e.target.value)}
                  className="w-full text-xs font-semibold text-slate-700 bg-slate-50 border rounded-xl p-2.5 outline-none cursor-pointer"
                >
                  <option value="">-- Unassigned --</option>
                  {tops.map(item => (
                    <option key={item.id} value={item.id}>{item.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Bottomwear Trousers</label>
                <select
                  value={assignBottomId}
                  onChange={(e) => setAssignBottomId(e.target.value)}
                  className="w-full text-xs font-semibold text-slate-700 bg-slate-50 border rounded-xl p-2.5 outline-none cursor-pointer"
                >
                  <option value="">-- Unassigned --</option>
                  {bottoms.map(item => (
                    <option key={item.id} value={item.id}>{item.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Footwear</label>
                <select
                  value={assignShoesId}
                  onChange={(e) => setAssignShoesId(e.target.value)}
                  className="w-full text-xs font-semibold text-slate-700 bg-slate-50 border rounded-xl p-2.5 outline-none cursor-pointer"
                >
                  <option value="">-- Unassigned --</option>
                  {shoesItems.map(item => (
                    <option key={item.id} value={item.id}>{item.name}</option>
                  ))}
                </select>
              </div>

              {/* Tips */}
              <div className="bg-emerald-50 text-emerald-800 p-3.5 rounded-xl text-xs space-y-1 leading-normal border border-emerald-100">
                <p className="font-bold flex items-center gap-1">
                  <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Rotation Calendar Guide</span>
                </p>
                <p className="text-emerald-700">
                  Assigning items here overrides the active week starting plan automatically. You can view all accumulated wear statistics on your analytics dashboard index!
                </p>
              </div>

              {/* Submit footer */}
              <div className="pt-4 border-t border-slate-100 flex justify-end space-x-2">
                <button
                  onClick={() => setSelectedDay(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl cursor-pointer"
                >
                  Close
                </button>
                <button
                  onClick={() => handleSaveDayGarments(selectedDay)}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl cursor-pointer"
                >
                  Save Day Outfits
                </button>
              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
