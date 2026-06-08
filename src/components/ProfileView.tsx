import React, { useState, useEffect } from "react";
import { 
  User, Shield, Database, Key, CheckCircle, Info, Layers, 
  Settings, Save, RotateCcw, AlertTriangle, CloudOff 
} from "lucide-react";
import { 
  getActiveFirebaseConfig, 
  isValidConfig, 
  clearFirebaseCache, 
  isFirebaseEnabled 
} from "../lib/firebase";

export default function ProfileView() {
  const user = {
    name: "Saba Manzoor",
    email: "sabamanzoor1986@gmail.com",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200",
    role: "User / Stylist Owner",
    location: "New York, USA"
  };

  const initialConfig = getActiveFirebaseConfig();
  const [apiKey, setApiKey] = useState(initialConfig.apiKey || "");
  const [authDomain, setAuthDomain] = useState(initialConfig.authDomain || "");
  const [projectId, setProjectId] = useState(initialConfig.projectId || "");
  const [storageBucket, setStorageBucket] = useState(initialConfig.storageBucket || "");
  const [messagingSenderId, setMessagingSenderId] = useState(initialConfig.messagingSenderId || "");
  const [appId, setAppId] = useState(initialConfig.appId || "");
  const [databaseId, setDatabaseId] = useState(initialConfig.databaseId || "");

  const [successText, setSuccessText] = useState("");
  const [errorText, setErrorText] = useState("");
  const [isFirebaseLive, setIsFirebaseLive] = useState(false);

  useEffect(() => {
    setIsFirebaseLive(isFirebaseEnabled());
  }, []);

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText("");
    setSuccessText("");

    if (!apiKey || !projectId || !appId) {
      setErrorText("API Key, Project ID, and App ID are strictly required to configure live Firestore syncing.");
      return;
    }

    const payload = {
      apiKey: apiKey.trim(),
      authDomain: authDomain.trim(),
      projectId: projectId.trim(),
      storageBucket: storageBucket.trim(),
      messagingSenderId: messagingSenderId.trim(),
      appId: appId.trim(),
      databaseId: databaseId.trim() || undefined
    };

    try {
      localStorage.setItem("user_firebase_credentials", JSON.stringify(payload));
      clearFirebaseCache();
      setIsFirebaseLive(true);
      setSuccessText("Your private Firebase credentials saved successfully! Connecting to Firestore...");
      
      // Hot-refresh after 1.2s to smoothly rebuild DB refs across the view
      setTimeout(() => {
        window.location.reload();
      }, 1200);
    } catch (err: any) {
      setErrorText("Unable to save credentials to local cache repository.");
    }
  };

  const handleResetToLocal = () => {
    try {
      localStorage.removeItem("user_firebase_credentials");
      clearFirebaseCache();
      
      setApiKey("");
      setAuthDomain("");
      setProjectId("");
      setStorageBucket("");
      setMessagingSenderId("");
      setAppId("");
      setDatabaseId("");
      
      setIsFirebaseLive(false);
      setSuccessText("Reset to secure offline sandbox database mode successfully! Reverting references...");
      
      setTimeout(() => {
        window.location.reload();
      }, 1200);
    } catch (err) {
      setErrorText("Failed to clear local credentials.");
    }
  };

  return (
    <div className="space-y-8 pb-20 text-left font-sans">
      
      {/* Title */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-800">My Stylist Profile</h2>
        <p className="text-sm text-slate-500">Manage account preferences, credentials, and configure your own custom Firebase Firestore database.</p>
      </div>

      {/* Account Profile Card */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100/60 shadow-[0_4px_20px_rgba(148,163,184,0.03)] flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex flex-col md:flex-row items-center space-x-0 md:space-x-5 text-center md:text-left gap-4">
          <img 
            src={user.avatar} 
            alt={user.name} 
            className="w-20 h-20 rounded-2xl object-cover border-4 border-slate-100/35 shadow-sm"
          />
          <div>
            <h3 className="text-lg font-bold text-slate-800 leading-snug">{user.name}</h3>
            <p className="text-slate-400 text-xs font-semibold">{user.email}</p>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mt-2.5">
              <span className="text-[9px] uppercase font-bold tracking-wider px-2.5 py-1 bg-slate-100 text-slate-700 rounded-lg border border-slate-200/50">
                {user.role}
              </span>
              <span className="text-[9px] uppercase tracking-wider text-slate-500 flex items-center bg-slate-150 border border-slate-200/50 px-2.5 py-1 rounded-lg font-bold">
                📍 {user.location}
              </span>
            </div>
          </div>
        </div>

        <div className="text-right flex flex-col items-center md:items-end">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Active Connection</p>
          {isFirebaseLive ? (
            <div className="flex items-center space-x-1.5 mt-1.5 bg-emerald-600 text-white font-bold text-[10px] px-3.5 py-1.5 rounded-xl">
              <CheckCircle className="w-3.5 h-3.5" />
              <span className="uppercase tracking-wider">Firestore Sync Connected</span>
            </div>
          ) : (
            <div className="flex items-center space-x-1.5 mt-1.5 bg-slate-800 text-white font-bold text-[10px] px-3.5 py-1.5 rounded-xl">
              <CloudOff className="w-3.5 h-3.5 text-slate-400" />
              <span className="uppercase tracking-wider">Local Offline Sandbox</span>
            </div>
          )}
        </div>
      </div>

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Firebase Config Form Panel */}
        <div className="col-span-1 lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-100/60 shadow-[0_4px_20px_rgba(148,163,184,0.03)] space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center space-x-2">
              <Settings className="w-4.5 h-4.5 text-emerald-600" />
              <h4 className="font-bold text-slate-850 text-sm">Dynamic Firebase Integration</h4>
            </div>
            {isFirebaseLive && (
              <span className="px-2.5 py-0.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-[9px] font-bold rounded-full uppercase tracking-wider">
                Live Linking Active
              </span>
            )}
          </div>

          <p className="text-xs text-slate-400 leading-relaxed font-medium">
            Paste your web-app credentials generated in your Firebase project console. Connecting shifts all wardrobe operations to real-time client-side Firestore synchronization!
          </p>

          <form onSubmit={handleSaveConfig} className="space-y-4 pt-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">API Key *</label>
                <input 
                  type="text" 
                  value={apiKey} 
                  onChange={(e) => setApiKey(e.target.value)} 
                  placeholder="AIzaSyA..."
                  className="w-full px-3.5 py-2 border border-slate-200 focus:border-slate-850 focus:outline-none rounded-xl text-xs font-semibold bg-slate-50/50" 
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">Project ID *</label>
                <input 
                  type="text" 
                  value={projectId} 
                  onChange={(e) => setProjectId(e.target.value)} 
                  placeholder="my-closet-app-42"
                  className="w-full px-3.5 py-2 border border-slate-200 focus:border-slate-850 focus:outline-none rounded-xl text-xs font-semibold bg-slate-50/50" 
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">Auth Domain</label>
                <input 
                  type="text" 
                  value={authDomain} 
                  onChange={(e) => setAuthDomain(e.target.value)} 
                  placeholder="my-closet-app-42.firebaseapp.com"
                  className="w-full px-3.5 py-2 border border-slate-200 focus:border-slate-850 focus:outline-none rounded-xl text-xs font-semibold bg-slate-50/50" 
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">App ID *</label>
                <input 
                  type="text" 
                  value={appId} 
                  onChange={(e) => setAppId(e.target.value)} 
                  placeholder="1:123456789:web:abcdef..."
                  className="w-full px-3.5 py-2 border border-slate-200 focus:border-slate-850 focus:outline-none rounded-xl text-xs font-semibold bg-slate-50/50" 
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">Storage Bucket</label>
                <input 
                  type="text" 
                  value={storageBucket} 
                  onChange={(e) => setStorageBucket(e.target.value)} 
                  placeholder="my-closet-app-42.appspot.com"
                  className="w-full px-3.5 py-2 border border-slate-200 focus:border-slate-850 focus:outline-none rounded-xl text-xs font-semibold bg-slate-50/50" 
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">Messaging Sender ID</label>
                <input 
                  type="text" 
                  value={messagingSenderId} 
                  onChange={(e) => setMessagingSenderId(e.target.value)} 
                  placeholder="4820612457"
                  className="w-full px-3.5 py-2 border border-slate-200 focus:border-slate-850 focus:outline-none rounded-xl text-xs font-semibold bg-slate-50/50" 
                />
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">Database ID (Optional, defaults to "(default)")</label>
                <input 
                  type="text" 
                  value={databaseId} 
                  onChange={(e) => setDatabaseId(e.target.value)} 
                  placeholder="(default)"
                  className="w-full px-3.5 py-2 border border-slate-200 focus:border-slate-850 focus:outline-none rounded-xl text-xs font-semibold bg-slate-50/50" 
                />
              </div>
            </div>

            {errorText && (
              <div className="p-3.5 bg-red-50 border border-red-100 rounded-xl text-red-700 text-xs font-semibold text-left flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{errorText}</span>
              </div>
            )}

            {successText && (
              <div className="p-3.5 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-800 text-xs font-semibold text-left flex items-center space-x-2">
                <CheckCircle className="w-4 h-4 shrink-0" />
                <span>{successText}</span>
              </div>
            )}

            <div className="flex flex-wrap gap-3.5 pt-2 border-t border-slate-50">
              <button
                type="submit"
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer transition-colors flex items-center space-x-2"
              >
                <Save className="w-4 h-4" />
                <span>Save Credentials & Sync</span>
              </button>

              <button
                type="button"
                onClick={handleResetToLocal}
                className="px-5 py-2.5 bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 font-bold text-xs rounded-xl cursor-pointer transition-colors flex items-center space-x-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reset to Offline Mode</span>
              </button>
            </div>
          </form>
        </div>

        {/* Sidebar Info & Metadata */}
        <div className="space-y-6">
          
          <div className="bg-white p-6 rounded-2xl border border-slate-100/60 shadow-[0_4px_20px_rgba(148,163,184,0.03)] space-y-4">
            <div className="flex items-center space-x-2">
              <Layers className="w-4.5 h-4.5 text-slate-800" />
              <h4 className="font-bold text-slate-850 text-sm">Wardrobe Specifications</h4>
            </div>

            <div className="space-y-3.5 pt-1">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-slate-400 uppercase tracking-wider text-[9px]">Sartorial Items</span>
                <span className="font-bold text-slate-700 bg-slate-50 px-2.5 py-1 text-[10px] rounded-lg border border-slate-100">12 Cataloged Pieces</span>
              </div>

              <div className="flex justify-between items-center text-xs border-t border-slate-100/40 pt-2.5">
                <span className="font-bold text-slate-400 uppercase tracking-wider text-[9px]">Conflict Limits</span>
                <span className="font-bold text-slate-700 bg-slate-50 px-2.5 py-1 text-[10px] rounded-lg border border-slate-100">Max rotating loop</span>
              </div>

              <div className="flex justify-between items-center text-xs border-t border-slate-100/40 pt-2.5">
                <span className="font-bold text-slate-400 uppercase tracking-wider text-[9px]">Weather API</span>
                <span className="font-bold text-slate-700 bg-slate-50 px-2.5 py-1 text-[10px] rounded-lg border border-slate-100">Synchronized Global</span>
              </div>

              <div className="flex justify-between items-center text-xs border-t border-slate-100/40 pt-2.5">
                <span className="font-bold text-slate-400 uppercase tracking-wider text-[9px]">Database Engine</span>
                <span className="font-bold text-slate-700 bg-slate-50 px-2.5 py-1 text-[10px] rounded-lg border border-slate-100 font-mono">
                  {isFirebaseLive ? "Google Firestore" : "LocalStorage (Offline)"}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 text-[11px] leading-relaxed text-slate-550 space-y-2">
            <div className="flex items-center space-x-1.5 text-slate-700 font-bold text-xs">
              <Info className="w-4 h-4 text-emerald-600" />
              <span>Perfect for Vercel Deploy</span>
            </div>
            <p>
              By utilizing a modern clientless design, this application can be hosted in deep isolation on serverless sites like Vercel with zero startup latency! All variables are kept isolated in your browser or your custom Firebase Firestore database instance.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}
