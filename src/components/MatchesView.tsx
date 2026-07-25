import React, { useState } from 'react';
import { Match, Player, MatchGoal, MatchCard, ClubSettings } from '../types';
import { Calendar, Plus, Trophy, CheckCircle2, Clock, MapPin, Award, Edit3, Trash2, X, Users, Flame, ShieldAlert } from 'lucide-react';

interface MatchesViewProps {
  matches: Match[];
  players: Player[];
  settings: ClubSettings;
  onAddMatch: (match: Match) => void;
  onUpdateMatch: (match: Match) => void;
  onDeleteMatch: (id: string) => void;
  onOpenEnterResult: (match: Match) => void;
}

export const MatchesView: React.FC<MatchesViewProps> = ({
  matches,
  players,
  settings,
  onAddMatch,
  onUpdateMatch,
  onDeleteMatch,
  onOpenEnterResult,
}) => {
  const isKm = settings.language === 'km';

  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [isAddMatchModalOpen, setIsAddMatchModalOpen] = useState(false);

  // New Match Form State
  const [newMatchData, setNewMatchData] = useState<Partial<Match>>({
    gameweek: matches.length + 1,
    opponent: '',
    opponentKm: '',
    isHome: true,
    matchDate: new Date().toISOString().split('T')[0],
    matchTime: '18:00',
    venue: settings.stadiumName,
    venueKm: settings.stadiumNameKm,
    competition: 'Cambodian Premier League',
    status: 'Scheduled',
    notesKm: '',
  });

  const filteredMatches = matches.filter((m) => {
    if (filterStatus === 'All') return true;
    return m.status === filterStatus;
  });

  const handleCreateMatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMatchData.opponent) return;

    const match: Match = {
      ...newMatchData,
      id: 'm_' + Date.now(),
      opponentKm: newMatchData.opponentKm || newMatchData.opponent,
    } as Match;

    onAddMatch(match);
    setIsAddMatchModalOpen(false);
    setNewMatchData({
      gameweek: matches.length + 2,
      opponent: '',
      opponentKm: '',
      isHome: true,
      matchDate: new Date().toISOString().split('T')[0],
      matchTime: '18:00',
      venue: settings.stadiumName,
      venueKm: settings.stadiumNameKm,
      competition: 'Cambodian Premier League',
      status: 'Scheduled',
      notesKm: '',
    });
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 p-6 rounded-3xl border border-slate-800 shadow-xl">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
            <Calendar className="w-6 h-6 text-emerald-400" />
            <span>{isKm ? 'ការប្រកួត និងលទ្ធផលប្រចាំសប្តាហ៍' : 'Weekly Matches & Fixtures'}</span>
            <span className="px-3 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-bold border border-emerald-500/20">
              {matches.length} {isKm ? 'ការប្រកួត' : 'Matches'}
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            {isKm ? 'តារាងប្រកួតប្រចាំសប្តាហ៍ និងការបញ្ចូលលទ្ធផលពិន្ទុ' : 'Weekly match schedule and result logs'}
          </p>
        </div>

        <div className="flex items-center space-x-3">
          {/* Status Filter */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 bg-slate-950 border border-slate-800 rounded-full text-xs sm:text-sm text-slate-200 focus:outline-none"
          >
            <option value="All">{isKm ? 'គ្រប់ការប្រកួត (All)' : 'All Matches'}</option>
            <option value="Scheduled">{isKm ? 'ការប្រកួតខាងមុខ (Scheduled)' : 'Scheduled'}</option>
            <option value="Completed">{isKm ? 'បានប្រកួតរួចរាល់ (Completed)' : 'Completed'}</option>
          </select>

          <button
            onClick={() => setIsAddMatchModalOpen(true)}
            className="flex items-center space-x-2 px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs sm:text-sm rounded-full shadow-lg shadow-emerald-500/10 transition-all hover:scale-105 active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>{isKm ? 'បន្ថែមការប្រកួត' : 'Add Fixture'}</span>
          </button>
        </div>
      </div>

      {/* Matches List Grid */}
      <div className="space-y-4">
        {filteredMatches.map((m) => {
          const isCompleted = m.status === 'Completed';
          const homeScore = m.homeScore ?? 0;
          const awayScore = m.awayScore ?? 0;
          const isHomeWin = m.isHome ? homeScore > awayScore : awayScore > homeScore;
          const isDraw = homeScore === awayScore;

          return (
            <div
              key={m.id}
              className="bg-slate-900 rounded-3xl border border-slate-800 p-6 shadow-xl hover:border-slate-700 transition-all space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div className="flex items-center space-x-2">
                  <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-bold rounded-full">
                    {isKm ? `សប្តាហ៍ទី ${m.gameweek}` : `Gameweek ${m.gameweek}`}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">
                    {m.competition} • {m.matchDate} ({m.matchTime})
                  </span>
                </div>

                <div className="flex items-center space-x-2">
                  <span
                    className={`px-3 py-1 rounded-full text-[11px] font-bold border ${
                      isCompleted
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                    }`}
                  >
                    {isCompleted
                      ? isKm ? 'បានប្រកួតរួចរាល់' : 'Completed'
                      : isKm ? 'ការប្រកួតខាងមុខ' : 'Scheduled'}
                  </span>
                </div>
              </div>

              {/* Match Score Display */}
              <div className="flex flex-col sm:flex-row items-center justify-between bg-slate-950/60 p-5 rounded-2xl border border-slate-800/80 gap-4">
                
                {/* Home Club */}
                <div className="flex items-center space-x-3 w-full sm:w-1/3">
                  <img
                    src={m.isHome ? settings.crestUrl : 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=100&q=80'}
                    alt="Home"
                    className="w-12 h-12 rounded-2xl object-cover ring-2 ring-emerald-500/40"
                  />
                  <div>
                    <h4 className="text-base font-bold text-white">
                      {m.isHome ? (isKm ? settings.clubNameKm : settings.clubName) : (isKm ? m.opponentKm : m.opponent)}
                    </h4>
                    <span className="text-[11px] text-emerald-400 font-bold">{isKm ? 'ម្ចាស់ផ្ទះ (Home)' : 'Home'}</span>
                  </div>
                </div>

                {/* Score or VS */}
                <div className="text-center">
                  {isCompleted ? (
                    <div className="flex items-center space-x-3">
                      <span className="text-3xl sm:text-4xl font-black text-white">{m.homeScore}</span>
                      <span className="text-slate-500 font-bold text-2xl">-</span>
                      <span className="text-3xl sm:text-4xl font-black text-white">{m.awayScore}</span>
                    </div>
                  ) : (
                    <span className="px-4 py-1.5 bg-slate-800 text-emerald-400 font-black text-xs rounded-full border border-slate-700">
                      VS
                    </span>
                  )}
                  <div className="text-[10px] text-slate-400 mt-1.5 flex items-center justify-center gap-1">
                    <MapPin className="w-3 h-3 text-slate-500" />
                    <span>{isKm ? m.venueKm : m.venue}</span>
                  </div>
                </div>

                {/* Away Club */}
                <div className="flex items-center justify-end space-x-3 w-full sm:w-1/3 text-right">
                  <div>
                    <h4 className="text-base font-bold text-white">
                      {!m.isHome ? (isKm ? settings.clubNameKm : settings.clubName) : (isKm ? m.opponentKm : m.opponent)}
                    </h4>
                    <span className="text-[11px] text-slate-400 font-semibold">{isKm ? 'ក្រុមភ្ញៀវ (Away)' : 'Away'}</span>
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center font-black text-xl text-red-400 border border-slate-700 italic">
                    {!m.isHome ? settings.shortName : m.opponent.substring(0, 2)}
                  </div>
                </div>

              </div>

              {/* Goal Scorers list if completed */}
              {isCompleted && m.goalsHome && m.goalsHome.length > 0 && (
                <div className="text-xs text-slate-300 bg-slate-950/40 p-3 rounded-2xl border border-slate-800/80">
                  <span className="font-bold text-emerald-400">{isKm ? 'អ្នកស៊ុតបញ្ចូលទី៖ ' : 'Goalscorers: '}</span>
                  {m.goalsHome.map((g, idx) => (
                    <span key={idx} className="mr-2">
                      ⚽ {g.playerName} ({g.minute}')
                    </span>
                  ))}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-1">
                <p className="text-xs text-slate-400 italic">
                  {m.notesKm || (isKm ? 'គ្មានកំណត់សម្គាល់' : 'No notes')}
                </p>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => onOpenEnterResult(m)}
                    className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-full shadow-md transition-all"
                  >
                    {isCompleted ? (isKm ? 'កែប្រែលទ្ធផល' : 'Edit Result') : (isKm ? 'បញ្ចូលលទ្ធផល' : 'Enter Result')}
                  </button>
                  <button
                    onClick={() => onDeleteMatch(m.id)}
                    className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-full transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Fixture Modal */}
      {isAddMatchModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-500" />
                <span>{isKm ? 'បន្ថែមការប្រកួតថ្មី' : 'Add New Fixture'}</span>
              </h3>
              <button onClick={() => setIsAddMatchModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateMatch} className="space-y-3 text-xs sm:text-sm">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">{isKm ? 'សប្តាហ៍ទី' : 'Gameweek'} *</label>
                <input
                  type="number"
                  required
                  value={newMatchData.gameweek ?? 1}
                  onChange={(e) => setNewMatchData({ ...newMatchData, gameweek: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">{isKm ? 'ឈ្មោះក្រុមគូប្រកួត' : 'Opponent Team'} *</label>
                <input
                  type="text"
                  required
                  value={newMatchData.opponent || ''}
                  onChange={(e) => setNewMatchData({ ...newMatchData, opponent: e.target.value, opponentKm: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                  placeholder="e.g. Visakha FC"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">{isKm ? 'កាលបរិច្ឆេទ' : 'Date'}</label>
                  <input
                    type="date"
                    value={newMatchData.matchDate || ''}
                    onChange={(e) => setNewMatchData({ ...newMatchData, matchDate: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">{isKm ? 'ម៉ោង' : 'Time'}</label>
                  <input
                    type="time"
                    value={newMatchData.matchTime || '18:00'}
                    onChange={(e) => setNewMatchData({ ...newMatchData, matchTime: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">{isKm ? 'ទីតាំងកីឡដ្ឋាន' : 'Stadium Venue'}</label>
                <input
                  type="text"
                  value={newMatchData.venue || ''}
                  onChange={(e) => setNewMatchData({ ...newMatchData, venue: e.target.value, venueKm: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddMatchModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl font-semibold"
                >
                  {isKm ? 'បោះបង់' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold shadow-lg shadow-blue-600/30"
                >
                  {isKm ? 'រក្សាទុក' : 'Save Fixture'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
