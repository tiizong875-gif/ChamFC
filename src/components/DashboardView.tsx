import React from 'react';
import { Player, Match, TacticalFormation, ClubSettings, ClubStats } from '../types';
import { Users, Trophy, Flame, Calendar, ArrowUpRight, ShieldCheck, Plus, Sparkles, AlertCircle, HeartPulse, Medal } from 'lucide-react';

interface DashboardViewProps {
  players: Player[];
  matches: Match[];
  formations: TacticalFormation[];
  settings: ClubSettings;
  stats: ClubStats;
  onNavigateTab: (tab: 'players' | 'tactics' | 'matches' | 'stats' | 'settings') => void;
  onOpenAddPlayer: () => void;
  onOpenEnterResult: (match: Match) => void;
  onOpenAiTactics: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  players,
  matches,
  formations,
  settings,
  stats,
  onNavigateTab,
  onOpenAddPlayer,
  onOpenEnterResult,
  onOpenAiTactics,
}) => {
  const isKm = settings.language === 'km';

  // Calculate metrics
  const totalPlayers = players.length;
  const readyPlayers = players.filter((p) => p.status === 'Ready').length;
  const injuredPlayers = players.filter((p) => p.status === 'Injured');
  
  // Find top scorer
  const sortedScorers = [...players].sort((a, b) => b.goals - a.goals);
  const topScorer = sortedScorers[0];

  // Find next upcoming match
  const upcomingMatch = matches.find((m) => m.status === 'Scheduled');

  // Completed matches sorted
  const completedMatches = matches
    .filter((m) => m.status === 'Completed')
    .slice(-4)
    .reverse();

  // Active formation
  const activeFormation = formations[0];

  return (
    <div className="space-y-6 pb-12">
      
      {/* Top Banner & Quick Actions */}
      <div className="relative overflow-hidden rounded-3xl bg-slate-900 p-6 sm:p-8 text-white border border-slate-800 shadow-2xl">
        <div className="absolute right-0 top-0 -mr-16 -mt-16 w-80 h-80 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
        <div className="absolute left-1/3 bottom-0 w-60 h-60 rounded-full bg-teal-500/10 blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-bold border border-emerald-500/20">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{isKm ? 'ប្រព័ន្ធគ្រប់គ្រងក្លឹបបាល់ទាត់ផ្លូវការ' : 'Official FC Management Panel'}</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
              {isKm ? `ស្វាគមន៍មកកាន់ ${settings.clubNameKm}` : `Welcome to ${settings.clubName}`}
            </h2>
            <p className="text-sm sm:text-base text-slate-400">
              {isKm
                ? `រាយការណ៍ និងគ្រប់គ្រងកីឡាករ ${totalPlayers} នាក់ យុទ្ធសាស្ត្រការប្រកួត និងស្ថិតិសប្តាហ៍ទី ${upcomingMatch ? upcomingMatch.gameweek : 'រដូវកាល'}`
                : `Manage ${totalPlayers} squad members, match formations, and track weekly performance stats.`}
            </p>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap gap-3">
            <button
              onClick={onOpenAddPlayer}
              className="inline-flex items-center space-x-2 px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm rounded-full shadow-lg shadow-emerald-500/10 transition-all hover:scale-105 active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>{isKm ? 'បញ្ចូលកីឡាករថ្មី' : 'Add New Player'}</span>
            </button>
            <button
              onClick={onOpenAiTactics}
              className="inline-flex items-center space-x-2 px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm rounded-full transition-all hover:scale-105 active:scale-95 border border-slate-700"
            >
              <Sparkles className="w-4 h-4 text-emerald-400 animate-pulse" />
              <span>{isKm ? 'AI វិភាគយុទ្ធសាស្ត្រ' : 'AI Tactics Assistant'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        
        {/* Total Players Card */}
        <div
          onClick={() => onNavigateTab('players')}
          className="cursor-pointer bg-slate-900/90 hover:bg-slate-800/80 transition-all p-6 rounded-3xl border border-slate-800 shadow-xl group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {isKm ? 'កីឡាករសរុប' : 'Total Players'}
            </span>
            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 group-hover:scale-110 transition-transform">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-3xl font-bold text-white tracking-tight">{totalPlayers} {isKm ? 'នាក់' : ''}</span>
            <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
              {isKm ? `${readyPlayers} ត្រៀមខ្លួន` : `${readyPlayers} Ready`}
            </span>
          </div>
          <div className="mt-3 text-xs text-slate-400 flex items-center justify-between">
            <span>{isKm ? `របួស៖ ${injuredPlayers.length} នាក់` : `Injured: ${injuredPlayers.length}`}</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-emerald-400" />
          </div>
        </div>

        {/* League Standing & Points */}
        <div
          onClick={() => onNavigateTab('stats')}
          className="cursor-pointer bg-slate-900/90 hover:bg-slate-800/80 transition-all p-6 rounded-3xl border border-slate-800 shadow-xl group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {isKm ? 'ចំណាត់ថ្នាក់ & ពិន្ទុ' : 'Rank & Points'}
            </span>
            <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 group-hover:scale-110 transition-transform">
              <Trophy className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <div className="flex items-baseline space-x-1">
              <span className="text-3xl font-bold text-amber-400 tracking-tight">#{stats.rankPosition}</span>
              <span className="text-xs text-slate-400">{isKm ? 'ក្នុងលីគ' : 'in League'}</span>
            </div>
            <span className="text-xl font-bold text-white">{stats.points} <span className="text-xs font-normal text-slate-400">{isKm ? 'ពិន្ទុ' : 'Pts'}</span></span>
          </div>
          <div className="mt-3 text-xs text-slate-400 flex items-center justify-between">
            <span>{isKm ? `ឈ្នះ ${stats.wins} | ស្មើ ${stats.draws} | ចាញ់ ${stats.losses}` : `W${stats.wins} D${stats.draws} L${stats.losses}`}</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-amber-400" />
          </div>
        </div>

        {/* Top Scorer Card */}
        <div
          onClick={() => onNavigateTab('players')}
          className="cursor-pointer bg-slate-900/90 hover:bg-slate-800/80 transition-all p-6 rounded-3xl border border-slate-800 shadow-xl group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {isKm ? 'អ្នកស៊ុតបញ្ចូលទីច្រើនជាងគេ' : 'Top Goalscorer'}
            </span>
            <div className="p-2.5 rounded-xl bg-red-500/10 text-red-400 group-hover:scale-110 transition-transform">
              <Flame className="w-5 h-5" />
            </div>
          </div>
          {topScorer ? (
            <div>
              <div className="mt-3 flex items-center space-x-3">
                <img
                  src={topScorer.photo}
                  alt={topScorer.name}
                  className="w-10 h-10 rounded-full object-cover ring-2 ring-red-500/50"
                />
                <div>
                  <h4 className="text-sm font-bold text-white truncate max-w-[130px]">
                    {isKm ? topScorer.nameKm : topScorer.name}
                  </h4>
                  <p className="text-xs text-slate-400">#{topScorer.jerseyNumber} • {topScorer.position}</p>
                </div>
              </div>
              <div className="mt-2 flex items-center justify-between text-xs">
                <span className="font-bold text-red-400 text-sm">{topScorer.goals} {isKm ? 'គ្រាប់' : 'Goals'}</span>
                <span className="text-slate-400">{topScorer.assists} {isKm ? 'បញ្ជូន' : 'Assists'}</span>
              </div>
            </div>
          ) : (
            <p className="mt-4 text-xs text-slate-500">{isKm ? 'មិនទាន់មានទិន្នន័យ' : 'No data available'}</p>
          )}
        </div>

        {/* Win Rate & Goal Difference */}
        <div
          onClick={() => onNavigateTab('stats')}
          className="cursor-pointer bg-slate-900/90 hover:bg-slate-800/80 transition-all p-6 rounded-3xl border border-slate-800 shadow-xl group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {isKm ? 'អត្រាឈ្នះការប្រកួត' : 'Win Rate & Goals'}
            </span>
            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 group-hover:scale-110 transition-transform">
              <Medal className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-3xl font-bold text-emerald-400 tracking-tight">
              {stats.played > 0 ? Math.round((stats.wins / stats.played) * 100) : 0}%
            </span>
            <span className="text-sm font-semibold text-slate-300">
              +{stats.goalsFor - stats.goalsAgainst} GD
            </span>
          </div>
          <div className="mt-3 text-xs text-slate-400 flex items-center justify-between">
            <span>{isKm ? `ស៊ុតចូល ${stats.goalsFor} • ចាញ់ ${stats.goalsAgainst}` : `GF ${stats.goalsFor} • GA ${stats.goalsAgainst}`}</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-emerald-400" />
          </div>
        </div>
      </div>

      {/* Main Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column (2 Cols wide on desktop): Upcoming Match + Recent Results */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Upcoming Match Card */}
          <div className="bg-slate-900 rounded-3xl border border-slate-800 p-6 shadow-xl relative overflow-hidden">
            <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <Calendar className="w-5 h-5 text-emerald-400" />
                <h3 className="text-base font-bold text-white uppercase tracking-wider">
                  {isKm ? 'ការប្រកួតបន្ទាប់' : 'Next Match'}
                </h3>
              </div>
              {upcomingMatch && (
                <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-bold rounded-full">
                  {isKm ? `សប្តាហ៍ទី ${upcomingMatch.gameweek}` : `Gameweek ${upcomingMatch.gameweek}`}
                </span>
              )}
            </div>

            {upcomingMatch ? (
              <div>
                <div className="flex flex-col sm:flex-row items-center justify-between bg-slate-950/60 p-6 rounded-2xl border border-slate-800/80 my-4 text-center sm:text-left gap-4">
                  
                  {/* Home Team */}
                  <div className="flex items-center space-x-3">
                    <img
                      src={settings.crestUrl}
                      alt={settings.clubName}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-2xl object-cover ring-2 ring-emerald-500/40"
                    />
                    <div>
                      <h4 className="text-base font-bold text-white">
                        {isKm ? settings.clubNameKm : settings.clubName}
                      </h4>
                      <p className="text-xs text-emerald-400 font-semibold">
                        {isKm ? 'ក្រុមម្ចាស់ផ្ទះ (Home)' : 'Home Team'}
                      </p>
                    </div>
                  </div>

                  {/* Versus & Date */}
                  <div className="text-center px-4">
                    <span className="text-2xl font-black text-slate-600 uppercase tracking-widest italic">
                      VS
                    </span>
                    <p className="text-xs font-bold text-emerald-400 mt-2">
                      {upcomingMatch.matchDate} • {upcomingMatch.matchTime}
                    </p>
                    <p className="text-[11px] text-slate-500 uppercase tracking-widest mt-0.5">
                      {isKm ? upcomingMatch.venueKm : upcomingMatch.venue}
                    </p>
                  </div>

                  {/* Away Opponent */}
                  <div className="flex items-center space-x-3 sm:flex-row-reverse sm:space-x-reverse text-right sm:text-right">
                    <div className="w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center font-black text-xl text-red-400 border border-slate-700 shadow-inner italic">
                      {upcomingMatch.opponent.substring(0, 2)}
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-white">
                        {isKm ? upcomingMatch.opponentKm : upcomingMatch.opponent}
                      </h4>
                      <p className="text-xs text-slate-400 font-semibold">
                        {isKm ? 'ក្រុមភ្ញៀវ (Away)' : 'Away Opponent'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <p className="text-xs text-slate-400 italic">
                    {upcomingMatch.notesKm || (isKm ? 'រៀបចំកីឡាករជម្រើស ១១ នាក់ដំបូងសម្រាប់ប្រកួត' : 'Prepare starting XI for fixture')}
                  </p>
                  <button
                    onClick={() => onOpenEnterResult(upcomingMatch)}
                    className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold rounded-full transition-all shadow-md shadow-emerald-500/10"
                  >
                    {isKm ? 'បញ្ចូលលទ្ធផលប្រកួត' : 'Enter Result'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="py-8 text-center text-slate-500 text-sm">
                {isKm ? 'មិនទាន់មានការប្រកួតបន្ទាប់ទេ' : 'No upcoming fixtures scheduled'}
              </div>
            )}
          </div>

          {/* Recent Match Results Table / Cards */}
          <div className="bg-slate-900 rounded-3xl border border-slate-800 p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white">
                {isKm ? 'លទ្ធផលការប្រកួតចុងក្រោយ' : 'Recent Match Results'}
              </h3>
              <button
                onClick={() => onNavigateTab('matches')}
                className="text-xs text-emerald-400 hover:underline font-semibold flex items-center gap-1"
              >
                <span>{isKm ? 'មើលទាំងអស់' : 'View All'}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {completedMatches.map((m) => {
                const homeScore = m.homeScore ?? 0;
                const awayScore = m.awayScore ?? 0;
                const isWin = m.isHome ? homeScore > awayScore : awayScore > homeScore;
                const isDraw = homeScore === awayScore;

                return (
                  <div
                    key={m.id}
                    className="flex items-center justify-between p-3.5 bg-slate-950/60 hover:bg-slate-800/50 rounded-2xl border border-slate-800/80 transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      <span
                        className={`w-7 h-7 rounded-xl flex items-center justify-center font-bold text-xs ${
                          isWin
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : isDraw
                            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                            : 'bg-red-500/20 text-red-400 border border-red-500/30'
                        }`}
                      >
                        {isWin ? 'W' : isDraw ? 'D' : 'L'}
                      </span>
                      <div>
                        <div className="text-xs font-semibold text-slate-400">
                          {isKm ? `សប្តាហ៍ទី ${m.gameweek}` : `Gameweek ${m.gameweek}`} • {m.matchDate}
                        </div>
                        <div className="text-sm font-bold text-white">
                          {settings.shortName} <span className="text-emerald-400 font-black">{homeScore} - {awayScore}</span> {isKm ? m.opponentKm : m.opponent}
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-xs text-slate-400">
                        {m.goalsHome && m.goalsHome.length > 0
                          ? m.goalsHome.map((g) => g.playerName).join(', ')
                          : ''}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column (1 Col wide): Tactical Lineup Mini Preview & Injury Medical Report */}
        <div className="space-y-6">
          
          {/* Mini Pitch Tactics Overview */}
          <div className="bg-slate-900 rounded-3xl border border-slate-800 p-6 shadow-xl">
            <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white">
                {isKm ? 'ទីកលែងកំឡើងជម្រើស ១១ នាក់' : 'Starting XI Formation'}
              </h3>
              <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                {activeFormation?.name || '4-3-3'}
              </span>
            </div>

            {/* Mini Football Pitch Illustration */}
            <div
              onClick={() => onNavigateTab('tactics')}
              className="relative w-full h-64 bg-slate-950/80 rounded-2xl border border-slate-800 overflow-hidden cursor-pointer hover:opacity-95 transition-opacity shadow-inner flex flex-col justify-between p-2"
              style={{
                backgroundImage: 'radial-gradient(circle, rgba(16,185,129,0.15) 1px, transparent 1px)',
                backgroundSize: '16px 16px',
              }}
            >
              {/* Pitch Markings */}
              <div className="absolute inset-x-4 top-0 h-10 border-b border-emerald-500/20 border-x rounded-b-xl pointer-events-none" />
              <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-0.5 bg-emerald-500/20 pointer-events-none" />
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full border border-emerald-500/20 pointer-events-none" />
              <div className="absolute inset-x-4 bottom-0 h-10 border-t border-emerald-500/20 border-x rounded-t-xl pointer-events-none" />

              {/* Position Dots */}
              {activeFormation?.positions.slice(0, 11).map((pos) => {
                const assigned = players.find((p) => p.id === pos.assignedPlayerId);
                return (
                  <div
                    key={pos.id}
                    className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group/dot"
                    style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                  >
                    <div className="w-6 h-6 rounded-full bg-slate-900 border-2 border-emerald-400 text-white flex items-center justify-center text-[10px] font-bold shadow-md">
                      {assigned ? assigned.jerseyNumber : pos.slotName}
                    </div>
                    <span className="text-[9px] font-semibold text-white bg-slate-900/90 px-1 rounded truncate max-w-[50px] shadow">
                      {assigned ? (isKm ? assigned.nameKm.split(' ')[0] : assigned.name.split(' ')[0]) : pos.slotName}
                    </span>
                  </div>
                );
              })}
            </div>

            <button
              onClick={() => onNavigateTab('tactics')}
              className="w-full mt-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl border border-slate-700 transition-colors"
            >
              {isKm ? 'កែប្រែទីកន្លែងកំឡើង និងយុទ្ធសាស្ត្រ' : 'Customize Formation & Pitch'}
            </button>
          </div>

          {/* Injury & Suspension Status */}
          <div className="bg-slate-900 rounded-3xl border border-slate-800 p-6 shadow-xl">
            <div className="flex items-center space-x-2 mb-3 border-b border-slate-800 pb-3">
              <HeartPulse className="w-4 h-4 text-red-400" />
              <h3 className="text-sm font-bold text-white">
                {isKm ? 'របាយការណ៍សុខភាពកីឡាករ' : 'Medical & Injury Log'}
              </h3>
            </div>

            {injuredPlayers.length > 0 ? (
              <div className="space-y-3">
                {injuredPlayers.map((p) => (
                  <div key={p.id} className="flex items-center space-x-3 p-3 bg-slate-950/60 border border-slate-800 rounded-2xl">
                    <img src={p.photo} alt={p.name} className="w-8 h-8 rounded-full object-cover" />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-bold text-white truncate">
                        {isKm ? p.nameKm : p.name}
                      </h4>
                      <p className="text-[11px] text-red-400 flex items-center gap-1 mt-0.5">
                        <AlertCircle className="w-3 h-3" />
                        <span>{isKm ? 'មានរបួសជង្គង់ (សម្រាក ២ សប្តាហ៍)' : 'Injured'}</span>
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-4 text-xs text-slate-400">
                {isKm ? 'កីឡាករទាំងអស់មានសុខភាពល្អ និងត្រៀមខ្លួន' : 'All players fit and available'}
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
};
