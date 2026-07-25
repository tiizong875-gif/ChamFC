import React from 'react';
import { Shield, Users, LayoutGrid, Calendar, BarChart3, Settings, Sparkles, Globe, Dumbbell } from 'lucide-react';
import { ClubSettings } from '../types';

interface NavbarProps {
  activeTab: 'dashboard' | 'players' | 'tactics' | 'matches' | 'training' | 'stats' | 'settings';
  setActiveTab: (tab: 'dashboard' | 'players' | 'tactics' | 'matches' | 'training' | 'stats' | 'settings') => void;
  settings: ClubSettings;
  onOpenAiTactics: () => void;
  onToggleLanguage: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  settings,
  onOpenAiTactics,
  onToggleLanguage,
}) => {
  const isKm = settings.language === 'km';

  const navItems = [
    {
      id: 'dashboard',
      labelKm: 'ផ្ទាំងដើម',
      labelEn: 'Dashboard',
      icon: LayoutGrid,
    },
    {
      id: 'players',
      labelKm: 'កីឡាករ',
      labelEn: 'Players',
      icon: Users,
    },
    {
      id: 'training',
      labelKm: 'ការហ្វឹកហាត់ & វត្តមាន',
      labelEn: 'Training & Attendance',
      icon: Dumbbell,
    },
    {
      id: 'tactics',
      labelKm: 'ទីកន្លែងកំឡើង',
      labelEn: 'Formation & Pitch',
      icon: Shield,
    },
    {
      id: 'matches',
      labelKm: 'ការប្រកួតប្រចាំសប្តាហ៍',
      labelEn: 'Weekly Matches',
      icon: Calendar,
    },
    {
      id: 'stats',
      labelKm: 'របាយការណ៍ស្ថិតិ',
      labelEn: 'Statistics',
      icon: BarChart3,
    },
    {
      id: 'settings',
      labelKm: 'ការកំណត់',
      labelEn: 'Settings',
      icon: Settings,
    },
  ] as const;

  return (
    <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 text-white shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          
          {/* Club Crest & Title */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <div className="relative group">
              <img
                src={settings.crestUrl}
                alt={settings.clubName}
                className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl object-cover ring-2 ring-emerald-500/50 shadow-md group-hover:scale-105 transition-transform"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
              <div className="absolute inset-0 rounded-xl bg-emerald-500/10 pointer-events-none" />
            </div>
            <div>
              <h1 className="text-base sm:text-xl font-bold tracking-tight text-white leading-tight flex items-center gap-2">
                {isKm ? settings.clubNameKm : settings.clubName}
                <span className="hidden md:inline-block px-2.5 py-0.5 text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full">
                  {settings.season}
                </span>
              </h1>
              <p className="text-xs text-slate-400 font-medium">
                {isKm ? `គ្រូបង្វឹក៖ ${settings.managerNameKm}` : `Manager: ${settings.managerName}`}
              </p>
            </div>
          </div>

          {/* Action Tools: AI Tactics Assistant & Language Toggle */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {settings.showAiTacticsAssistant !== false && (
              <button
                onClick={onOpenAiTactics}
                className="flex items-center space-x-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs sm:text-sm font-bold rounded-full shadow-lg shadow-emerald-500/10 transition-all hover:scale-105 active:scale-95"
                title="AI Coach Assistance"
              >
                <Sparkles className="w-4 h-4 text-slate-950 animate-pulse" />
                <span className="hidden sm:inline">
                  {isKm ? 'AI វិភាគយុទ្ធសាស្ត្រ' : 'AI Tactics Advisor'}
                </span>
                <span className="sm:hidden">{isKm ? 'AI' : 'AI'}</span>
              </button>
            )}

            {/* Language Switcher Button */}
            <button
              onClick={onToggleLanguage}
              className="flex items-center space-x-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs sm:text-sm font-semibold rounded-full border border-slate-700/80 transition-colors"
              title="Switch Language"
            >
              <Globe className="w-4 h-4 text-emerald-400" />
              <span className="font-bold uppercase tracking-wider">{settings.language}</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <nav className="flex space-x-1 sm:space-x-2 overflow-x-auto no-scrollbar py-2.5 border-t border-slate-800/80">
          {navItems
            .filter((item) => {
              if (item.id === 'training' && settings.showTrainingModule === false) return false;
              return true;
            })
            .map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id as any)}
                  className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold shadow-sm'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60 border border-transparent'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                  <span>{isKm ? item.labelKm : item.labelEn}</span>
                </button>
              );
            })}
        </nav>
      </div>
    </header>
  );
};
