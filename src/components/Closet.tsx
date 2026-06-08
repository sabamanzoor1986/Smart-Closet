import React, { useState, useRef } from "react";
import { 
  Plus, Search, SlidersHorizontal, Sparkles, X, Trash2, Edit2, 
  UploadCloud, Tag, CheckCircle, HelpCircle, RefreshCw
} from "lucide-react";
import { ClothingItem, CATEGORIES, SEASONS, OCCASIONS, COLORS } from "../types";
import { classifyClothingItemLocal } from "../lib/dbService";

interface ClosetProps {
  clothes: ClothingItem[];
  onAddItem: (item: Partial<ClothingItem>) => Promise<any>;
  onUpdateItem: (id: string, item: Partial<ClothingItem>) => Promise<any>;
  onDeleteItem: (id: string) => Promise<boolean>;
}

export default function Closet({
  clothes,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
}: ClosetProps) {
  // Navigation & state controls
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");
  const [filterSeason, setFilterSeason] = useState("All");
  const [filterOccasion, setFilterOccasion] = useState("All");
  const [filterColor, setFilterColor] = useState("All");

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ClothingItem | null>(null);

  // Add Item states
  const [newItemName, setNewItemName] = useState("");
  const [newItemCategory, setNewItemCategory] = useState(CATEGORIES[0]);
  const [newItemColor, setNewItemColor] = useState(COLORS[0]);
  const [newItemSeason, setNewItemSeason] = useState(SEASONS[0]);
  const [newItemOccasion, setNewItemOccasion] = useState(OCCASIONS[0]);
  const [newItemBrand, setNewItemBrand] = useState("");
  const [newItemImage, setNewItemImage] = useState("");
  
  // AI assist states
  const [aiClassifying, setAiClassifying] = useState(false);
  const [errorText, setErrorText] = useState("");
  const [aiSuccessMessage, setAiSuccessMessage] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle image upload and base64 parsing
  const handleImageUpload = (file: File) => {
    setErrorText("");
    setAiSuccessMessage("");
    if (!file.type.startsWith("image/")) {
      setErrorText("Kindly upload a valid image file.");
      return;
    }
    // Limit to 4MB
    if (file.size > 4 * 1024 * 1024) {
      setErrorText("Image file limit is 4MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      setNewItemImage(base64);
      // Auto classify immediately if requested, or prompt
      setAiSuccessMessage("Image loaded. You can click 'Auto-Classify' to identify details based on name!");
    };
    reader.onerror = () => {
      setErrorText("Failed to read image file.");
    };
    reader.readAsDataURL(file);
  };

  // Drag and Drop triggers
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleImageUpload(e.dataTransfer.files[0]);
    }
  };

  // Convert image to automatic classifications!
  const handleAIClassification = async () => {
    setAiClassifying(true);
    setErrorText("");
    setAiSuccessMessage("");

    try {
      // Clean analysis based on name or placeholders
      const termToAnalyze = newItemName || "Smart Clothes Item";
      const result = classifyClothingItemLocal(termToAnalyze);
      
      // Auto-assign values
      if (result.name && !newItemName) setNewItemName(result.name);
      
      // Normalize category selection
      const matchedCat = CATEGORIES.find(
        cat => cat.toLowerCase() === result.category?.toLowerCase() || 
               cat.toLowerCase().startsWith(result.category?.toLowerCase()?.substring(0, 3) || "")
      );
      if (matchedCat) setNewItemCategory(matchedCat);

      // Normalize color selection
      const matchedColor = COLORS.find(
        col => col.toLowerCase() === result.color?.toLowerCase() || 
               result.color?.toLowerCase()?.includes(col.toLowerCase())
      );
      if (matchedColor) setNewItemColor(matchedColor);

      // Normalize season selection
      const matchedSeason = SEASONS.find(
        sea => sea.toLowerCase() === result.season?.toLowerCase() || 
               result.season?.toLowerCase()?.includes(sea.toLowerCase())
      );
      if (matchedSeason) setNewItemSeason(matchedSeason);

      // Normalize occasion
      const matchedOcc = OCCASIONS.find(
        occ => occ.toLowerCase() === result.occasion?.toLowerCase() || 
               result.occasion?.toLowerCase()?.includes(occ.toLowerCase())
      );
      if (matchedOcc) setNewItemOccasion(matchedOcc);

      if (result.brand && result.brand !== "Unbranded") setNewItemBrand(result.brand);

      setAiSuccessMessage(`Local engine identified: ${result.category} (${result.color}) matching keyword presets successfully!`);
    } catch (err: any) {
      console.error(err);
      setErrorText(err.message || "Something went wrong during offline analysis. Please configure details manually.");
    } finally {
      setAiClassifying(false);
    }
  };

  // Submit Save
  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName) {
      setErrorText("Name is required.");
      return;
    }

    const payload = {
      name: newItemName,
      category: newItemCategory,
      color: newItemColor,
      season: newItemSeason,
      occasion: newItemOccasion,
      brand: newItemBrand || "Unbranded",
      image_url: newItemImage || "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&q=80&w=200"
    };

    try {
      if (editingItem) {
        await onUpdateItem(editingItem.id, payload);
      } else {
        await onAddItem(payload);
      }
      
      // Reset variables
      resetForm();
    } catch (err: any) {
      setErrorText(err.message || "Failed to save clothing item.");
    }
  };

  const startEdit = (item: ClothingItem) => {
    setEditingItem(item);
    setNewItemName(item.name);
    setNewItemCategory(item.category);
    setNewItemColor(item.color);
    setNewItemSeason(item.season);
    setNewItemOccasion(item.occasion);
    setNewItemBrand(item.brand);
    setNewItemImage(item.image_url);
    setIsAddOpen(true);
  };

  const resetForm = () => {
    setNewItemName("");
    setNewItemCategory(CATEGORIES[0]);
    setNewItemColor(COLORS[0]);
    setNewItemSeason(SEASONS[0]);
    setNewItemOccasion(OCCASIONS[0]);
    setNewItemBrand("");
    setNewItemImage("");
    setEditingItem(null);
    setIsAddOpen(false);
    setErrorText("");
    setAiSuccessMessage("");
  };

  // Filter Logic
  const filteredClothes = clothes.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.color.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === "All" || item.category === filterCategory;
    const matchesSeason = filterSeason === "All" || item.season === filterSeason;
    const matchesOccasion = filterOccasion === "All" || item.occasion === filterOccasion;
    const matchesColor = filterColor === "All" || item.color === filterColor;

    return matchesSearch && matchesCategory && matchesSeason && matchesOccasion && matchesColor;
  });

  return (
    <div className="space-y-6 pb-20">
      
      {/* Page Title & Add Button */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-800">My Closet</h2>
          <p className="text-sm text-slate-500">Add, organize, and inventory all your clothes with smart categorization.</p>
        </div>
        <button
          onClick={() => { resetForm(); setIsAddOpen(true); }}
          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl transition-all flex items-center space-x-1 shadow-md shadow-emerald-600/10 active:scale-95 cursor-pointer"
        >
          <Plus className="w-5 h-5" />
          <span>Add New Item</span>
        </button>
      </div>

      {/* Filter and Search Panel */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100/60 shadow-[0_4px_20px_rgba(148,163,184,0.03)] space-y-4">
        <div className="flex flex-col md:flex-row items-center gap-4">
          <div className="relative w-full md:flex-1">
            <Search className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search closet by garment name, brand, color..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-100 rounded-xl py-3 pl-11 pr-4 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:bg-white transition-all"
            />
          </div>

          <div className="flex items-center space-x-2 shrink-0">
            <SlidersHorizontal className="w-4.5 h-4.5 text-slate-400" />
            <span className="text-xs font-semibold text-slate-500">Quick Filters</span>
          </div>
        </div>

        {/* Multi selections dropdowns */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2 border-t border-slate-50">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Category</label>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="w-full text-xs font-semibold text-slate-600 border border-slate-150/50 bg-slate-50 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/15 cursor-pointer"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Season</label>
            <select
              value={filterSeason}
              onChange={(e) => setFilterSeason(e.target.value)}
              className="w-full text-xs font-semibold text-slate-600 border border-slate-150/50 bg-slate-50 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/15 cursor-pointer"
            >
              <option value="All">All Seasons</option>
              {SEASONS.map(sea => <option key={sea} value={sea}>{sea}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Occasion</label>
            <select
              value={filterOccasion}
              onChange={(e) => setFilterOccasion(e.target.value)}
              className="w-full text-xs font-semibold text-slate-600 border border-slate-150/50 bg-slate-50 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/15 cursor-pointer"
            >
              <option value="All">All Occasions</option>
              {OCCASIONS.map(occ => <option key={occ} value={occ}>{occ}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Color</label>
            <select
              value={filterColor}
              onChange={(e) => setFilterColor(e.target.value)}
              className="w-full text-xs font-semibold text-slate-600 border border-slate-150/50 bg-slate-50 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/15 cursor-pointer"
            >
              <option value="All">All Colors</option>
              {COLORS.map(col => <option key={col} value={col}>{col}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Closet Items Grid */}
      {filteredClothes.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
          {filteredClothes.map((item) => (
            <div 
              key={item.id} 
              className="bg-white rounded-2xl border border-slate-100/60 shadow-[0_4px_18px_rgba(148,163,184,0.02)] overflow-hidden flex flex-col justify-between group hover:border-emerald-500/20 hover:shadow-md transition-all duration-300"
            >
              {/* Product Image Area */}
              <div className="relative aspect-square bg-slate-50 overflow-hidden">
                <img 
                  src={item.image_url} 
                  alt={item.name} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                  onError={(e) => { (e.target as any).src = "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&q=80&w=200"; }}
                />
                
                {/* Wear statistic pill */}
                {item.wear_count > 0 && (
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-1 text-[9px] font-bold tracking-wider bg-slate-900/80 text-white rounded-lg flex items-center gap-1.5 backdrop-blur-md">
                    🔄 {item.wear_count} Wears
                  </span>
                )}

                {/* Edit overlay */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center space-x-2.5 transition-all">
                  <button
                    onClick={() => startEdit(item)}
                    className="p-2 bg-white rounded-xl text-slate-700 hover:text-emerald-600 hover:bg-emerald-50 transition-colors shadow-sm cursor-pointer"
                  >
                    <Edit2 className="w-4.5 h-4.5" />
                  </button>
                  <button
                    onClick={() => onDeleteItem(item.id)}
                    className="p-2 bg-white rounded-xl text-slate-700 hover:text-red-600 hover:bg-red-50 transition-colors shadow-sm cursor-pointer"
                  >
                    <Trash2 className="w-4.5 h-4.5" />
                  </button>
                </div>
              </div>

              {/* Info text */}
              <div className="p-4 text-left border-t border-slate-50">
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{item.category}</p>
                <h4 className="font-bold text-slate-800 text-xs truncate mt-1" title={item.name}>{item.name}</h4>
                
                {/* Visual traits */}
                <div className="flex flex-wrap gap-1 mt-2.5">
                  <span className="text-[8px] font-bold uppercase tracking-wider px-2 py-0.5 bg-slate-50 text-slate-500 rounded-md border border-slate-100">
                    {item.season}
                  </span>
                  <span className="text-[8px] font-bold uppercase tracking-wider px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-md border border-emerald-100/40">
                    {item.occasion}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white p-12 text-center rounded-2xl border border-dashed border-slate-200 flex flex-col items-center justify-center">
          <SlidersHorizontal className="w-10 h-10 text-slate-400/40 mb-3" />
          <h4 className="font-bold text-slate-700 text-sm">No items found matching criteria</h4>
          <p className="text-xs text-slate-400 mt-1 max-w-sm">
            Try adjusting your search query, selecting different filter attributes, or upload new wardrobe contents!
          </p>
        </div>
      )}

      {/* Add / Edit Sliding Modal Dialog */}
      {isAddOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl w-full max-w-xl shadow-2xl flex flex-col overflow-hidden max-h-[92vh] animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-lg">
                {editingItem ? "Edit Wardrobe Item" : "Add Garment Item"}
              </h3>
              <button onClick={resetForm} className="p-1 text-slate-400 hover:text-slate-600 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveItem} className="flex-1 overflow-y-auto p-6 space-y-5 text-left">
              
              {/* Errors notifications */}
              {errorText && (
                <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-red-700 text-xs font-semibold">
                  {errorText}
                </div>
              )}

              {aiSuccessMessage && (
                <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-800 text-xs font-semibold flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  <span>{aiSuccessMessage}</span>
                </div>
              )}

              {/* Upload Drop Zone & AI trigger */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Garment Picture</label>
                
                {newItemImage ? (
                  <div className="relative rounded-xl overflow-hidden border border-slate-200 aspect-video bg-slate-50 flex items-center justify-center">
                    <img src={newItemImage} className="max-h-[180px] object-contain rounded" />
                    
                    <div className="absolute bottom-2 right-2 flex space-x-2">
                      <button
                        type="button"
                        onClick={handleAIClassification}
                        disabled={aiClassifying}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 text-white font-bold text-xs rounded-lg flex items-center space-x-1 border-none shadow cursor-pointer shadow-indigo-500/10"
                      >
                        {aiClassifying ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            <span>Classifying...</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Auto-Classify</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => setNewItemImage("")}
                        className="p-1.5 bg-white hover:bg-slate-100 rounded-lg text-slate-500 border border-slate-200 shadow cursor-pointer"
                      >
                        <X className="w-4.5 h-4.5" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div 
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer transition-all ${
                      dragActive ? "border-emerald-500 bg-emerald-50/20" : "border-slate-200 hover:border-emerald-500 hover:bg-slate-50"
                    }`}
                  >
                    <UploadCloud className="w-10 h-10 text-slate-400 group-hover:text-emerald-500 mb-2" />
                    <p className="text-sm font-semibold text-slate-600">Drag & drop clothing picture, or <span className="text-emerald-600 underline">browse</span></p>
                    <p className="text-[10px] text-slate-400 mt-1">Supports clothing photos up to 4MB</p>
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      onChange={(e) => { if(e.target.files?.[0]) handleImageUpload(e.target.files[0]); }}
                      className="hidden" 
                      accept="image/*"
                    />
                  </div>
                )}
              </div>

              {/* Item Properties Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Item Title Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Slim-Fit Linen Henley"
                    value={newItemName}
                    onChange={(e) => setNewItemName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-sm text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white focus:border-transparent transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Category</label>
                  <select
                    value={newItemCategory}
                    onChange={(e) => setNewItemCategory(e.target.value)}
                    className="w-full text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:outline-none cursor-pointer"
                  >
                    {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Accent Color</label>
                  <select
                    value={newItemColor}
                    onChange={(e) => setNewItemColor(e.target.value)}
                    className="w-full text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:outline-none cursor-pointer"
                  >
                    {COLORS.map(col => <option key={col} value={col}>{col}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Best Season</label>
                  <select
                    value={newItemSeason}
                    onChange={(e) => setNewItemSeason(e.target.value)}
                    className="w-full text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:outline-none cursor-pointer"
                  >
                    {SEASONS.map(sea => <option key={sea} value={sea}>{sea}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Primary Occasion</label>
                  <select
                    value={newItemOccasion}
                    onChange={(e) => setNewItemOccasion(e.target.value)}
                    className="w-full text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:outline-none cursor-pointer"
                  >
                    {OCCASIONS.map(occ => <option key={occ} value={occ}>{occ}</option>)}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Brand / Designer</label>
                  <input
                    type="text"
                    placeholder="e.g. Levi's, H&M, or Unbranded"
                    value={newItemBrand}
                    onChange={(e) => setNewItemBrand(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-sm text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white focus:border-transparent transition-all"
                  />
                </div>
              </div>

              {/* Submit panel */}
              <div className="pt-4 border-t border-slate-100 flex justify-end space-x-3.5">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-250 text-slate-700 font-bold text-sm rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl cursor-pointer"
                >
                  Save Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
