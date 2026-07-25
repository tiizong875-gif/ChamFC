import React from 'react';
import { Player, Match, ClubStats, ClubSettings } from '../types';
import { BarChart3, Trophy, Flame, Award, DollarSign, HeartPulse, Shield, Users, TrendingUp, Sparkles } from 'lucide-react';

interface StatsViewProps {
  players: Player[];
  matches: Match[];
  stats: ClubStats;
  settings: ClubSettings;
}

export const StatsView: React.FC<StatsViewProps> = ({
  players,
  matches,
  stats,
  settings,
}) => {
  const isKm = settings.language === 'km';

  // Sort Top Scorers
  const sortedScorers = [...players].sort((a, b) => b.goals - a.goals);
  
  // Sort Top Assisters
  const sortedAssisters = [...players].sort((a, b) => b.assists - a.assists);

  // Goalkeepers
  const goalkeepers = players.filter((p) => p.positionCategory === 'Goalkeeper');

  // Squad Financials
  const totalMarketValue = players.reduce((sum, p) => sum + p.marketValue, 0);
  const totalMonthlyWage = players.reduce((sum, p) => sum + p.salaryMonthly, 0);

  // Average Age & Height
  const avgAge = Math.round(players.reduce((sum, p) => sum + p.age, 0) / (players.length || 1));
  const avgHeight = Math.round(players.reduce((sum, p) => sum + p.heightCm, 0) / (players.length || 1));

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header */}
      <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 shadow-xl">
        <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-emerald-400" />
          <span>{isKm ? 'របាយការណ៍ស្ថិតិក្លឹប និងកីឡាករ' : 'Club & Player Analytics'}</span>
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          {isKm ? 'ស្ថិតិកំពូលអ្នកស៊ុតបញ្ចូលទី បញ្ជូនបាល់ តារាងពិន្ទុ និងហិរញ្ញវត្ថុ' : 'Comprehensive leaderboard metrics and financial summaries'}
        </p>
      </div>

      {/* Top Financial & Age Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-slate-900 p-5 rounded-3xl border border-slate-800 text-center shadow-lg">
          <span className="text-[10px] font-bold text-slate-400 uppercase block">{isKm ? 'តម្លៃទីផ្សារក្រុមកីឡាករ' : 'Squad Value'}</span>
          <span className="text-2xl font-black text-emerald-400">${(totalMarketValue / 1000).toFixed(0)}k</span>
        </div>
        <div className="bg-slate-900 p-5 rounded-3xl border border-slate-800 text-center shadow-lg">
          <span className="text-[10px] font-bold text-slate-400 uppercase block">{isKm ? 'ប្រាក់ខែប្រចាំខែ' : 'Monthly Wage'}</span>
          <span className="text-2xl font-black text-blue-400">${(totalMonthlyWage / 1000).toFixed(1)}k</span>
        </div>
        <div className="bg-slate-900 p-5 rounded-3xl border border-slate-800 text-center shadow-lg">
          <span className="text-[10px] font-bold text-slate-400 uppercase block">{isKm ? 'អាយុមធ្យម' : 'Avg Squad Age'}</span>
          <span className="text-2xl font-black text-amber-400">{avgAge} {isKm ? 'ឆ្នាំ' : 'yrs'}</span>
        </div>
        <div className="bg-slate-900 p-5 rounded-3xl border border-slate-800 text-center shadow-lg">
          <span className="text-[10px] font-bold text-slate-400 uppercase block">{isKm ? 'កម្ពស់មធ្យម' : 'Avg Height'}</span>
          <span className="text-2xl font-black text-slate-200">{avgHeight} cm</span>
        </div>
      </div>

      {/* Leaderboards Grid: Top Scorers & Top Assisters */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Top Goalscorers Leaderboard */}
        <div className="bg-slate-900 rounded-3xl border border-slate-800 p-6 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Flame className="w-5 h-5 text-red-500" />
              <span>{isKm ? 'អ្នកស៊ុតបញ្ចូលទីច្រើនជាងគេ (Top Scorers)' : 'Top Goalscorers'}</span>
            </h3>
            <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">{isKm ? 'រដូវកាលនេះ' : 'This Season'}</span>
          </div>

          <div className="space-y-3">
            {sortedScorers.slice(0, 5).map((player, idx) => (
              <div
                key={player.id}
                className="flex items-center justify-between p-3.5 bg-slate-950/60 rounded-2xl border border-slate-800/80"
              >
                <div className="flex items-center space-x-3">
                  <span className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs ${
                    idx === 0 ? 'bg-amber-500 text-slate-950' : idx === 1 ? 'bg-slate-300 text-slate-950' : idx === 2 ? 'bg-amber-700 text-white' : 'bg-slate-800 text-slate-400'
                  }`}>
                    {idx + 1}
                  </span>
                  <img src={player.photo} alt={player.name} className="w-10 h-10 rounded-full object-cover ring-2 ring-emerald-500/30" />
                  <div>
                    <h4 className="text-sm font-bold text-white">
                      {isKm ? player.nameKm : player.name}
                    </h4>
                    <p className="text-[11px] text-slate-400">#{player.jerseyNumber} • {player.position}</p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-xl font-black text-red-400 block">{player.goals}</span>
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">{isKm ? 'គ្រាប់' : 'Goals'}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Assists Leaderboard */}
        <div className="bg-slate-900 rounded-3xl border border-slate-800 p-6 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-blue-400" />
              <span>{isKm ? 'អ្នកបញ្ជូនបាល់ឱ្យស៊ុត (Top Assisters)' : 'Top Assists'}</span>
            </h3>
            <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">{isKm ? 'រដូវកាលនេះ' : 'This Season'}</span>
          </div>

          <div className="space-y-3">
            {sortedAssisters.slice(0, 5).map((player, idx) => (
              <div
                key={player.id}
                className="flex items-center justify-between p-3.5 bg-slate-950/60 rounded-2xl border border-slate-800/80"
              >
                <div className="flex items-center space-x-3">
                  <span className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs ${
                    idx === 0 ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-400'
                  }`}>
                    {idx + 1}
                  </span>
                  <img src={player.photo} alt={player.name} className="w-10 h-10 rounded-full object-cover ring-2 ring-emerald-500/30" />
                  <div>
                    <h4 className="text-sm font-bold text-white">
                      {isKm ? player.nameKm : player.name}
                    </h4>
                    <p className="text-[11px] text-slate-400">#{player.jerseyNumber} • {player.position}</p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-xl font-black text-blue-400 block">{player.assists}</span>
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">{isKm ? 'ដង' : 'Assists'}</span>
                </div>
              </div>
            ))}
          </div>

        </div>

      </div>

    </div>
  );
};
