import React, { useState } from 'react';
import { 
  Shield, Users, LayoutGrid, Calendar, BarChart3, Settings, 
  Sparkles, Globe, Dumbbell, Sun, Moon, ChevronLeft, ChevronRight, Menu, X, Briefcase 
} from 'lucide-react';
import { ClubSettings } from '../types';

interface SidebarProps {
  activeTab: 'dashboard' | 'players' | 'staff' | 'tactics' | 'matches' | 'training' | 'stats' | 'settings';
  setActiveTab: (tab: 'dashboard' | 'players' | 'staff' | 'tactics' | 'matches' | 'training' | 'stats' | 'settings') => void;
  settings: ClubSettings;
  onOpenAiTactics: () => void;
  onToggleLanguage: () => void;
  onToggleTheme: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  settings,
  onOpenAiTactics,
  onToggleLanguage,
  onToggleTheme,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const isKm = settings.language === 'km';
  const isLight = settings.themeMode === 'light';

  const getCrestUrl = (url: string) => {
    if (!url) return 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=300&q=80';
    if (url.includes('ibb.co/') && !url.includes('i.ibb.co/')) {
      const parts = url.split('ibb.co/');
      if (parts[1]) {
        const code = parts[1].split('/')[0];
        return `https://i.ibb.co/${code}/logo.png`;
      }
    }
    return url;
  };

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
      id: 'staff',
      labelKm: 'ក្រុមការងារ & គ្រូបង្វឹក',
      labelEn: 'Staff & Coaches',
      icon: Briefcase,
    },
    {
      id: 'training',
      labelKm: 'ការហ្វឹកហាត់',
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

  const filteredNavItems = navItems.filter((item) => {
    if (item.id === 'training' && settings.showTrainingModule === false) return false;
    return true;
  });

  return (
    <>
      {/* Mobile Top Navigation Bar (Shown on small screens) */}
      <div className={`lg:hidden sticky top-0 z-40 flex items-center justify-between px-4 py-3 border-b transition-colors ${
        isLight ? 'bg-white border-slate-200 text-slate-900 shadow-sm' : 'bg-slate-900/95 border-slate-800 text-white backdrop-blur-md'
      }`}>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setIsMobileOpen(true)}
            className={`p-2 rounded-xl transition-colors ${
              isLight ? 'bg-slate-100 hover:bg-slate-200 text-slate-700' : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
            }`}
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center space-x-2" onClick={() => setActiveTab('dashboard')}>
            <img
              src={getCrestUrl(settings.crestUrl)}
              alt={settings.clubName}
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-lg object-cover ring-2 ring-emerald-500/50"
              onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
            />
            <span className="font-bold text-sm truncate max-w-[160px]">
              {isKm ? settings.shortName || settings.clubNameKm : settings.clubName}
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {/* Theme Mode Button Mobile */}
          <button
            onClick={onToggleTheme}
            className={`p-2 rounded-xl border text-xs font-bold transition-all ${
              isLight ? 'bg-amber-50 text-amber-600 border-amber-200' : 'bg-slate-800 text-emerald-400 border-slate-700'
            }`}
            title={isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
          >
            {isLight ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* AI Tactics Assistant Button Mobile */}
          {settings.showAiTacticsAssistant !== false && (
            <button
              onClick={onOpenAiTactics}
              className="p-2 bg-emerald-500 text-slate-950 font-bold rounded-xl shadow-md text-xs flex items-center space-x-1"
            >
              <Sparkles className="w-4 h-4 animate-pulse" />
              <span>AI</span>
            </button>
          )}
        </div>
      </div>

      {/* Backdrop Overlay for Mobile Sidebar */}
      {isMobileOpen && (
        <div 
          className="lg:hidden fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm transition-opacity"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Main Desktop Sidebar / Mobile Slide-In Drawer */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 flex flex-col border-r transition-all duration-300 ease-in-out ${
          isLight ? 'bg-white border-slate-200 text-slate-900 shadow-xl' : 'bg-slate-900 border-slate-800/90 text-white shadow-2xl'
        } ${
          isMobileOpen ? 'translate-x-0 w-72' : '-translate-x-full lg:translate-x-0'
        } ${
          isCollapsed ? 'lg:w-20' : 'lg:w-72'
        }`}
      >
        {/* Sidebar Header */}
        <div className={`p-4 border-b flex items-center justify-between ${isLight ? 'border-slate-200' : 'border-slate-800'}`}>
          <div className="flex items-center space-x-3 overflow-hidden" onClick={() => setActiveTab('dashboard')}>
            <div className="relative group flex-shrink-0">
              <img
                src={getCrestUrl(settings.crestUrl)}
                alt={settings.clubName}
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-xl object-cover ring-2 ring-emerald-500/50 shadow-md group-hover:scale-105 transition-transform"
                onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
              />
              <div className="absolute inset-0 rounded-xl bg-emerald-500/10 pointer-events-none" />
            </div>
            
            {(!isCollapsed || isMobileOpen) && (
              <div className="min-w-0 flex-1">
                <h1 className="text-sm font-extrabold truncate leading-tight">
                  {isKm ? settings.clubNameKm : settings.clubName}
                </h1>
                <p className="text-[11px] text-slate-500 font-medium truncate">
                  {isKm ? `គ្រូ៖ ${settings.managerNameKm}` : `Manager: ${settings.managerName}`}
                </p>
              </div>
            )}
          </div>

          {/* Close mobile or collapse desktop button */}
          <div className="flex items-center">
            {/* Mobile Close Button */}
            <button
              onClick={() => setIsMobileOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Desktop Collapse Toggle */}
            <button
              onClick={() => setIsCollapsed(!isCollapsed)}
              className={`hidden lg:flex p-1.5 rounded-xl border transition-colors ${
                isLight ? 'bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200' : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
              }`}
              title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            >
              {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Season & Quick Info Badge */}
        {(!isCollapsed || isMobileOpen) && (
          <div className={`px-4 py-2 text-xs flex items-center justify-between border-b ${
            isLight ? 'bg-slate-50 border-slate-200 text-slate-600' : 'bg-slate-950/50 border-slate-800/80 text-slate-400'
          }`}>
            <span className="font-semibold">{isKm ? 'រដូវកាល' : 'Season'}:</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
              {settings.season}
            </span>
          </div>
        )}

        {/* Navigation Items */}
        <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto no-scrollbar">
          {filteredNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id as any);
                  setIsMobileOpen(false);
                }}
                className={`w-full flex items-center ${
                  isCollapsed && !isMobileOpen ? 'justify-center px-2 py-3' : 'px-3.5 py-3 space-x-3'
                } rounded-2xl text-xs sm:text-sm font-semibold transition-all ${
                  isActive
                    ? isLight
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-sm font-extrabold'
                      : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-sm font-extrabold'
                    : isLight
                    ? 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-transparent'
                    : 'text-slate-400 hover:bg-slate-800/70 hover:text-white border border-transparent'
                }`}
                title={isKm ? item.labelKm : item.labelEn}
              >
                <Icon className={`w-5 h-5 flex-shrink-0 ${
                  isActive 
                    ? 'text-emerald-500' 
                    : isLight ? 'text-slate-500' : 'text-slate-400'
                }`} />
                {(!isCollapsed || isMobileOpen) && (
                  <span className="truncate">{isKm ? item.labelKm : item.labelEn}</span>
                )}
              </button>
            );
          })}
        </nav>

        {/* AI Assistant Banner */}
        {settings.showAiTacticsAssistant !== false && (!isCollapsed || isMobileOpen) && (
          <div className="p-3 mx-3 mb-2 rounded-2xl bg-gradient-to-r from-emerald-500/15 to-teal-500/15 border border-emerald-500/30">
            <div className="flex items-center space-x-2 text-emerald-400 font-bold text-xs mb-1">
              <Sparkles className="w-4 h-4 animate-pulse" />
              <span>{isKm ? 'AI ជំនួយការយុទ្ធសាស្ត្រ' : 'AI Tactics Advisor'}</span>
            </div>
            <p className="text-[11px] text-slate-400 mb-2 leading-relaxed">
              {isKm ? 'វិភាគទម្រង់ និងផ្តល់យោបល់កំឡុងការប្រកួត' : 'Analyze formation and match tactics dynamically'}
            </p>
            <button
              onClick={onOpenAiTactics}
              className="w-full py-2 px-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs rounded-xl shadow-md transition-all text-center"
            >
              {isKm ? 'បើក AI វិភាគ' : 'Open AI Advisor'}
            </button>
          </div>
        )}

        {/* Sidebar Footer Controls: Mode & Language Switcher */}
        <div className={`p-3 border-t space-y-2 ${isLight ? 'border-slate-200 bg-slate-50' : 'border-slate-800 bg-slate-950/60'}`}>
          
          {/* Theme Mold Switcher Button (Dark Mode ↔ Light Mode) */}
          <button
            onClick={onToggleTheme}
            className={`w-full flex items-center ${
              isCollapsed && !isMobileOpen ? 'justify-center p-2.5' : 'justify-between px-3 py-2.5'
            } rounded-xl border text-xs font-bold transition-all ${
              isLight
                ? 'bg-amber-500/10 text-amber-700 border-amber-300 hover:bg-amber-500/20'
                : 'bg-slate-800/90 text-amber-300 border-slate-700 hover:bg-slate-700'
            }`}
            title={isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
          >
            <div className="flex items-center space-x-2">
              {isLight ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-amber-400" />}
              {(!isCollapsed || isMobileOpen) && (
                <span>{isLight ? (isKm ? 'ម៉ូដពន្លឺ (Light)' : 'Light Mode') : (isKm ? 'ម៉ូដងងឹត (Dark)' : 'Dark Mode')}</span>
              )}
            </div>
            {(!isCollapsed || isMobileOpen) && (
              <span className={`text-[10px] px-2 py-0.5 rounded-full uppercase font-extrabold ${
                isLight ? 'bg-amber-200 text-amber-900' : 'bg-slate-900 text-amber-400'
              }`}>
                {isLight ? 'Light' : 'Dark'}
              </span>
            )}
          </button>

          {/* Language Switcher Button */}
          <button
            onClick={onToggleLanguage}
            className={`w-full flex items-center ${
              isCollapsed && !isMobileOpen ? 'justify-center p-2.5' : 'justify-between px-3 py-2.5'
            } rounded-xl border text-xs font-bold transition-all ${
              isLight
                ? 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
            }`}
            title="Switch Language (ភាសា)"
          >
            <div className="flex items-center space-x-2">
              <Globe className="w-4 h-4 text-emerald-500" />
              {(!isCollapsed || isMobileOpen) && (
                <span>{isKm ? 'ភាសាខ្មែរ (KM)' : 'English (EN)'}</span>
              )}
            </div>
            {(!isCollapsed || isMobileOpen) && (
              <span className="text-[10px] uppercase font-bold text-emerald-500">
                {settings.language}
              </span>
            )}
          </button>
        </div>
      </aside>
    </>
  );
};
