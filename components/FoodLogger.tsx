
import React, { useState, useRef } from 'react';
import { Camera, Type as TextIcon, Sparkles, Check, X, ArrowRight, RefreshCcw, Info, AlertCircle } from 'lucide-react';
import { analyzeMealImage, analyzeMealText } from '../services/geminiService';
import { AnalyzeResult, Meal } from '../types';

interface FoodLoggerProps {
  onAddMeal: (meal: Meal) => void;
}

const FoodLogger: React.FC<FoodLoggerProps> = ({ onAddMeal }) => {
  const [mode, setMode] = useState<'selection' | 'uploading' | 'review'>('selection');
  const [textInput, setTextInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<AnalyzeResult | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [error, setError] = useState<{en: string, mm: string} | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (fileInputRef.current) fileInputRef.current.value = '';
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = (reader.result as string).split(',')[1];
      setPreviewImage(reader.result as string);
      processImage(base64);
    };
    reader.readAsDataURL(file);
  };

  const processImage = async (base64: string) => {
    setIsProcessing(true);
    setMode('uploading');
    setError(null);
    setResult(null);
    try {
      const data = await analyzeMealImage(base64);
      if (!data.isFood) {
        setError({ en: data.message, mm: data.myanmarMessage });
        setMode('review');
      } else {
        setResult(data);
        setMode('review');
      }
    } catch (err) {
      setError({ 
        en: "Error analyzing image. Please try again.", 
        mm: "ပုံကို စစ်ဆေးရာတွင် အမှားအယွင်းရှိပါသည်။ ထပ်မံကြိုးစားကြည့်ပါ။" 
      });
      setMode('review');
    } finally {
      setIsProcessing(false);
    }
  };

  const processText = async () => {
    if (!textInput.trim()) return;
    setIsProcessing(true);
    setMode('uploading');
    setError(null);
    setResult(null);
    try {
      const data = await analyzeMealText(textInput);
      setResult(data);
      setMode('review');
    } catch (err) {
      setError({ 
        en: "Failed to analyze description.", 
        mm: "ဖော်ပြချက်ကို စစ်ဆေး၍မရပါ။" 
      });
      setMode('review');
    } finally {
      setIsProcessing(false);
    }
  };

  const confirmLog = () => {
    if (!result || !result.isFood) return;
    const newMeal: Meal = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
      mealName: result.mealName || 'New Meal',
      myanmarMealName: result.myanmarMealName || 'အစားအစာသစ်',
      type: 'Lunch', 
      items: result.items || [],
      totalCalories: result.totalCalories || 0,
      imageUrl: previewImage || undefined
    };
    onAddMeal(newMeal);
    reset();
  };

  const reset = () => {
    setMode('selection');
    setResult(null);
    setPreviewImage(null);
    setTextInput('');
    setError(null);
    setIsProcessing(false);
  };

  if (mode === 'selection') {
    return (
      <div className="max-w-2xl mx-auto py-8">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-slate-800">Track Your Meal</h2>
          <p className="text-slate-500 mt-2">Log your Burmese food or any international cuisine.</p>
          <div className="flex justify-center gap-2 mt-2 text-[10px] font-bold text-emerald-600 uppercase tracking-tighter">
            <span>English</span>
            <span className="text-slate-300">•</span>
            <span>မြန်မာ</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="group relative bg-white border border-slate-200 rounded-3xl p-8 hover:border-emerald-500 hover:shadow-xl hover:shadow-emerald-50 transition-all text-center flex flex-col items-center"
          >
            <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Camera size={32} />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-1">Photo Scan</h3>
            <p className="text-slate-400 text-xs mb-2">ဓါတ်ပုံရိုက်၍ မှတ်တမ်းတင်ပါ</p>
            <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
          </button>

          <div className="bg-white border border-slate-200 rounded-3xl p-8 hover:border-emerald-500 hover:shadow-xl hover:shadow-emerald-50 transition-all flex flex-col">
            <div className="w-16 h-16 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mb-6 self-center">
              <TextIcon size={32} />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-1 text-center">Description</h3>
            <p className="text-slate-400 text-xs text-center mb-4">အစားအစာအမည် ရေးပါ</p>
            <textarea
              placeholder="e.g. Mohinga with boiled egg..."
              className="flex-1 w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all resize-none mb-4 min-h-[80px]"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
            />
            <button 
              disabled={!textInput.trim() || isProcessing}
              onClick={processText}
              className="w-full bg-slate-800 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2"
            >
              Analyze <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'uploading') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <div className="relative">
          <div className="w-32 h-32 rounded-full border-4 border-emerald-100 border-t-emerald-500 animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center text-emerald-500">
            <Sparkles size={40} className="animate-pulse" />
          </div>
        </div>
        <h3 className="text-2xl font-bold text-slate-800 mt-8">Analyzing...</h3>
        <p className="text-slate-500 mt-2">စစ်ဆေးနေပါသည်...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-4 animate-in fade-in duration-300">
      <div className="flex items-center justify-between mb-8">
        <button onClick={reset} className="text-slate-500 hover:text-slate-800 flex items-center gap-2 font-medium">
          <X size={20} /> Cancel
        </button>
        <h2 className="text-2xl font-bold text-slate-800">Review Summary</h2>
        <div className="w-20" />
      </div>

      {error ? (
        <div className="bg-white border border-slate-100 rounded-3xl p-10 text-center space-y-4 shadow-xl">
          <div className="inline-block p-4 rounded-full bg-rose-50 text-rose-500">
            <AlertCircle size={48} />
          </div>
          <div className="max-w-md mx-auto">
            <h3 className="text-xl font-bold text-slate-800">{error.en}</h3>
            <p className="text-slate-500 mt-2 leading-relaxed">{error.mm}</p>
          </div>
          <button onClick={reset} className="px-8 py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-all">
            Try Again / ပြန်လည်စမ်းသပ်ပါ
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            {previewImage ? (
              <div className="rounded-3xl overflow-hidden aspect-square shadow-xl border-8 border-white">
                <img src={previewImage} alt="Preview" className="w-full h-full object-cover" />
              </div>
            ) : (
              <div className="bg-slate-800 rounded-3xl aspect-square flex flex-col items-center justify-center text-white p-8 text-center space-y-4">
                <TextIcon size={64} className="opacity-20" />
                <p className="text-xl font-medium">Description Analyzed</p>
                <p className="text-slate-400 italic text-sm">"{textInput}"</p>
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-xl">
              <div className="mb-6">
                <h3 className="text-2xl font-black text-slate-800">{result?.mealName}</h3>
                <p className="text-lg font-bold text-slate-400">{result?.myanmarMealName}</p>
              </div>
              
              <div className="space-y-5">
                {result?.items?.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-start pb-5 border-b border-slate-50 last:border-0 last:pb-0">
                    <div className="flex-1">
                      <p className="font-bold text-slate-800 leading-tight">{item.name}</p>
                      <p className="text-sm font-semibold text-slate-400">{item.myanmarName}</p>
                      <p className="text-[10px] text-slate-300 font-bold uppercase mt-1">
                        {item.portionSize} • {item.cookingMethod}
                      </p>
                    </div>
                    <div className="text-right ml-4">
                      <p className="font-bold text-emerald-600">{item.calories} kcal</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 pt-8 border-t border-slate-100">
                <span className="text-slate-400 font-bold uppercase text-[10px] tracking-widest block mb-1">Total Energy</span>
                <span className="text-4xl font-black text-slate-800">{result?.totalCalories} <span className="text-lg font-bold text-slate-400">kcal</span></span>
              </div>
            </div>

            <button 
              onClick={confirmLog}
              className="w-full bg-emerald-600 text-white py-5 rounded-2xl font-black text-xl shadow-xl hover:bg-emerald-700 hover:-translate-y-1 transition-all flex flex-col items-center justify-center"
            >
              <div className="flex items-center gap-2">
                <Check size={28} /> <span>Confirm and Log</span>
              </div>
              <span className="text-xs opacity-70 font-bold mt-1 uppercase tracking-tighter">မှတ်တမ်းတင်မည်</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default FoodLogger;
