
import React from 'react';
import { LayoutDashboard, Camera, Utensils, UserCircle, Sparkles } from 'lucide-react';

interface SidebarProps {
  activeTab: 'dashboard' | 'logger' | 'planner' | 'profile';
  onTabChange: (tab: 'dashboard' | 'logger' | 'planner' | 'profile') => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, onTabChange }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'logger', label: 'Log Meal', icon: Camera },
    { id: 'planner', label: 'Meal Plan', icon: Utensils },
    { id: 'profile', label: 'My Profile', icon: UserCircle },
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 bg-white border-r border-slate-200 p-6">
      <div className="flex items-center gap-3 mb-10 px-2">
        <div className="bg-emerald-600 p-2 rounded-xl text-white">
          <Sparkles size={24} />
        </div>
        <h1 className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
          NutriLens AI
        </h1>
      </div>

      <nav className="flex-1 space-y-2">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id as any)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
              activeTab === item.id
                ? 'bg-emerald-50 text-emerald-700 font-semibold shadow-sm shadow-emerald-100'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
            }`}
          >
            <item.icon size={20} />
            {item.label}
          </button>
        ))}
      </nav>

      <div className="mt-auto bg-slate-50 rounded-2xl p-4 border border-slate-100">
        <p className="text-xs text-slate-500 font-medium mb-1 uppercase tracking-wider">Health Tip</p>
        <p className="text-sm text-slate-700 italic">"Small consistent steps lead to big changes over time."</p>
      </div>
    </aside>
  );
};

export default Sidebar;
