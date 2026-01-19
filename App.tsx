
import React, { useState, useEffect, useCallback } from 'react';
import { UserProfile, Meal, Goal, ActivityLevel } from './types';
import { DEFAULT_USER_PROFILE, ACTIVITY_MULTIPLIERS } from './constants';
import Dashboard from './components/Dashboard';
import FoodLogger from './components/FoodLogger';
import MealPlanner from './components/MealPlanner';
import ProfileSettings from './components/ProfileSettings';
import Sidebar from './components/Sidebar';
import { LayoutDashboard, Camera, Utensils, UserCircle, Calculator } from 'lucide-react';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'logger' | 'planner' | 'profile'>('dashboard');
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('nutrilens_profile');
    return saved ? JSON.parse(saved) : DEFAULT_USER_PROFILE;
  });
  const [meals, setMeals] = useState<Meal[]>(() => {
    const saved = localStorage.getItem('nutrilens_meals');
    const today = new Date().setHours(0,0,0,0);
    const parsed = saved ? JSON.parse(saved) : [];
    // Only keep today's meals for the summary
    return parsed.filter((m: Meal) => m.timestamp >= today);
  });

  useEffect(() => {
    localStorage.setItem('nutrilens_profile', JSON.stringify(userProfile));
  }, [userProfile]);

  useEffect(() => {
    localStorage.setItem('nutrilens_meals', JSON.stringify(meals));
  }, [meals]);

  const calculateDailyTarget = useCallback((profile: UserProfile) => {
    // Mifflin-St Jeor Equation
    let bmr = 0;
    if (profile.gender === 'male') {
      bmr = 10 * profile.weight + 6.25 * profile.height - 5 * profile.age + 5;
    } else {
      bmr = 10 * profile.weight + 6.25 * profile.height - 5 * profile.age - 161;
    }

    const tdee = bmr * ACTIVITY_MULTIPLIERS[profile.activityLevel];
    
    let target = tdee;
    if (profile.goal === Goal.WeightLoss) target -= 500;
    if (profile.goal === Goal.MuscleGain) target += 500;
    
    return Math.round(target);
  }, []);

  const handleUpdateProfile = (newProfile: UserProfile) => {
    const dailyTarget = calculateDailyTarget(newProfile);
    setUserProfile({ ...newProfile, dailyCalorieTarget: dailyTarget });
  };

  const handleAddMeal = (meal: Meal) => {
    setMeals(prev => [meal, ...prev]);
    setActiveTab('dashboard');
  };

  const handleDeleteMeal = (id: string) => {
    setMeals(prev => prev.filter(m => m.id !== id));
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard userProfile={userProfile} meals={meals} onDeleteMeal={handleDeleteMeal} />;
      case 'logger':
        return <FoodLogger onAddMeal={handleAddMeal} />;
      case 'planner':
        return <MealPlanner userProfile={userProfile} />;
      case 'profile':
        return <ProfileSettings userProfile={userProfile} onUpdateProfile={handleUpdateProfile} />;
      default:
        return <Dashboard userProfile={userProfile} meals={meals} onDeleteMeal={handleDeleteMeal} />;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
      <main className="flex-1 overflow-y-auto pb-20 md:pb-0">
        <div className="max-w-6xl mx-auto p-4 md:p-8">
          {renderContent()}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex justify-around p-3 md:hidden z-50">
        <button onClick={() => setActiveTab('dashboard')} className={`flex flex-col items-center ${activeTab === 'dashboard' ? 'text-emerald-600' : 'text-slate-400'}`}>
          <LayoutDashboard size={20} />
          <span className="text-[10px] mt-1">Status</span>
        </button>
        <button onClick={() => setActiveTab('logger')} className={`flex flex-col items-center ${activeTab === 'logger' ? 'text-emerald-600' : 'text-slate-400'}`}>
          <Camera size={20} />
          <span className="text-[10px] mt-1">Log</span>
        </button>
        <button onClick={() => setActiveTab('planner')} className={`flex flex-col items-center ${activeTab === 'planner' ? 'text-emerald-600' : 'text-slate-400'}`}>
          <Utensils size={20} />
          <span className="text-[10px] mt-1">Plan</span>
        </button>
        <button onClick={() => setActiveTab('profile')} className={`flex flex-col items-center ${activeTab === 'profile' ? 'text-emerald-600' : 'text-slate-400'}`}>
          <UserCircle size={20} />
          <span className="text-[10px] mt-1">Me</span>
        </button>
      </nav>
    </div>
  );
};

export default App;
