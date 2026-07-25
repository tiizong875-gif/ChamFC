import React, { useState } from 'react';
import { Player, TacticalFormation, ClubSettings } from '../types';
import { Sparkles, Bot, RefreshCw, X, Shield, Users, Trophy } from 'lucide-react';

interface AiTacticsModalProps {
  players: Player[];
  formations: TacticalFormation[];
  settings: ClubSettings;
  onClose: () => void;
}

export const AiTacticsModal: React.FC<AiTacticsModalProps> = ({
  players,
  formations,
  settings,
  onClose,
}) => {
  const isKm = settings.language === 'km';

  const [opponent, setOpponent] = useState('Phnom Penh Crown FC');
  const [selectedFormation, setSelectedFormation] = useState(formations[0]?.name || '4-3-3');
  const [loading, setLoading] = useState(false);
  const [tacticsResult, setTacticsResult] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleGenerateTactics = async () => {
    setLoading(true);
    setErrorMsg(null);

    try {
      const squadSummary = {
        totalPlayers: players.length,
        readyPlayers: players.filter((p) => p.status === 'Ready').length,
        topScorers: players
          .slice()
          .sort((a, b) => b.goals - a.goals)
          .slice(0, 3)
          .map((p) => `${p.name} (${p.goals} goals)`),
      };

      const res = await fetch('/api/ai/tactics-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          opponent,
          formation: selectedFormation,
          squadSummary,
          lang: settings.language,
        }),
      });

      if (!res.ok) {
        throw new Error('Failed to generate AI tactics report.');
      }

      const data = await res.json();
      setTacticsResult(data.text || 'No response returned.');
    } catch (err: any) {
      console.error(err);
      setErrorMsg(
        isKm
          ? 'សូមអភ័យទោស! មានបញ្ហាក្នុងការតភ្ជាប់ជាមួយប្រព័ន្ធ AI។ សូមពិនិត្យមើល GEMINI_API_KEY ឬព្យាយាមម្តងទៀត។'
          : 'Error connecting to Gemini AI server. Please check your network or try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl space-y-6 my-8 max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-emerald-500/10 text-emerald-400 rounded-2xl border border-emerald-500/20">
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                <span>{isKm ? 'ប្រព័ន្ធ AI វិភាគយុទ្ធសាស្ត្រការប្រកួត' : 'AI Match Tactical Advisor'}</span>
                <Sparkles className="w-4 h-4 text-emerald-400 animate-pulse" />
              </h3>
              <p className="text-xs text-slate-400">
                {isKm ? 'ជំនួយការបង្វឹកឆ្លាតវៃដោយ Gemini AI' : 'Powered by Gemini AI Engine'}
              </p>
            </div>
          </div>

          <button onClick={onClose} className="text-slate-400 hover:text-white p-2 rounded-full hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Input Parameters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-950 p-5 rounded-2xl border border-slate-800">
          <div>
            <label className="block text-slate-300 text-xs font-semibold mb-1">
              {isKm ? 'ក្រុមគូប្រកួត' : 'Opponent FC'}
            </label>
            <input
              type="text"
              value={opponent}
              onChange={(e) => setOpponent(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs sm:text-sm text-white focus:outline-none focus:border-emerald-500"
              placeholder="e.g. Visakha FC"
            />
          </div>

          <div>
            <label className="block text-slate-300 text-xs font-semibold mb-1">
              {isKm ? 'ទម្រង់លេងដែលបានជ្រើសរើស' : 'Formation'}
            </label>
            <select
              value={selectedFormation}
              onChange={(e) => setSelectedFormation(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs sm:text-sm text-white focus:outline-none focus:border-emerald-500"
            >
              {formations.map((f) => (
                <option key={f.id} value={f.name}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          onClick={handleGenerateTactics}
          disabled={loading}
          className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs sm:text-sm rounded-full shadow-lg shadow-emerald-500/10 flex items-center justify-center space-x-2 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
        >
          {loading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
              <span>{isKm ? 'កំពុងវិភាគយុទ្ធសាស្ត្រការប្រកួត...' : 'Analyzing Squad & Opponent...'}</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-slate-950" />
              <span>{isKm ? 'បង្កើតការវិភាគយុទ្ធសាស្ត្រឥឡូវនេះ' : 'Generate Tactical Report'}</span>
            </>
          )}
        </button>

        {/* Error message */}
        {errorMsg && (
          <div className="p-3 bg-red-950/40 border border-red-800 text-red-300 text-xs rounded-xl">
            {errorMsg}
          </div>
        )}

        {/* AI Result Box */}
        {tacticsResult && (
          <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-3">
            <h4 className="text-sm font-bold text-emerald-400 flex items-center gap-1.5 border-b border-slate-800 pb-2">
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>{isKm ? 'របាយការណ៍យុទ្ធសាស្ត្រពី AI Coach' : 'AI Tactical Breakdown'}</span>
            </h4>
            <div className="text-xs sm:text-sm text-slate-200 whitespace-pre-line leading-relaxed font-sans max-h-[350px] overflow-y-auto pr-2">
              {tacticsResult}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
