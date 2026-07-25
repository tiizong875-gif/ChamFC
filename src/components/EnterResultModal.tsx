import React, { useState } from 'react';
import { Match, Player, MatchGoal, MatchCard, ClubSettings } from '../types';
import { Trophy, Plus, Trash2, X, Check, Award, Flame, ShieldAlert } from 'lucide-react';

interface EnterResultModalProps {
  match: Match;
  players: Player[];
  settings: ClubSettings;
  onSaveResult: (updatedMatch: Match, updatedPlayers: Player[]) => void;
  onClose: () => void;
}

export const EnterResultModal: React.FC<EnterResultModalProps> = ({
  match,
  players,
  settings,
  onSaveResult,
  onClose,
}) => {
  const isKm = settings.language === 'km';

  const [homeScore, setHomeScore] = useState<number>(match.homeScore ?? 0);
  const [awayScore, setAwayScore] = useState<number>(match.awayScore ?? 0);
  const [goals, setGoals] = useState<MatchGoal[]>(match.goalsHome || []);
  const [cards, setCards] = useState<MatchCard[]>(match.cards || []);
  const [possession, setPossession] = useState<number>(match.possessionHome ?? 50);
  const [shotsHome, setShotsHome] = useState<number>(match.shotsHome ?? 10);
  const [shotsAway, setShotsAway] = useState<number>(match.shotsAway ?? 8);
  const [playerOfTheMatchId, setPlayerOfTheMatchId] = useState<string>(match.playerOfTheMatchId || '');
  const [notesKm, setNotesKm] = useState<string>(match.notesKm || '');

  // Add Goal Entry
  const handleAddGoal = () => {
    const firstPlayer = players[0];
    if (!firstPlayer) return;

    const newGoal: MatchGoal = {
      id: 'g_' + Date.now(),
      playerId: firstPlayer.id,
      playerName: isKm ? firstPlayer.nameKm : firstPlayer.name,
      minute: 15,
    };
    setGoals([...goals, newGoal]);
  };

  // Remove Goal
  const handleRemoveGoal = (id: string) => {
    setGoals(goals.filter((g) => g.id !== id));
  };

  // Goal Player Select
  const handleUpdateGoalPlayer = (goalId: string, playerId: string) => {
    const p = players.find((x) => x.id === playerId);
    if (!p) return;
    setGoals(
      goals.map((g) =>
        g.id === goalId
          ? {
              ...g,
              playerId,
              playerName: isKm ? p.nameKm : p.name,
            }
          : g
      )
    );
  };

  // Add Card Entry
  const handleAddCard = () => {
    const firstPlayer = players[0];
    if (!firstPlayer) return;

    const newCard: MatchCard = {
      id: 'c_' + Date.now(),
      playerId: firstPlayer.id,
      playerName: isKm ? firstPlayer.nameKm : firstPlayer.name,
      type: 'yellow',
      minute: 30,
    };
    setCards([...cards, newCard]);
  };

  const handleRemoveCard = (id: string) => {
    setCards(cards.filter((c) => c.id !== id));
  };

  // Save Submit Logic
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    const updatedMatch: Match = {
      ...match,
      homeScore,
      awayScore,
      status: 'Completed',
      goalsHome: goals,
      cards,
      possessionHome: possession,
      shotsHome,
      shotsAway,
      playerOfTheMatchId,
      notesKm,
    };

    // Calculate player stats updates (goals & assists & cards)
    const updatedPlayers = players.map((p) => {
      // count goals for this player in this match
      const goalsScoredInMatch = goals.filter((g) => g.playerId === p.id).length;
      const assistsInMatch = goals.filter((g) => g.assistPlayerId === p.id).length;
      const yellowInMatch = cards.filter((c) => c.playerId === p.id && c.type === 'yellow').length;
      const redInMatch = cards.filter((c) => c.playerId === p.id && c.type === 'red').length;

      // If match was already completed previously, add net difference
      const prevGoals = match.goalsHome?.filter((g) => g.playerId === p.id).length || 0;
      const prevAssists = match.goalsHome?.filter((g) => g.assistPlayerId === p.id).length || 0;

      return {
        ...p,
        goals: Math.max(0, p.goals - prevGoals + goalsScoredInMatch),
        assists: Math.max(0, p.assists - prevAssists + assistsInMatch),
        matchesPlayed: match.status === 'Completed' ? p.matchesPlayed : p.matchesPlayed + 1,
        yellowCards: p.yellowCards + yellowInMatch,
        redCards: p.redCards + redInMatch,
      };
    });

    onSaveResult(updatedMatch, updatedPlayers);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl space-y-6 my-8 max-h-[90vh] overflow-y-auto">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Trophy className="w-5 h-5 text-emerald-400" />
              <span>{isKm ? 'បញ្ចូលលទ្ធផលការប្រកួត' : 'Enter Match Results'}</span>
            </h3>
            <p className="text-xs text-slate-400">
              {isKm ? `សប្តាហ៍ទី ${match.gameweek} • ជួប ${match.opponentKm}` : `Gameweek ${match.gameweek} vs ${match.opponent}`}
            </p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-2 rounded-full hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-5 text-xs sm:text-sm">
          
          {/* Score Box */}
          <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 flex items-center justify-around text-center">
            <div>
              <span className="text-xs font-bold text-emerald-400 block mb-1.5">
                {match.isHome ? (isKm ? settings.clubNameKm : settings.clubName) : (isKm ? match.opponentKm : match.opponent)}
              </span>
              <input
                type="number"
                min="0"
                value={homeScore}
                onChange={(e) => setHomeScore(parseInt(e.target.value) || 0)}
                className="w-16 h-14 text-center text-3xl font-black bg-slate-900 border border-slate-700 rounded-2xl text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <span className="text-2xl font-bold text-slate-500">-</span>

            <div>
              <span className="text-xs font-bold text-amber-400 block mb-1.5">
                {!match.isHome ? (isKm ? settings.clubNameKm : settings.clubName) : (isKm ? match.opponentKm : match.opponent)}
              </span>
              <input
                type="number"
                min="0"
                value={awayScore}
                onChange={(e) => setAwayScore(parseInt(e.target.value) || 0)}
                className="w-16 h-14 text-center text-3xl font-black bg-slate-900 border border-slate-700 rounded-2xl text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Goal Scorers Logger */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-white flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-emerald-400" />
                <span>{isKm ? 'អ្នកស៊ុតបញ្ចូលទី (Goal Scorers)' : 'Goal Scorers'}</span>
              </h4>
              <button
                type="button"
                onClick={handleAddGoal}
                className="text-xs text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isKm ? 'បន្ថែមអ្នកស៊ុត' : 'Add Goal'}</span>
              </button>
            </div>

            {goals.map((g) => (
              <div key={g.id} className="flex items-center space-x-2 bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                <select
                  value={g.playerId}
                  onChange={(e) => handleUpdateGoalPlayer(g.id, e.target.value)}
                  className="flex-1 px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
                >
                  {players.map((p) => (
                    <option key={p.id} value={p.id}>
                      #{p.jerseyNumber} {isKm ? p.nameKm : p.name} ({p.position})
                    </option>
                  ))}
                </select>

                <div className="flex items-center space-x-1">
                  <span className="text-slate-400 text-xs">{isKm ? 'នាទី' : 'Min'}:</span>
                  <input
                    type="number"
                    min="1"
                    max="120"
                    value={g.minute}
                    onChange={(e) =>
                      setGoals(
                        goals.map((x) => (x.id === g.id ? { ...x, minute: parseInt(e.target.value) || 1 } : x))
                      )
                    }
                    className="w-14 px-2 py-1 bg-slate-900 border border-slate-700 rounded-lg text-white text-center"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => handleRemoveGoal(g.id)}
                  className="p-1 text-slate-500 hover:text-red-400"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Cards Logger */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-white flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-amber-400" />
                <span>{isKm ? 'កាតលឿង / ក្រហម (Cards)' : 'Cards'}</span>
              </h4>
              <button
                type="button"
                onClick={handleAddCard}
                className="text-xs text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isKm ? 'បន្ថែមពិន័យកាត' : 'Add Card'}</span>
              </button>
            </div>

            {cards.map((c) => (
              <div key={c.id} className="flex items-center space-x-2 bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                <select
                  value={c.playerId}
                  onChange={(e) => {
                    const p = players.find((x) => x.id === e.target.value);
                    if (!p) return;
                    setCards(
                      cards.map((x) =>
                        x.id === c.id ? { ...x, playerId: p.id, playerName: isKm ? p.nameKm : p.name } : x
                      )
                    );
                  }}
                  className="flex-1 px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
                >
                  {players.map((p) => (
                    <option key={p.id} value={p.id}>
                      #{p.jerseyNumber} {isKm ? p.nameKm : p.name}
                    </option>
                  ))}
                </select>

                <select
                  value={c.type}
                  onChange={(e) =>
                    setCards(cards.map((x) => (x.id === c.id ? { ...x, type: e.target.value as any } : x)))
                  }
                  className="px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-white font-bold"
                >
                  <option value="yellow">🟨 កាតលឿង (Yellow)</option>
                  <option value="red">🟥 កាតក្រហម (Red)</option>
                </select>

                <button
                  type="button"
                  onClick={() => handleRemoveCard(c.id)}
                  className="p-1 text-slate-500 hover:text-red-400"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Match Stats Inputs */}
          <div className="grid grid-cols-2 gap-3 bg-slate-950 p-3 rounded-xl border border-slate-800">
            <div>
              <label className="block text-slate-400 text-xs mb-1">
                {isKm ? 'ភាគរយគ្រប់គ្រងបាល់ (% Possession)' : 'Possession %'}
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={possession}
                onChange={(e) => setPossession(parseInt(e.target.value) || 50)}
                className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-white font-bold"
              />
            </div>

            <div>
              <label className="block text-slate-400 text-xs mb-1">
                {isKm ? 'កីឡាករឆ្នើម Man of Match' : 'Player of the Match'}
              </label>
              <select
                value={playerOfTheMatchId}
                onChange={(e) => setPlayerOfTheMatchId(e.target.value)}
                className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-white font-bold"
              >
                <option value="">{isKm ? '-- ជ្រើសរើស --' : '-- Select --'}</option>
                {players.map((p) => (
                  <option key={p.id} value={p.id}>
                    #{p.jerseyNumber} {isKm ? p.nameKm : p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-slate-300 font-semibold mb-1">
              {isKm ? 'កំណត់ចំណាំការប្រកួត' : 'Match Summary Notes'}
            </label>
            <textarea
              rows={2}
              value={notesKm}
              onChange={(e) => setNotesKm(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none"
              placeholder={isKm ? 'សរសេរការសង្ខេបពីការប្រកួត...' : 'Brief match summary...'}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-full text-xs transition-all"
            >
              {isKm ? 'បោះបង់' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-full shadow-lg shadow-emerald-500/10 transition-all hover:scale-105 active:scale-95"
            >
              {isKm ? 'រក្សាទុកលទ្ធផល' : 'Save Results'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
