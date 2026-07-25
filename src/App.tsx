import React, { useState, useEffect } from 'react';
import { Player, Match, TacticalFormation, ClubSettings, ClubStats, TrainingSession, StaffMember } from './types';
import { StorageManager } from './lib/storage';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { PlayersView } from './components/PlayersView';
import { StaffView } from './components/StaffView';
import { TrainingView } from './components/TrainingView';
import { TacticsPitchView } from './components/TacticsPitchView';
import { MatchesView } from './components/MatchesView';
import { StatsView } from './components/StatsView';
import { SettingsView } from './components/SettingsView';
import { EnterResultModal } from './components/EnterResultModal';
import { AiTacticsModal } from './components/AiTacticsModal';

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'players' | 'staff' | 'training' | 'tactics' | 'matches' | 'stats' | 'settings'>('dashboard');

  // Application Persistent State
  const [players, setPlayers] = useState<Player[]>([]);
  const [staffList, setStaffList] = useState<StaffMember[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [trainingSessions, setTrainingSessions] = useState<TrainingSession[]>([]);
  const [formations, setFormations] = useState<TacticalFormation[]>([]);
  const [settings, setSettings] = useState<ClubSettings>(StorageManager.getSettings());
  const [stats, setStats] = useState<ClubStats>(StorageManager.getStats());

  // Active Modals
  const [activeEnterResultMatch, setActiveEnterResultMatch] = useState<Match | null>(null);
  const [isAiTacticsOpen, setIsAiTacticsOpen] = useState(false);

  // Initial Load
  useEffect(() => {
    setPlayers(StorageManager.getPlayers());
    setStaffList(StorageManager.getStaff());
    setMatches(StorageManager.getMatches());
    setTrainingSessions(StorageManager.getTrainingSessions());
    setFormations(StorageManager.getFormations());
    setSettings(StorageManager.getSettings());
    setStats(StorageManager.getStats());
  }, []);

  // Player Handlers
  const handleAddPlayer = (newPlayer: Player) => {
    const updated = [newPlayer, ...players];
    setPlayers(updated);
    StorageManager.savePlayers(updated);
  };

  const handleUpdatePlayer = (updatedPlayer: Player) => {
    const updated = players.map((p) => (p.id === updatedPlayer.id ? updatedPlayer : p));
    setPlayers(updated);
    StorageManager.savePlayers(updated);
  };

  const handleDeletePlayer = (id: string) => {
    const updated = players.filter((p) => p.id !== id);
    setPlayers(updated);
    StorageManager.savePlayers(updated);
  };

  // Staff Handlers
  const handleAddStaff = (newStaff: StaffMember) => {
    const updated = [newStaff, ...staffList];
    setStaffList(updated);
    StorageManager.saveStaff(updated);
  };

  const handleUpdateStaff = (updatedStaff: StaffMember) => {
    const updated = staffList.map((s) => (s.id === updatedStaff.id ? updatedStaff : s));
    setStaffList(updated);
    StorageManager.saveStaff(updated);
  };

  const handleDeleteStaff = (id: string) => {
    const updated = staffList.filter((s) => s.id !== id);
    setStaffList(updated);
    StorageManager.saveStaff(updated);
  };

  // Training Sessions Handlers
  const handleAddTrainingSession = (newSession: TrainingSession) => {
    const updated = [newSession, ...trainingSessions];
    setTrainingSessions(updated);
    StorageManager.saveTrainingSessions(updated);
  };

  const handleUpdateTrainingSession = (updatedSession: TrainingSession) => {
    const updated = trainingSessions.map((s) => (s.id === updatedSession.id ? updatedSession : s));
    setTrainingSessions(updated);
    StorageManager.saveTrainingSessions(updated);
  };

  const handleDeleteTrainingSession = (id: string) => {
    const updated = trainingSessions.filter((s) => s.id !== id);
    setTrainingSessions(updated);
    StorageManager.saveTrainingSessions(updated);
  };

  // Formations Handlers
  const handleUpdateFormations = (updatedFormations: TacticalFormation[]) => {
    setFormations(updatedFormations);
    StorageManager.saveFormations(updatedFormations);
  };

  // Matches Handlers
  const handleAddMatch = (newMatch: Match) => {
    const updated = [...matches, newMatch].sort((a, b) => a.gameweek - b.gameweek);
    setMatches(updated);
    StorageManager.saveMatches(updated);
    setStats(StorageManager.getStats());
  };

  const handleUpdateMatch = (updatedMatch: Match) => {
    const updated = matches.map((m) => (m.id === updatedMatch.id ? updatedMatch : m));
    setMatches(updated);
    StorageManager.saveMatches(updated);
    setStats(StorageManager.getStats());
  };

  const handleDeleteMatch = (id: string) => {
    const updated = matches.filter((m) => m.id !== id);
    setMatches(updated);
    StorageManager.saveMatches(updated);
    setStats(StorageManager.getStats());
  };

  const handleSaveMatchResult = (updatedMatch: Match, updatedPlayers: Player[]) => {
    handleUpdateMatch(updatedMatch);
    setPlayers(updatedPlayers);
    StorageManager.savePlayers(updatedPlayers);
  };

  // Settings Handlers
  const handleUpdateSettings = (newSettings: ClubSettings) => {
    setSettings(newSettings);
    StorageManager.saveSettings(newSettings);
  };

  const handleExportData = () => {
    const dataStr = StorageManager.exportDataJson();
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `FC_Manager_Backup_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportData = (jsonStr: string) => {
    const ok = StorageManager.importDataJson(jsonStr);
    if (ok) {
      setPlayers(StorageManager.getPlayers());
      setStaffList(StorageManager.getStaff());
      setMatches(StorageManager.getMatches());
      setFormations(StorageManager.getFormations());
      setSettings(StorageManager.getSettings());
      setStats(StorageManager.getStats());
    }
    return ok;
  };

  const handleResetData = () => {
    StorageManager.resetAll();
    window.location.reload();
  };

  const handleToggleLanguage = () => {
    const newLang = settings.language === 'km' ? 'en' : 'km';
    const updated = { ...settings, language: newLang as 'km' | 'en' };
    handleUpdateSettings(updated);
  };

  const handleToggleTheme = () => {
    const nextTheme = settings.themeMode === 'light' ? 'dark' : 'light';
    const updated = { ...settings, themeMode: nextTheme as 'dark' | 'light' };
    handleUpdateSettings(updated);
  };

  const isLight = settings.themeMode === 'light';

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      isLight ? 'bg-slate-100 text-slate-900' : 'bg-slate-950 text-slate-100'
    } font-sans antialiased selection:bg-blue-600 selection:text-white flex flex-col`}>
      
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        settings={settings}
        onOpenAiTactics={() => setIsAiTacticsOpen(true)}
        onToggleLanguage={handleToggleLanguage}
        onToggleTheme={handleToggleTheme}
      />

      {/* Main Content Area (Padded on left for Desktop Sidebar) */}
      <div className="lg:pl-72 flex-1 flex flex-col justify-between transition-all duration-300">
        <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-6">
          {activeTab === 'dashboard' && (
          <DashboardView
            players={players}
            matches={matches}
            formations={formations}
            settings={settings}
            stats={stats}
            onNavigateTab={setActiveTab}
            onOpenAddPlayer={() => setActiveTab('players')}
            onOpenEnterResult={(match) => setActiveEnterResultMatch(match)}
            onOpenAiTactics={() => setIsAiTacticsOpen(true)}
          />
        )}

        {activeTab === 'players' && (
          <PlayersView
            players={players}
            settings={settings}
            onAddPlayer={handleAddPlayer}
            onUpdatePlayer={handleUpdatePlayer}
            onDeletePlayer={handleDeletePlayer}
          />
        )}

        {activeTab === 'staff' && (
          <StaffView
            staffList={staffList}
            onAddStaff={handleAddStaff}
            onUpdateStaff={handleUpdateStaff}
            onDeleteStaff={handleDeleteStaff}
            settings={settings}
          />
        )}

        {activeTab === 'training' && (
          <TrainingView
            sessions={trainingSessions}
            players={players}
            settings={settings}
            onAddSession={handleAddTrainingSession}
            onUpdateSession={handleUpdateTrainingSession}
            onDeleteSession={handleDeleteTrainingSession}
          />
        )}

        {activeTab === 'tactics' && (
          <TacticsPitchView
            players={players}
            formations={formations}
            settings={settings}
            onUpdateFormations={handleUpdateFormations}
            onOpenAiTactics={() => setIsAiTacticsOpen(true)}
          />
        )}

        {activeTab === 'matches' && (
          <MatchesView
            matches={matches}
            players={players}
            settings={settings}
            onAddMatch={handleAddMatch}
            onUpdateMatch={handleUpdateMatch}
            onDeleteMatch={handleDeleteMatch}
            onOpenEnterResult={(match) => setActiveEnterResultMatch(match)}
          />
        )}

        {activeTab === 'stats' && (
          <StatsView
            players={players}
            matches={matches}
            stats={stats}
            settings={settings}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onExportData={handleExportData}
            onImportData={handleImportData}
            onResetData={handleResetData}
          />
        )}
      </main>

      {/* Enter Match Result Modal */}
      {activeEnterResultMatch && (
        <EnterResultModal
          match={activeEnterResultMatch}
          players={players}
          settings={settings}
          onSaveResult={handleSaveMatchResult}
          onClose={() => setActiveEnterResultMatch(null)}
        />
      )}

      {/* AI Tactics Advisor Modal */}
      {isAiTacticsOpen && (
        <AiTacticsModal
          players={players}
          formations={formations}
          settings={settings}
          onClose={() => setIsAiTacticsOpen(false)}
        />
      )}

        {/* Bottom Activity Bar / Footer */}
        <footer className={`mt-12 py-4 border-t px-4 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] ${
          isLight ? 'bg-white/80 border-slate-200 text-slate-500' : 'bg-slate-900/80 border-slate-800/80 text-slate-400'
        }`}>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-2 font-semibold uppercase tracking-wider">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
              System Online
            </span>
            <span className="font-mono opacity-60">v2.5.0-sidebar</span>
          </div>
          <p className="italic opacity-80">
            {settings.language === 'km' ? 'គ្រប់គ្រងទិន្នន័យចុងក្រោយនៅ៖ ថ្ងៃនេះ' : 'Club data synced • Official FC Management'}
          </p>
        </footer>
      </div>

    </div>
  );
}
