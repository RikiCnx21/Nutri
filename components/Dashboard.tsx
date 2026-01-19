
import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { UserProfile, Meal } from '../types';
import { EXERCISE_METS } from '../constants';
import { Trash2, Activity, Utensils, Flag, TrendingDown, TrendingUp } from 'lucide-react';

interface DashboardProps {
  userProfile: UserProfile;
  meals: Meal[];
  onDeleteMeal: (id: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ userProfile, meals, onDeleteMeal }) => {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const totalConsumed = meals.reduce((sum, meal) => sum + meal.totalCalories, 0);
  const remaining = Math.max(0, userProfile.dailyCalorieTarget - totalConsumed);
  const progressPercent = Math.min(100, (totalConsumed / userProfile.dailyCalorieTarget) * 100);

  const weightDiff = Math.abs(userProfile.weight - userProfile.goalWeight).toFixed(1);
  const isLosing = userProfile.weight > userProfile.goalWeight;

  const macros = meals.reduce((acc, meal) => {
    meal.items.forEach(item => {
      acc.protein += (item.macros?.protein || 0);
      acc.carbs += (item.macros?.carbs || 0);
      acc.fat += (item.macros?.fat || 0);
    });
    return acc;
  }, { protein: 0, carbs: 0, fat: 0 });

  const chartData = [
    { name: 'Consumed', value: totalConsumed || 0.1 },
    { name: 'Remaining', value: Math.max(0.1, remaining) },
  ];

  const calculateExerciseMinutes = (calories: number, met: number) => {
    if (!userProfile.weight || userProfile.weight <= 0) return 0;
    const timeHrs = calories / (met * userProfile.weight);
    return Math.round(timeHrs * 60);
  };

  const exerciseComparison = [
    { name: 'Walking', icon: '🚶', time: calculateExerciseMinutes(totalConsumed, EXERCISE_METS.walking) },
    { name: 'Running', icon: '🏃', time: calculateExerciseMinutes(totalConsumed, EXERCISE_METS.running) },
    { name: 'Cycling', icon: '🚴', time: calculateExerciseMinutes(totalConsumed, EXERCISE_METS.cycling) },
    { name: 'HIIT', icon: '🔥', time: calculateExerciseMinutes(totalConsumed, EXERCISE_METS.hiit) },
  ];

  return (
    <div className="space-y-8">
      <header className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Hello, {userProfile.name}!</h2>
          <p className="text-slate-500">Track your progress and stay on target.</p>
        </div>
        <div className="hidden md:flex gap-4">
          <div className="bg-white px-4 py-2 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
             <div className="bg-blue-50 p-2 rounded-xl text-blue-600">
               <Activity size={18} />
             </div>
             <div>
               <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter leading-none">Activity</p>
               <p className="text-sm font-bold text-slate-700">{userProfile.activityLevel.split(' ')[0]}</p>
             </div>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calorie Progress Card */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-8 shadow-sm border border-slate-100 flex flex-col md:flex-row items-center gap-8">
          {/* Stabilized container for Recharts */}
          <div className="relative w-48 h-48 shrink-0 flex items-center justify-center bg-slate-50/50 rounded-full overflow-hidden" style={{ minWidth: '192px', minHeight: '192px' }}>
            {isMounted && (
              <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={85}
                    paddingAngle={5}
                    dataKey="value"
                    startAngle={90}
                    endAngle={-270}
                    isAnimationActive={true}
                    stroke="none"
                  >
                    <Cell fill="#10b981" />
                    <Cell fill="#f1f5f9" />
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            )}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
              <span className="text-3xl font-black text-slate-800 leading-none">{totalConsumed}</span>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">KCAL</span>
            </div>
          </div>

          <div className="flex-1 space-y-6 w-full">
            <div className="flex justify-between items-end">
              <div>
                <p className="text-slate-400 text-sm font-medium">Daily Target</p>
                <p className="text-2xl font-bold text-slate-800">{userProfile.dailyCalorieTarget} kcal</p>
              </div>
              <div className="text-right">
                <p className="text-slate-400 text-sm font-medium">Remaining</p>
                <p className={`text-2xl font-bold ${remaining < 200 ? 'text-amber-500' : 'text-emerald-500'}`}>{remaining} kcal</p>
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <span>Energy Intake</span>
                <span>{Math.round(progressPercent)}%</span>
              </div>
              <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-700 ease-out ${progressPercent > 100 ? 'bg-rose-500' : 'bg-emerald-500'}`} 
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="bg-emerald-50/50 rounded-2xl p-3 text-center border border-emerald-100/50">
                <p className="text-[10px] text-emerald-600 font-bold uppercase">Protein</p>
                <p className="text-lg font-bold text-emerald-700">{Math.round(macros.protein)}g</p>
              </div>
              <div className="bg-blue-50/50 rounded-2xl p-3 text-center border border-blue-100/50">
                <p className="text-[10px] text-blue-600 font-bold uppercase">Carbs</p>
                <p className="text-lg font-bold text-blue-700">{Math.round(macros.carbs)}g</p>
              </div>
              <div className="bg-amber-50/50 rounded-2xl p-3 text-center border border-amber-100/50">
                <p className="text-[10px] text-amber-600 font-bold uppercase">Fats</p>
                <p className="text-lg font-bold text-amber-700">{Math.round(macros.fat)}g</p>
              </div>
            </div>
          </div>
        </div>

        {/* Weight Goal Progress Card */}
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-6">
              <div className="bg-indigo-50 p-2 rounded-xl text-indigo-600">
                <Flag size={20} />
              </div>
              <h3 className="font-bold text-slate-800">Weight Goal Progress</h3>
            </div>
            
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Current / လက်ရှိ</p>
                <p className="text-xl font-bold text-slate-800">{userProfile.weight} <span className="text-sm text-slate-400">kg</span></p>
              </div>
              <div className="text-right">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Target / ရည်မှန်းချက်</p>
                <p className="text-xl font-bold text-indigo-600">{userProfile.goalWeight} <span className="text-sm text-indigo-300">kg</span></p>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                {isLosing ? (
                  <TrendingDown className="text-emerald-500" size={24} />
                ) : (
                  <TrendingUp className="text-blue-500" size={24} />
                )}
                <div>
                  <p className="text-sm font-bold text-slate-800">{weightDiff} kg to go!</p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">{weightDiff} ကီလို လိုအပ်ပါသည်</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4">
             <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-2">Transformation Goal</p>
             <div className="text-xs bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-lg font-bold inline-block border border-indigo-100">
                {userProfile.goal}
             </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
          <div className="flex items-center gap-2 mb-6">
            <Activity className="text-emerald-500" size={20} />
            <h3 className="font-bold text-slate-800">Activity Equivalence</h3>
          </div>
          <div className="space-y-4">
            {exerciseComparison.map((ex) => (
              <div key={ex.name} className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 hover:bg-slate-100 transition-colors border border-transparent hover:border-slate-200">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{ex.icon}</span>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{ex.name}</p>
                    <p className="text-[10px] text-slate-400 font-medium uppercase">Estimated Time</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-lg font-bold text-emerald-600">{ex.time}</span>
                  <span className="text-xs text-slate-400 font-medium ml-1">min</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-slate-800">Today's Log</h3>
            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100 uppercase">
              {meals.length} {meals.length === 1 ? 'Meal' : 'Meals'}
            </span>
          </div>
          
          {meals.length === 0 ? (
            <div className="bg-white border-2 border-dashed border-slate-200 rounded-3xl p-12 text-center">
              <div className="inline-block p-4 rounded-full bg-slate-50 text-slate-300 mb-4">
                <Utensils size={40} />
              </div>
              <h4 className="text-lg font-semibold text-slate-400">No meals logged today</h4>
              <p className="text-slate-400 text-sm mt-1 italic">ဓါတ်ပုံရိုက်၍ ယနေ့အတွက် စတင်မှတ်တမ်းတင်ပါ</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {meals.map((meal) => (
                <div key={meal.id} className="group bg-white rounded-3xl p-4 shadow-sm border border-slate-100 flex gap-4 hover:border-emerald-200 hover:shadow-lg hover:shadow-emerald-50/50 transition-all">
                  {meal.imageUrl ? (
                    <img src={meal.imageUrl} alt={meal.mealName} className="w-24 h-24 rounded-2xl object-cover shrink-0 border border-slate-100" />
                  ) : (
                    <div className="w-24 h-24 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-300 shrink-0 border border-slate-100">
                      <Utensils size={32} />
                    </div>
                  )}
                  <div className="flex-1 min-w-0 py-1">
                    <div className="flex justify-between items-start mb-1">
                      <h4 className="font-bold text-slate-800 truncate pr-2">{meal.mealName}</h4>
                      <span className="text-emerald-600 font-bold whitespace-nowrap">{meal.totalCalories}</span>
                    </div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-2">
                      {new Date(meal.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {meal.items.slice(0, 2).map((item, idx) => (
                        <span key={idx} className="text-[9px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-bold uppercase">
                          {item.name}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button 
                    onClick={() => onDeleteMeal(meal.id)}
                    className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all self-start opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
