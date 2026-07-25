import React, { useState } from 'react';
import { Player, TacticalFormation, FormationPosition, ClubSettings } from '../types';
import { Shield, Sparkles, RefreshCw, UserCheck, Zap, Users, Check, ChevronDown, Award } from 'lucide-react';

interface TacticsPitchViewProps {
  players: Player[];
  formations: TacticalFormation[];
  settings: ClubSettings;
  onUpdateFormations: (formations: TacticalFormation[]) => void;
  onOpenAiTactics: () => void;
}

export const TacticsPitchView: React.FC<TacticsPitchViewProps> = ({
  players,
  formations,
  settings,
  onUpdateFormations,
  onOpenAiTactics,
}) => {
  const isKm = settings.language === 'km';

  const [selectedFormationId, setSelectedFormationId] = useState<string>(formations[0]?.id || '4-3-3');
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);

  // Get current active formation object
  const currentFormationIndex = formations.findIndex((f) => f.id === selectedFormationId);
  const currentFormation = formations[currentFormationIndex] || formations[0];

  // Starting XI assigned player IDs
  const startingPlayerIds = currentFormation.positions.map((pos) => pos.assignedPlayerId).filter(Boolean);

  // Substitute players (not in starting XI)
  const substitutePlayers = players.filter((p) => !startingPlayerIds.includes(p.id));

  // Calculate team rating metrics
  const assignedPlayers = currentFormation.positions
    .map((pos) => players.find((p) => p.id === pos.assignedPlayerId))
    .filter((p): p is Player => Boolean(p));

  const totalStarting = assignedPlayers.length;
  const avgOverall = totalStarting > 0 ? Math.round(assignedPlayers.reduce((sum, p) => sum + p.overallRating, 0) / totalStarting) : 0;
  const avgStamina = totalStarting > 0 ? Math.round(assignedPlayers.reduce((sum, p) => sum + p.stamina, 0) / totalStarting) : 0;

  // Attack, Midfield, Defense specific ratings
  const fwdPlayers = assignedPlayers.filter((p) => p.positionCategory === 'Forward');
  const midPlayers = assignedPlayers.filter((p) => p.positionCategory === 'Midfielder');
  const defPlayers = assignedPlayers.filter((p) => p.positionCategory === 'Defender' || p.positionCategory === 'Goalkeeper');

  const attackRating = fwdPlayers.length > 0 ? Math.round(fwdPlayers.reduce((s, p) => s + p.overallRating, 0) / fwdPlayers.length) : 75;
  const midfieldRating = midPlayers.length > 0 ? Math.round(midPlayers.reduce((s, p) => s + p.overallRating, 0) / midPlayers.length) : 75;
  const defenseRating = defPlayers.length > 0 ? Math.round(defPlayers.reduce((s, p) => s + p.overallRating, 0) / defPlayers.length) : 75;

  // Handle assigning player to slot
  const handleAssignPlayer = (slotId: string, playerId: string) => {
    const updatedPositions = currentFormation.positions.map((pos) => {
      // If player already in another slot, clear that slot
      if (pos.assignedPlayerId === playerId) {
        return { ...pos, assignedPlayerId: undefined };
      }
      if (pos.id === slotId) {
        return { ...pos, assignedPlayerId: playerId };
      }
      return pos;
    });

    const updatedFormations = [...formations];
    updatedFormations[currentFormationIndex] = {
      ...currentFormation,
      positions: updatedPositions,
    };

    onUpdateFormations(updatedFormations);
    setSelectedSlotId(null);
  };

  // Auto Select Best XI
  const handleAutoSelectBestXI = () => {
    const readyPlayers = [...players]
      .filter((p) => p.status === 'Ready' || p.status === 'Resting')
      .sort((a, b) => b.overallRating - a.overallRating);

    const updatedPositions = currentFormation.positions.map((pos) => {
      // Try to find best fit matching category
      const bestMatch = readyPlayers.find(
        (p) =>
          p.positionCategory === pos.category &&
          !currentFormation.positions.some((other) => other.id !== pos.id && other.assignedPlayerId === p.id)
      ) || readyPlayers.find(
        (p) => !currentFormation.positions.some((other) => other.id !== pos.id && other.assignedPlayerId === p.id)
      );

      return {
        ...pos,
        assignedPlayerId: bestMatch ? bestMatch.id : undefined,
      };
    });

    const updatedFormations = [...formations];
    updatedFormations[currentFormationIndex] = {
      ...currentFormation,
      positions: updatedPositions,
    };

    onUpdateFormations(updatedFormations);
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Top Header & Formation Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-slate-900 p-6 rounded-3xl border border-slate-800 shadow-xl">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
            <Shield className="w-6 h-6 text-emerald-400" />
            <span>{isKm ? 'ទីកន្លែងកំឡើង និងយុទ្ធសាស្ត្រលេង' : 'Formation & Tactical Setup'}</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            {isKm ? 'រៀបចំកីឡាករ ១១ នាក់ដំបូងលើទីលាន និងកីឡាករបម្រុង' : 'Deploy starting XI players on the 2D pitch board'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Formation Selector Dropdown */}
          <div className="flex items-center space-x-2 bg-slate-950 p-1.5 rounded-full border border-slate-800">
            <span className="text-xs font-semibold text-slate-400 pl-3">
              {isKm ? 'ទម្រង់' : 'Formation'}:
            </span>
            <select
              value={selectedFormationId}
              onChange={(e) => setSelectedFormationId(e.target.value)}
              className="bg-slate-900 text-emerald-400 text-xs sm:text-sm font-bold px-3 py-1.5 rounded-full border border-slate-700 focus:outline-none"
            >
              {formations.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={handleAutoSelectBestXI}
            className="flex items-center space-x-2 px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs sm:text-sm font-bold rounded-full border border-slate-700 transition-all"
          >
            <Zap className="w-4 h-4 text-emerald-400" />
            <span>{isKm ? 'រៀបចំ ១១ នាក់ដំបូងស្វ័យប្រវត្តិ' : 'Auto-Select Best XI'}</span>
          </button>

          <button
            onClick={onOpenAiTactics}
            className="flex items-center space-x-2 px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs sm:text-sm font-bold rounded-full shadow-lg shadow-emerald-500/10 transition-all hover:scale-105 active:scale-95"
          >
            <Sparkles className="w-4 h-4 text-slate-950 animate-pulse" />
            <span>{isKm ? 'AI វិភាគយុទ្ធសាស្ត្រ' : 'AI Tactics Advisor'}</span>
          </button>
        </div>
      </div>

      {/* Team Rating Metrics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-slate-900 p-5 rounded-3xl border border-slate-800 text-center shadow-lg">
          <span className="text-[10px] font-bold uppercase text-slate-400 block">{isKm ? 'កម្លាំងវាយប្រហារ' : 'Attack Rating'}</span>
          <span className="text-2xl font-black text-red-400">{attackRating}</span>
        </div>
        <div className="bg-slate-900 p-5 rounded-3xl border border-slate-800 text-center shadow-lg">
          <span className="text-[10px] font-bold uppercase text-slate-400 block">{isKm ? 'កម្លាំងបម្រើ' : 'Midfield Rating'}</span>
          <span className="text-2xl font-black text-blue-400">{midfieldRating}</span>
        </div>
        <div className="bg-slate-900 p-5 rounded-3xl border border-slate-800 text-center shadow-lg">
          <span className="text-[10px] font-bold uppercase text-slate-400 block">{isKm ? 'កម្លាំងការពារ' : 'Defense Rating'}</span>
          <span className="text-2xl font-black text-emerald-400">{defenseRating}</span>
        </div>
        <div className="bg-slate-900 p-5 rounded-3xl border border-slate-800 text-center shadow-lg">
          <span className="text-[10px] font-bold uppercase text-slate-400 block">{isKm ? 'កាយសម្បទាធនធាន' : 'Average Stamina'}</span>
          <span className="text-2xl font-black text-amber-400">{avgStamina}%</span>
        </div>
      </div>

      {/* Interactive Pitch & Squad Sidebar Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* 2D Pitch Section (Spans 2 cols on desktop) */}
        <div className="lg:col-span-2 bg-slate-900 p-6 rounded-3xl border border-slate-800 shadow-2xl flex flex-col items-center">
          <div className="w-full flex items-center justify-between mb-4 text-xs text-slate-400 font-semibold">
            <span>{isKm ? 'ទីលានបាល់ទាត់ (2D Pitch Board)' : 'Interactive 2D Pitch'}</span>
            <span className="text-emerald-400 font-bold bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
              {isKm ? `កីឡាករត្រៀមខ្លួន៖ ${totalStarting}/11` : `Deployed: ${totalStarting}/11`}
            </span>
          </div>

          {/* Green Tactical Field Canvas Container */}
          <div
            className="relative w-full max-w-2xl h-[520px] bg-gradient-to-b from-emerald-800 via-emerald-900 to-emerald-950 rounded-2xl border-4 border-slate-800 shadow-2xl overflow-hidden p-4 select-none"
            style={{
              backgroundImage: 'repeating-linear-gradient(0deg, rgba(0, 0, 0, 0.15), rgba(0, 0, 0, 0.15) 40px, transparent 40px, transparent 80px)',
            }}
          >
            {/* Field Markings */}
            {/* Outer Boundary */}
            <div className="absolute inset-4 border-2 border-white/30 rounded-xl pointer-events-none" />
            
            {/* Center Line & Circle */}
            <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 h-0.5 bg-white/30 pointer-events-none" />
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 rounded-full border-2 border-white/30 pointer-events-none" />
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white/40 pointer-events-none" />

            {/* Top Penalty Box (Opponent Goal) */}
            <div className="absolute inset-x-1/4 top-4 h-24 border-b-2 border-x-2 border-white/30 rounded-b-xl pointer-events-none" />
            <div className="absolute left-1/2 top-4 -translate-x-1/2 w-24 h-10 border-b-2 border-x-2 border-white/30 rounded-b-lg pointer-events-none" />

            {/* Bottom Penalty Box (Our Goal) */}
            <div className="absolute inset-x-1/4 bottom-4 h-24 border-t-2 border-x-2 border-white/30 rounded-t-xl pointer-events-none" />
            <div className="absolute left-1/2 bottom-4 -translate-x-1/2 w-24 h-10 border-t-2 border-x-2 border-white/30 rounded-t-lg pointer-events-none" />

            {/* Pitch Player Markers */}
            {currentFormation.positions.map((pos) => {
              const assignedPlayer = players.find((p) => p.id === pos.assignedPlayerId);
              const isSelected = selectedSlotId === pos.id;

              return (
                <div
                  key={pos.id}
                  onClick={() => setSelectedSlotId(isSelected ? null : pos.id)}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer flex flex-col items-center group transition-all duration-200 z-10 ${
                    isSelected ? 'scale-125 z-30' : 'hover:scale-110'
                  }`}
                  style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                >
                  {/* Circle Player Avatar or Slot Badge */}
                  <div
                    className={`relative w-12 h-12 rounded-full flex items-center justify-center font-black shadow-xl transition-all border-2 ${
                      assignedPlayer
                        ? 'bg-slate-900 text-white border-emerald-400 ring-2 ring-emerald-500/50'
                        : 'bg-slate-950/80 text-amber-300 border-dashed border-amber-400/80'
                    } ${isSelected ? 'ring-4 ring-blue-500 border-blue-400' : ''}`}
                  >
                    {assignedPlayer ? (
                      <img
                        src={assignedPlayer.photo}
                        alt={assignedPlayer.name}
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      <span className="text-xs">{pos.slotName}</span>
                    )}

                    {/* Jersey Number Tag */}
                    {assignedPlayer && (
                      <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center shadow border border-white/40">
                        {assignedPlayer.jerseyNumber}
                      </span>
                    )}
                  </div>

                  {/* Name Tag */}
                  <div className="mt-1 bg-slate-950/90 text-white px-2 py-0.5 rounded-md border border-slate-800 text-[10px] font-bold shadow text-center max-w-[90px] truncate">
                    {assignedPlayer ? (isKm ? assignedPlayer.nameKm.split(' ')[0] : assignedPlayer.name.split(' ')[0]) : pos.slotKm}
                  </div>
                </div>
              );
            })}
          </div>

          <p className="text-xs text-slate-400 mt-3 italic">
            {isKm ? 'ចុចលើទីតាំងណាមួយលើទីលាន ដើម្បីផ្លាស់ប្តូរកីឡាករ' : 'Click any slot on pitch to change assigned player'}
          </p>
        </div>

        {/* Right Sidebar: Slot Selection / Substitutes Bench */}
        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-4">
          
          {selectedSlotId ? (
            /* Player Assignment Selection Panel */
            <div>
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
                <div>
                  <h3 className="text-sm font-bold text-white">
                    {isKm ? 'ជ្រើសរើសកីឡាករសម្រាប់' : 'Assign Player for Slot'}
                  </h3>
                  <p className="text-xs text-emerald-400 font-semibold">
                    {currentFormation.positions.find((p) => p.id === selectedSlotId)?.slotKm}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedSlotId(null)}
                  className="text-xs text-slate-400 hover:text-white"
                >
                  {isKm ? 'បិទ' : 'Close'}
                </button>
              </div>

              <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
                {players.map((player) => {
                  const isAssignedToThisSlot =
                    currentFormation.positions.find((p) => p.id === selectedSlotId)?.assignedPlayerId === player.id;

                  return (
                    <div
                      key={player.id}
                      onClick={() => handleAssignPlayer(selectedSlotId, player.id)}
                      className={`flex items-center justify-between p-2.5 rounded-xl border cursor-pointer transition-all ${
                        isAssignedToThisSlot
                          ? 'bg-blue-600/20 border-blue-500/60 text-white'
                          : 'bg-slate-950/60 hover:bg-slate-800/60 border-slate-800 text-slate-300'
                      }`}
                    >
                      <div className="flex items-center space-x-2.5">
                        <img
                          src={player.photo}
                          alt={player.name}
                          className="w-8 h-8 rounded-full object-cover"
                        />
                        <div>
                          <div className="text-xs font-bold text-white">
                            #{player.jerseyNumber} {isKm ? player.nameKm : player.name}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {player.position} • OVR {player.overallRating}
                          </div>
                        </div>
                      </div>

                      {isAssignedToThisSlot && (
                        <Check className="w-4 h-4 text-blue-400" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            /* Substitutes Bench List */
            <div>
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
                <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-amber-400" />
                  <span>{isKm ? 'កីឡាករបម្រុង (Substitutes)' : 'Substitutes Bench'}</span>
                </h3>
                <span className="text-xs text-slate-400 font-semibold">
                  {substitutePlayers.length} {isKm ? 'នាក់' : 'players'}
                </span>
              </div>

              <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                {substitutePlayers.map((player) => (
                  <div
                    key={player.id}
                    className="flex items-center justify-between p-2.5 bg-slate-950/60 rounded-xl border border-slate-800/80"
                  >
                    <div className="flex items-center space-x-2.5">
                      <img
                        src={player.photo}
                        alt={player.name}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                      <div>
                        <div className="text-xs font-bold text-white">
                          #{player.jerseyNumber} {isKm ? player.nameKm : player.name}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {player.position} • OVR {player.overallRating}
                        </div>
                      </div>
                    </div>

                    <span
                      className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                        player.status === 'Ready'
                          ? 'bg-emerald-500/10 text-emerald-400'
                          : 'bg-red-500/10 text-red-400'
                      }`}
                    >
                      {isKm ? player.status : player.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
};
