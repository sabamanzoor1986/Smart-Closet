import React from "react";
import { Sparkles, Shirt, Calendar, BarChart3, CloudSun, ArrowRight } from "lucide-react";

interface LandingProps {
  onEnter: () => void;
}

export default function LandingPage({ onEnter }: LandingProps) {
  return (
    <div className="relative min-h-screen bg-slate-50 flex flex-col justify-between overflow-hidden">
      {/* Background shapes */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-100/40 rounded-full blur-3xl -z-10" />
      <div className="absolute bottom-10 right-1/4 w-96 h-96 bg-teal-100/40 rounded-full blur-3xl -z-10" />

      {/* Header */}
      <header className="w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-md shadow-emerald-600/25">
            <Shirt className="w-6 h-6" />
          </div>
          <span className="font-semibold text-xl tracking-tight text-slate-800">Smart Closet <span className="text-emerald-600 font-bold">AI</span></span>
        </div>
        <button 
          onClick={onEnter} 
          className="px-5 py-2.5 text-sm font-medium text-emerald-700 bg-emerald-50 rounded-lg hover:bg-emerald-100 transition-colors cursor-pointer"
        >
          Open App
        </button>
      </header>

      {/* Hero Body */}
      <main className="flex-1 max-w-4xl mx-auto px-6 flex flex-col items-center justify-center text-center py-12">
        <div className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-full text-xs font-semibold mb-6 animate-pulse">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Generative AI Wardrobe Assistant</span>
        </div>

        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight text-slate-900 mb-6 leading-tight">
          Your Personal AI Stylist & <br />
          <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
            Smart Closet Organizer
          </span>
        </h1>

        <p className="text-lg text-slate-600 max-w-2xl mb-10 leading-relaxed">
          Catalog your clothes automatically, create matching outfits for any weather, plan your week smartly without repetition, and track your wardrobe analytics.
        </p>

        {/* Action Button */}
        <button
          onClick={onEnter}
          className="group relative inline-flex items-center justify-center px-8 py-4 text-base font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-lg shadow-emerald-600/20 active:scale-95 transition-all duration-200 gap-2 cursor-pointer"
        >
          <span>Organize Your Closet</span>
          <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </button>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 w-full max-w-5xl mt-20">
          <div className="p-6 bg-white rounded-2xl shadow-sm border border-slate-100 hover:border-emerald-200 transition-colors text-left flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600 mb-4">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-slate-800 mb-1">AI Classification</h3>
              <p className="text-xs text-slate-500 leading-normal">
                Detects clothing types, colors, seasons, and style tags automatically using image models.
              </p>
            </div>
          </div>

          <div className="p-6 bg-white rounded-2xl shadow-sm border border-slate-100 hover:border-emerald-200 transition-colors text-left flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600 mb-4">
                <Calendar className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-slate-800 mb-1">Weekly Rotation</h3>
              <p className="text-xs text-slate-500 leading-normal">
                Avoids styling identical outfits or repeating keys within 5 days. Smart scheduled rotation.
              </p>
            </div>
          </div>

          <div className="p-6 bg-white rounded-2xl shadow-sm border border-slate-100 hover:border-emerald-200 transition-colors text-left flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600 mb-4">
                <CloudSun className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-slate-800 mb-1">Climate Sensing</h3>
              <p className="text-xs text-slate-500 leading-normal">
                Outfit combinations that adapt to local temperatures and daily weather forecasts.
              </p>
            </div>
          </div>

          <div className="p-6 bg-white rounded-2xl shadow-sm border border-slate-100 hover:border-emerald-200 transition-colors text-left flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600 mb-4">
                <BarChart3 className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-slate-800 mb-1">Wear Frequency</h3>
              <p className="text-xs text-slate-500 leading-normal">
                Detailed charts displaying cost per wear, favorite colors, and seasonal distributions.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-7xl mx-auto px-6 py-6 border-t border-slate-100 text-center">
        <p className="text-xs text-slate-400">
          Smart Closet AI • Built with React & Gemini Generative AI
        </p>
      </footer>
    </div>
  );
}
