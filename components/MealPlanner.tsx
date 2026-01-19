
import React, { useState, useEffect } from 'react';
import { UserProfile, MealPlanDay } from '../types';
import { generateMealPlan } from '../services/geminiService';
import { ChefHat, Sparkles, UtensilsCrossed, Apple, Loader2, RefreshCw } from 'lucide-react';

interface MealPlannerProps {
  userProfile: UserProfile;
}

const MealPlanner: React.FC<MealPlannerProps> = ({ userProfile }) => {
  const [plan, setPlan] = useState<MealPlanDay | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchPlan = async () => {
    setLoading(true);
    try {
      const newPlan = await generateMealPlan(userProfile);
      setPlan(newPlan);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!plan) fetchPlan();
  }, []);

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-slate-800">Meal Planner</h2>
          <p className="text-slate-500">AI-tailored Myanmar food suggestions.</p>
        </div>
        <button 
          onClick={fetchPlan}
          disabled={loading}
          className="bg-white border border-slate-200 px-6 py-3 rounded-2xl font-bold text-slate-700 flex items-center justify-center gap-2 hover:bg-slate-50 transition-all disabled:opacity-50"
        >
          {loading ? <Loader2 className="animate-spin" size={20} /> : <RefreshCw size={20} />}
          Regenerate / အသစ်ပြန်လုပ်ပါ
        </button>
      </header>

      {loading ? (
        <div className="bg-white border border-slate-100 rounded-3xl p-20 flex flex-col items-center text-center">
          <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-500 mb-6 animate-pulse">
            <ChefHat size={32} />
          </div>
          <h3 className="text-xl font-bold text-slate-800">Designing your menu...</h3>
          <p className="text-slate-500 mt-2">မီနူး အသစ် ရေးဆွဲနေပါသည်...</p>
        </div>
      ) : plan ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <PlanCard 
            title="Breakfast" 
            content={plan.breakfast} 
            mmContent={plan.myanmarBreakfast}
            calories={plan.calorieTargets.breakfast} 
            icon={<Sparkles size={24} />}
            color="emerald"
          />
          <PlanCard 
            title="Lunch" 
            content={plan.lunch} 
            mmContent={plan.myanmarLunch}
            calories={plan.calorieTargets.lunch} 
            icon={<UtensilsCrossed size={24} />}
            color="blue"
          />
          <PlanCard 
            title="Dinner" 
            content={plan.dinner} 
            mmContent={plan.myanmarDinner}
            calories={plan.calorieTargets.dinner} 
            icon={<ChefHat size={24} />}
            color="indigo"
          />
          <PlanCard 
            title="Snacks" 
            content={plan.snacks} 
            mmContent={plan.myanmarSnacks}
            calories={plan.calorieTargets.snacks} 
            icon={<Apple size={24} />}
            color="amber"
          />
        </div>
      ) : null}
    </div>
  );
};

const PlanCard: React.FC<{ title: string; content: string; mmContent: string; calories: number; icon: React.ReactNode; color: string }> = ({ title, content, mmContent, calories, icon, color }) => {
  const colorMap: any = {
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    blue: 'bg-blue-50 text-blue-600 border-blue-100',
    indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    amber: 'bg-amber-50 text-amber-600 border-amber-100',
  };

  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-shadow group">
      <div className="flex items-center justify-between mb-6">
        <div className={`p-3 rounded-2xl ${colorMap[color]} transition-transform group-hover:scale-110`}>
          {icon}
        </div>
        <div className="text-right">
          <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">{title}</p>
          <p className="text-xl font-black text-slate-800">{calories} kcal</p>
        </div>
      </div>
      <div className="space-y-3">
        <p className="text-slate-700 font-bold leading-tight">{content}</p>
        <p className="text-slate-500 text-sm leading-relaxed border-t border-slate-50 pt-2">{mmContent}</p>
      </div>
    </div>
  );
};

export default MealPlanner;
