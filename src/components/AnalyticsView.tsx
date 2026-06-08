import React from "react";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend
} from "recharts";
import { 
  LineChart, Line
} from "recharts";
import { 
  TrendingUp, Shirt, Heart, AlertCircle, Sparkles, AlertTriangle
} from "lucide-react";
import { ClothingItem } from "../types";

interface AnalyticsViewProps {
  clothes: ClothingItem[];
}

export default function AnalyticsView({ clothes }: AnalyticsViewProps) {
  // Calculations
  const totalItems = clothes.length;

  if (totalItems === 0) {
    return (
      <div className="bg-white p-12 text-center rounded-2xl border border-slate-100 shadow-sm flex flex-col items-center justify-center min-h-[350px]">
        <AlertTriangle className="w-12 h-12 text-amber-500 mb-4" />
        <h3 className="font-bold text-slate-800 text-lg">No clothes logged in your closet</h3>
        <p className="text-sm text-slate-500 mt-1 max-w-sm">
          Please add clothing garments under the Closet tab or catalog them automatically using Gemini AI before analytics can be compiled!
        </p>
      </div>
    );
  }

  // 1. Most Worn Items list
  const clothesSortedByWorn = [...clothes]
    .filter(c => c.wear_count >= 0)
    .sort((a, b) => b.wear_count - a.wear_count);

  const topWornData = clothesSortedByWorn.slice(0, 6).map((item) => ({
    name: item.name.length > 15 ? item.name.substring(0, 15) + "..." : item.name,
    Wears: item.wear_count,
  }));

  const leastWornList = [...clothes]
    .sort((a, b) => a.wear_count - b.wear_count)
    .slice(0, 4);

  // 2. Seasonal Distribution Pie stats
  const seasonsMap: { [key: string]: number } = {
    Summer: 0,
    Winter: 0,
    Spring: 0,
    Autumn: 0,
    "All-Season": 0
  };
  
  clothes.forEach(item => {
    const s = item.season || "All-Season";
    if (s in seasonsMap) {
      seasonsMap[s]++;
    } else {
      seasonsMap["All-Season"]++;
    }
  });

  const pieColors = ["#10b981", "#ef4444", "#ebb308", "#f97316", "#64748b"];

  const seasonalPieData = Object.entries(seasonsMap)
    .filter(([_, count]) => count > 0)
    .map(([name, value]) => ({ name, value }));

  // 3. Category distribution
  const categoriesMap: { [key: string]: number } = {};
  clothes.forEach((c) => {
    categoriesMap[c.category] = (categoriesMap[c.category] || 0) + 1;
  });

  const categoryBarData = Object.entries(categoriesMap).map(([name, Count]) => ({
    name,
    Count,
  }));

  // 4. Color distribution
  const colorsMap: { [key: string]: number } = {};
  clothes.forEach((c) => {
    colorsMap[c.color] = (colorsMap[c.color] || 0) + 1;
  });

  const popularColorsData = Object.entries(colorsMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const getDominantGarmentTone = () => {
    if (popularColorsData.length === 0) return "Neutral Slate";
    return popularColorsData[0][0];
  };

  return (
    <div className="space-y-8 pb-20 text-left">
      
      {/* Title */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-800">Closet Metrics & Insights</h2>
        <p className="text-sm text-slate-500">Analyze wear frequency, cost per use, and seasonal distributions in real-time.</p>
      </div>

      {/* Stats Summary Bento Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-sans">
        
        {/* Most worn garment description */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100/60 shadow-[0_4px_20px_rgba(148,163,184,0.03)] flex items-center space-x-4">
          <div className="w-12 h-12 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center text-slate-800 shrink-0">
            <TrendingUp className="w-5 h-5 text-slate-900" />
          </div>
          <div>
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Garment MVP</p>
            <h4 className="text-sm font-bold text-slate-800 mt-0.5 truncate max-w-[150px]">
              {clothesSortedByWorn[0]?.name || "None logged"}
            </h4>
            <p className="text-[10px] text-slate-500 mt-0.5 font-medium">{clothesSortedByWorn[0]?.wear_count || 0} usage cycles logged.</p>
          </div>
        </div>

        {/* Favorite dominant garment colors */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100/60 shadow-[0_4px_20px_rgba(148,163,184,0.03)] flex items-center space-x-4">
          <div className="w-12 h-12 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center shrink-0">
            <span className="text-xl">🎨</span>
          </div>
          <div>
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Dominant Closet Tone</p>
            <h4 className="text-sm font-bold text-slate-800 mt-0.5">
              {getDominantGarmentTone()}
            </h4>
            <p className="text-[10px] text-slate-500 mt-0.5 font-medium">Represents most frequent inventory purchase.</p>
          </div>
        </div>

        {/* Sustainable index */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100/60 shadow-[0_4px_20px_rgba(148,163,184,0.03)] flex items-center space-x-4">
          <div className="w-12 h-12 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center shrink-0">
            <span className="text-xl">🌿</span>
          </div>
          <div>
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Utility Score</p>
            <h4 className="text-sm font-bold text-slate-800 mt-0.5">
              High Cost Efficiency
            </h4>
            <p className="text-[10px] text-slate-500 mt-0.5 font-medium">Rotation avoids same-item wear overlap.</p>
          </div>
        </div>

      </div>

      {/* Charts row 1: Most worn items (BarChart) & Season splits (Pie) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 font-sans">
        
        {/* Bar chart - Wear frequency */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100/60 shadow-[0_4px_20px_rgba(148,163,184,0.03)]">
          <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider mb-6">Wear Count by Garment Item</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topWornData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f8fafc" />
                <XAxis dataKey="name" tick={{ fontSize: 9, fill: "#94a3b8", fontWeight: "bold" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 9, fill: "#94a3b8", fontWeight: "bold" }} axisLine={false} tickLine={false} />
                <Tooltip 
                  cursor={{ fill: "#f8fafc" }}
                  contentStyle={{ background: "#ffffff", borderRadius: "12px", border: "1px solid #e2e8f0", boxShadow: "0 2px 8px rgba(0,0,0,0.03)" }}
                />
                <Bar dataKey="Wears" fill="#0f172a" radius={[4, 4, 0, 0]} barSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie chart - Seasonal Share */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100/60 shadow-[0_4px_20px_rgba(148,163,184,0.03)] flex flex-col justify-between">
          <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider mb-4">Wardrobe Seasonal Suitability</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={seasonalPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {seasonalPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={pieColors[index % pieColors.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ background: "#ffffff", borderRadius: "12px", border: "1px solid #e2e8f0", boxShadow: "0 2px 8px rgba(0,0,0,0.03)" }}
                />
                <Legend iconSize={8} iconType="circle" wrapperStyle={{ fontSize: 10, fontWeight: "bold" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <p className="text-[10px] text-slate-400 mt-2 text-center font-bold uppercase tracking-wider">
            Perfect seasonal balance increases rotation options across seasons.
          </p>
        </div>

      </div>

      {/* Row 2: Category share (BarChart) & Color list details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 font-sans">
        
        {/* Left: Category Shares */}
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-100/60 shadow-[0_4px_20px_rgba(148,163,184,0.03)]">
          <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider mb-6">Inventory Share by Category</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryBarData} layout="vertical" margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f8fafc" />
                <XAxis type="number" tick={{ fontSize: 9, fill: "#94a3b8", fontWeight: "bold" }} axisLine={false} tickLine={false} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 9, fill: "#94a3b8", fontWeight: "bold" }} axisLine={false} tickLine={false} width={80} />
                <Tooltip contentStyle={{ background: "#ffffff", borderRadius: "12px", border: "1px solid #e2e8f0", boxShadow: "0 2px 8px rgba(0,0,0,0.03)" }} />
                <Bar dataKey="Count" fill="#334155" radius={[0, 4, 4, 0]} barSize={14} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right: Least worn items (Attention list) */}
        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-100/60 shadow-[0_4px_20px_rgba(148,163,184,0.03)] flex flex-col justify-between text-left">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-2">
                <AlertCircle className="w-4.5 h-4.5 text-slate-900" />
                <span>Attention: Least Worn Wardrobe</span>
              </h3>
            </div>
            
            <p className="text-xs text-slate-500 mb-4 bg-slate-50/60 border border-slate-100 p-3 rounded-xl font-medium">
              These items are seldom used. Try styling them into outfits or configuring them into lookbooks!
            </p>

            <div className="space-y-3">
              {leastWornList.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-3 bg-slate-50/50 hover:bg-slate-50 rounded-xl transition-all border border-slate-100/80">
                  <div className="flex items-center space-x-3">
                    <img 
                      src={item.image_url} 
                      className="w-10 h-10 object-cover rounded-xl border border-slate-150 ring-2 ring-slate-100/20 shrink-0" 
                      onError={(e) => { (e.target as any).src = "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&q=80&w=200"; }}
                      alt=""
                    />
                    <div>
                      <h4 className="font-bold text-slate-800 text-xs truncate w-32 md:w-40">{item.name}</h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{item.category}</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-slate-700 bg-white border border-slate-150 px-2.5 py-1 rounded-lg shrink-0">
                    {item.wear_count} wears
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-100/80 pt-4 mt-6">
            <div className="flex items-start gap-2 px-3.5 py-3 bg-slate-50/85 rounded-xl border border-slate-100">
              <span className="text-sm shrink-0">💡</span>
              <p className="text-[10.5px] text-slate-500 font-medium leading-relaxed">
                Leverage the Smart Outfit Recommendation on your homepage to let Gemini suggest clever pairs for these items automatically!
              </p>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
