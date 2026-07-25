import React, { useState } from 'react';
import { Player, PositionCategory, PlayerStatus, ClubSettings, SquadType, InjuryRecord } from '../types';
import { Users, Plus, Search, Filter, Edit3, Trash2, Eye, LayoutGrid, List, CheckCircle2, AlertTriangle, XCircle, Shield, Award, HeartPulse, UserPlus, X, Upload, Camera, Image as ImageIcon, Layers, Sparkles, Download, Printer, FileSpreadsheet, Stethoscope, Calendar, FileText, Check } from 'lucide-react';
import { exportPlayersToCSV, printFormattedReport } from '../lib/exportUtils';

interface PlayersViewProps {
  players: Player[];
  settings: ClubSettings;
  onAddPlayer: (player: Player) => void;
  onUpdatePlayer: (player: Player) => void;
  onDeletePlayer: (id: string) => void;
}

export const PlayersView: React.FC<PlayersViewProps> = ({
  players,
  settings,
  onAddPlayer,
  onUpdatePlayer,
  onDeletePlayer,
}) => {
  const isKm = settings.language === 'km';

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSquad, setSelectedSquad] = useState<string>('All');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState<Player | null>(null);
  const [viewingPlayer, setViewingPlayer] = useState<Player | null>(null);
  const [deletingPlayerId, setDeletingPlayerId] = useState<string | null>(null);

  // Injury & Medical Modal state
  const [isMedicalModalOpen, setIsMedicalModalOpen] = useState(false);
  const [selectedInjuryPlayer, setSelectedInjuryPlayer] = useState<Player | null>(null);
  const [injuryForm, setInjuryForm] = useState({
    injuryName: '',
    severity: 'Minor' as 'Minor' | 'Moderate' | 'Severe' | 'Critical',
    startDate: new Date().toISOString().slice(0, 10),
    expectedReturnDate: '',
    notes: '',
  });

  const handlePrintPlayersReport = () => {
    const headers = isKm
      ? ['លេខ', 'ឈ្មោះកីឡាករ', 'តំណែង', 'ឈុត', 'អាយុ', 'ស្ថានភាព', 'គ្រាប់បាល់', 'ពិន្ទុ']
      : ['#', 'Player Name', 'Pos', 'Squad', 'Age', 'Status', 'Goals', 'Rating'];

    const rows = players.map((p, idx) => [
      p.jerseyNumber || idx + 1,
      isKm ? p.nameKm || p.name : p.name,
      p.position,
      p.squadType || 'First Team',
      p.age,
      p.status,
      p.goals || 0,
      p.rating || 0,
    ]);

    printFormattedReport(
      isKm ? 'របាយការណ៍បញ្ជីកីឡាករសរុប' : 'Official Squad Player Report',
      isKm ? 'បញ្ជីឈ្មោះ និងស្ថិតិកីឡាករទាំងអស់ក្នុងក្លឹប' : 'Complete roster list and stats summary',
      headers,
      rows,
      settings
    );
  };

  // Default Preset Photos for easy selection
  const PRESET_PHOTOS = [
    'https://images.unsplash.com/photo-1543326727-cf6c39e8f84c?auto=format&fit=crop&w=400&q=80',
    'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=400&q=80',
    'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=400&q=80',
    'https://images.unsplash.com/photo-1526232761682-d26e03ac148e?auto=format&fit=crop&w=400&q=80',
    'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=400&q=80',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
  ];

  // Empty player form initial state
  const getInitialPlayerForm = (): Partial<Player> => ({
    name: '',
    nameKm: '',
    jerseyNumber: players.length + 1,
    position: 'ST',
    positionCategory: 'Forward',
    squadType: 'First Team',
    photo: PRESET_PHOTOS[0],
    age: 22,
    heightCm: 175,
    weightKg: 70,
    preferredFoot: 'ស្តាំ',
    nationality: 'Cambodia',
    nationalityKm: 'កម្ពុជា',
    status: 'Ready',
    marketValue: 100000,
    salaryMonthly: 2500,
    matchesPlayed: 0,
    goals: 0,
    assists: 0,
    yellowCards: 0,
    redCards: 0,
    rating: 7.5,
    stamina: 90,
    overallRating: 78,
    joinedDate: new Date().toISOString().split('T')[0],
    bioKm: '',
  });

  const [formData, setFormData] = useState<Partial<Player>>(getInitialPlayerForm());

  // Handle local image file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData((prev) => ({ ...prev, photo: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  // Filter logic
  const filteredPlayers = players.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.nameKm.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.jerseyNumber.toString().includes(searchQuery);

    const matchesCategory =
      selectedCategory === 'All' || p.positionCategory === selectedCategory;

    const matchesStatus =
      selectedStatus === 'All' || p.status === selectedStatus;

    const pSquad = p.squadType || 'First Team';
    let matchesSquad = selectedSquad === 'All';
    if (selectedSquad === 'First Team') {
      matchesSquad = pSquad === 'First Team';
    } else if (selectedSquad === 'B Team') {
      matchesSquad = pSquad === 'B Team';
    } else if (selectedSquad === 'Youth All') {
      matchesSquad = pSquad.startsWith('Youth') || pSquad === 'Youth Team';
    } else if (selectedSquad.startsWith('Youth U-')) {
      matchesSquad = pSquad === selectedSquad;
    } else if (selectedSquad === 'Youth Team') {
      matchesSquad = pSquad.startsWith('Youth') || pSquad === 'Youth Team';
    }

    return matchesSearch && matchesCategory && matchesStatus && matchesSquad;
  });

  // Squad counts
  const countFirstTeam = players.filter((p) => (!p.squadType || p.squadType === 'First Team')).length;
  const countBTeam = players.filter((p) => p.squadType === 'B Team').length;
  const countYouthTeam = players.filter((p) => (p.squadType?.startsWith('Youth') || p.squadType === 'Youth Team')).length;

  // Handle Form Submit
  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.nameKm) return;

    if (editingPlayer) {
      onUpdatePlayer({ ...editingPlayer, ...formData } as Player);
      setEditingPlayer(null);
    } else {
      const newPlayer: Player = {
        ...formData,
        id: 'p_' + Date.now(),
      } as Player;
      onAddPlayer(newPlayer);
      setIsAddModalOpen(false);
    }
    setFormData(getInitialPlayerForm());
  };

  // Open Edit Modal
  const handleOpenEdit = (player: Player) => {
    setEditingPlayer(player);
    setFormData({
      ...player,
      squadType: player.squadType || 'First Team',
    });
  };

  // Helper function for squad badge color & label
  const getSquadBadge = (squadType?: SquadType | string) => {
    const squad = squadType || 'First Team';
    if (squad === 'First Team') {
      return {
        label: isKm ? 'ឈុតធំ' : 'First Team',
        className: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
      };
    } else if (squad === 'B Team') {
      return {
        label: isKm ? 'ឈុត B' : 'B Team',
        className: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
      };
    } else if (squad.startsWith('Youth U-') || squad.includes('U-')) {
      const uLabel = squad.replace('Youth ', 'ឈុត ');
      return {
        label: isKm ? uLabel : squad,
        className: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
      };
    } else {
      return {
        label: isKm ? 'ឈុត U' : 'Youth Team',
        className: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
      };
    }
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header & Controls Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 p-6 rounded-3xl border border-slate-800 shadow-xl">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
            <Users className="w-6 h-6 text-emerald-400" />
            <span>{isKm ? 'គ្រប់គ្រងបញ្ជីកីឡាករ' : 'Player Management'}</span>
            <span className="px-3 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-bold border border-emerald-500/20">
              {filteredPlayers.length} / {players.length}
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            {isKm ? 'គ្រប់គ្រងឈុតធំ ឈុត B និងឈុត U • បញ្ចូល កែប្រែស្ថិតិ និងរូបភាពកីឡាករ' : 'Manage First Team, B Team & Youth Squad • Edit player stats and photo'}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Medical & Injury Log Button */}
          <button
            onClick={() => setIsMedicalModalOpen(true)}
            className="flex items-center space-x-1.5 px-3.5 py-2 bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 border border-rose-500/30 rounded-xl font-bold text-xs transition-all"
            title={isKm ? 'គ្រប់គ្រងរបួសកីឡាករ' : 'Medical & Injury Log'}
          >
            <Stethoscope className="w-4 h-4 text-rose-400" />
            <span>{isKm ? 'កំណត់ត្រារបួស' : 'Injuries'}</span>
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-rose-500 text-white font-extrabold">
              {players.filter(p => p.status === 'Injured').length}
            </span>
          </button>

          {/* Export Excel / CSV Button */}
          <button
            onClick={() => exportPlayersToCSV(players, settings)}
            className="flex items-center space-x-1.5 px-3.5 py-2 bg-slate-950 hover:bg-slate-800 text-emerald-400 border border-slate-800 rounded-xl font-bold text-xs transition-all"
            title={isKm ? 'នាំចេញជា CSV/Excel' : 'Export Excel / CSV'}
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            <span className="hidden sm:inline">{isKm ? 'នាំចេញ Excel' : 'Export Excel'}</span>
          </button>

          {/* Print PDF Report Button */}
          <button
            onClick={handlePrintPlayersReport}
            className="flex items-center space-x-1.5 px-3.5 py-2 bg-slate-950 hover:bg-slate-800 text-blue-400 border border-slate-800 rounded-xl font-bold text-xs transition-all"
            title={isKm ? 'បោះពុម្ភរបាយការណ៍ PDF' : 'Print PDF Report'}
          >
            <Printer className="w-4 h-4 text-blue-400" />
            <span className="hidden sm:inline">{isKm ? 'បោះពុម្ភ PDF' : 'Print PDF'}</span>
          </button>

          {/* View Mode Toggle */}
          <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'grid' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'text-slate-400 hover:text-white'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'list' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'text-slate-400 hover:text-white'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={() => {
              setFormData(getInitialPlayerForm());
              setIsAddModalOpen(true);
            }}
            className="flex items-center space-x-2 px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-emerald-500/10 transition-all hover:scale-105 active:scale-95"
          >
            <UserPlus className="w-4 h-4" />
            <span>{isKm ? 'បញ្ចូលកីឡាករថ្មី' : 'Add Player'}</span>
          </button>
        </div>
      </div>

      {/* Squad Team Selection Tabs */}
      <div className="bg-slate-900 p-2 rounded-2xl border border-slate-800 flex flex-wrap items-center gap-2">
        <button
          onClick={() => setSelectedSquad('All')}
          className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            selectedSquad === 'All'
              ? 'bg-emerald-500 text-slate-950 shadow-md'
              : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>{isKm ? 'គ្រប់ឈុត' : 'All'}</span>
          <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] bg-slate-900/50">
            {players.length}
          </span>
        </button>

        <button
          onClick={() => setSelectedSquad('First Team')}
          className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            selectedSquad === 'First Team'
              ? 'bg-emerald-500 text-slate-950 shadow-md'
              : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
          }`}
        >
          <Shield className="w-4 h-4 text-emerald-400" />
          <span>{isKm ? 'ឈុតធំ' : 'First Team'}</span>
          <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] bg-emerald-500/20 text-emerald-300">
            {countFirstTeam}
          </span>
        </button>

        <button
          onClick={() => setSelectedSquad('B Team')}
          className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            selectedSquad === 'B Team'
              ? 'bg-blue-500 text-white shadow-md'
              : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
          }`}
        >
          <Shield className="w-4 h-4 text-blue-400" />
          <span>{isKm ? 'ឈុត B' : 'B Team'}</span>
          <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] bg-blue-500/20 text-blue-300">
            {countBTeam}
          </span>
        </button>

        <button
          onClick={() => setSelectedSquad('Youth Team')}
          className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            selectedSquad === 'Youth Team' || selectedSquad.startsWith('Youth')
              ? 'bg-purple-500 text-white shadow-md'
              : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
          }`}
        >
          <Award className="w-4 h-4 text-purple-400" />
          <span>{isKm ? 'ឈុត U ទាំងអស់' : 'Youth (All U)'}</span>
          <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] bg-purple-500/20 text-purple-300">
            {countYouthTeam}
          </span>
        </button>

        {/* Specific Youth Age Category Select */}
        {settings.showYouthSquads !== false && (
          <div className="ml-auto flex items-center gap-1.5 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 text-xs">
            <span className="text-slate-400 font-semibold">{isKm ? 'តម្រងឈុត U៖' : 'U-Category:'}</span>
            <select
              value={selectedSquad.startsWith('Youth U-') ? selectedSquad : 'All'}
              onChange={(e) => {
                if (e.target.value === 'All') {
                  setSelectedSquad('Youth Team');
                } else {
                  setSelectedSquad(e.target.value);
                }
              }}
              className="bg-transparent text-purple-300 font-extrabold focus:outline-none cursor-pointer"
            >
              <option value="All" className="bg-slate-900 text-white">{isKm ? 'គ្រប់ U ទាំងអស់' : 'All Youth U'}</option>
              <option value="Youth U-15" className="bg-slate-900 text-white">ឈុត U-15</option>
              <option value="Youth U-17" className="bg-slate-900 text-white">ឈុត U-17</option>
              <option value="Youth U-18" className="bg-slate-900 text-white">ឈុត U-18</option>
              <option value="Youth U-19" className="bg-slate-900 text-white">ឈុត U-19</option>
              <option value="Youth U-21" className="bg-slate-900 text-white">ឈុត U-21</option>
              <option value="Youth U-23" className="bg-slate-900 text-white">ឈុត U-23</option>
            </select>
          </div>
        )}
      </div>

      {/* Filter and Search Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-900/60 p-4 rounded-2xl border border-slate-800/80">
        
        {/* Search Field */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder={isKm ? 'ស្វែងរកឈ្មោះ ឬលេខអាវ...' : 'Search name or jersey #...'}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* Position Category Filter */}
        <div>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs sm:text-sm text-slate-200 focus:outline-none focus:border-emerald-500"
          >
            <option value="All">{isKm ? 'គ្រប់តួនាទី (All Categories)' : 'All Positions'}</option>
            <option value="Goalkeeper">{isKm ? 'អ្នកចាំទី (Goalkeepers)' : 'Goalkeepers'}</option>
            <option value="Defender">{isKm ? 'ខ្សែការពារ (Defenders)' : 'Defenders'}</option>
            <option value="Midfielder">{isKm ? 'ខ្សែបម្រើ (Midfielders)' : 'Midfielders'}</option>
            <option value="Forward">{isKm ? 'ខ្សែប្រយុទ្ធ (Forwards)' : 'Forwards'}</option>
          </select>
        </div>

        {/* Status Filter */}
        <div>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs sm:text-sm text-slate-200 focus:outline-none focus:border-emerald-500"
          >
            <option value="All">{isKm ? 'គ្រប់ស្ថានភាព (All Statuses)' : 'All Statuses'}</option>
            <option value="Ready">{isKm ? 'ត្រៀមខ្លួន (Ready)' : 'Ready'}</option>
            <option value="Injured">{isKm ? 'មានរបួស (Injured)' : 'Injured'}</option>
            <option value="Suspended">{isKm ? 'ពិន័យព្យួរ (Suspended)' : 'Suspended'}</option>
            <option value="Benched">{isKm ? 'កីឡាករបម្រុង (Benched)' : 'Benched'}</option>
          </select>
        </div>

      </div>

      {/* Players Cards Grid / List View */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
          {filteredPlayers.map((player) => {
            const squadBadge = getSquadBadge(player.squadType);
            return (
              <div
                key={player.id}
                className="bg-slate-900 rounded-3xl border border-slate-800 overflow-hidden shadow-xl hover:border-slate-700 transition-all group flex flex-col justify-between"
              >
                {/* Card Top Banner with Photo & Jersey Number */}
                <div className="relative h-52 bg-slate-950 overflow-hidden">
                  <img
                    src={player.photo}
                    alt={player.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent" />
                  
                  {/* Jersey Number Badge */}
                  <div className="absolute top-3 left-3 bg-slate-900/90 backdrop-blur-md px-3 py-1 rounded-xl border border-slate-700 shadow-lg text-white font-black text-lg">
                    #{player.jerseyNumber}
                  </div>

                  {/* Squad & Status Badges */}
                  <div className="absolute top-3 right-3 flex flex-col items-end space-y-1">
                    {/* Squad Team Badge */}
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border backdrop-blur-md ${squadBadge.className}`}>
                      {squadBadge.label}
                    </span>

                    {/* Status Badge */}
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border backdrop-blur-md ${
                        player.status === 'Ready'
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                          : player.status === 'Injured'
                          ? 'bg-red-500/20 text-red-300 border-red-500/40'
                          : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                      }`}
                    >
                      {player.status === 'Ready'
                        ? isKm ? 'ត្រៀមខ្លួន' : 'Ready'
                        : player.status === 'Injured'
                        ? isKm ? 'មានរបួស' : 'Injured'
                        : isKm ? player.status : player.status}
                    </span>
                  </div>

                  {/* Overall Rating Pill */}
                  <div className="absolute bottom-3 right-3 bg-amber-400 text-slate-950 font-black text-xs px-2.5 py-1 rounded-lg shadow">
                    OVR {player.overallRating}
                  </div>
                </div>

                {/* Card Body Info */}
                <div className="p-4 space-y-3">
                  <div>
                    <h3 className="text-base font-extrabold text-white truncate">
                      {isKm ? player.nameKm : player.name}
                    </h3>
                    <p className="text-xs text-emerald-400 font-semibold flex items-center gap-1.5 mt-0.5">
                      <Shield className="w-3.5 h-3.5" />
                      <span>{player.position}</span>
                      <span className="text-slate-500">•</span>
                      <span className="text-slate-400">{isKm ? player.nationalityKm : player.nationality}</span>
                    </p>
                  </div>

                  {/* Performance Stats Grid */}
                  <div className="grid grid-cols-3 gap-2 bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80 text-center text-xs">
                    <div>
                      <div className="text-[10px] text-slate-400 uppercase font-semibold">{isKm ? 'ប្រកួត' : 'Apps'}</div>
                      <div className="text-sm font-bold text-slate-200">{player.matchesPlayed}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400 uppercase font-semibold">{isKm ? 'ស៊ុត' : 'Goals'}</div>
                      <div className="text-sm font-bold text-emerald-400">{player.goals}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400 uppercase font-semibold">{isKm ? 'បញ្ជូន' : 'Assists'}</div>
                      <div className="text-sm font-bold text-blue-400">{player.assists}</div>
                    </div>
                  </div>

                  {/* Financial Market Value & Salary */}
                  {settings.showSalaryAndMarketValue !== false && (
                    <div className="flex items-center justify-between text-[11px] bg-slate-950/40 px-2.5 py-1.5 rounded-xl border border-slate-800/50">
                      <span className="text-slate-400 font-medium">
                        {isKm ? 'តម្លៃខ្លួន៖' : 'Val:'} <strong className="text-emerald-400 font-bold">${(player.marketValue || 0).toLocaleString()}</strong>
                      </span>
                      <span className="text-slate-400 font-medium">
                        {isKm ? 'ប្រាក់ខែ៖' : 'Sal:'} <strong className="text-blue-400 font-bold">${(player.salaryMonthly || 0).toLocaleString()}</strong>
                      </span>
                    </div>
                  )}

                  {/* Stamina Bar */}
                  <div>
                    <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                      <span>{isKm ? 'កម្លាំង Stamina' : 'Stamina'}</span>
                      <span className="font-bold text-slate-200">{player.stamina}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full"
                        style={{ width: `${player.stamina}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="p-3 bg-slate-950/80 border-t border-slate-800/80 flex items-center justify-between">
                  <button
                    onClick={() => setViewingPlayer(player)}
                    className="p-2 text-slate-400 hover:text-emerald-400 hover:bg-slate-800 rounded-lg transition-colors"
                    title={isKm ? 'មើលព័ត៌មានលម្អិត' : 'View Profile'}
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleOpenEdit(player)}
                    className="p-2 text-slate-400 hover:text-amber-400 hover:bg-slate-800 rounded-lg transition-colors"
                    title={isKm ? 'កែប្រែ' : 'Edit'}
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setDeletingPlayerId(player.id)}
                    className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-lg transition-colors"
                    title={isKm ? 'លុប' : 'Delete'}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* List View */
        <div className="bg-slate-900 rounded-3xl border border-slate-800 overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm text-slate-300">
              <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800">
                <tr>
                  <th className="p-4">#</th>
                  <th className="p-4">{isKm ? 'កីឡាករ' : 'Player'}</th>
                  <th className="p-4">{isKm ? 'ក្រុមឈុត' : 'Squad'}</th>
                  <th className="p-4">{isKm ? 'តួនាទី' : 'Position'}</th>
                  <th className="p-4">{isKm ? 'ស្ថានភាព' : 'Status'}</th>
                  <th className="p-4 text-center">{isKm ? 'ការប្រកួត' : 'Matches'}</th>
                  <th className="p-4 text-center">{isKm ? 'ស៊ុតបញ្ចូលទី' : 'Goals'}</th>
                  <th className="p-4 text-center">{isKm ? 'បញ្ជូនបាល់' : 'Assists'}</th>
                  <th className="p-4 text-center">{isKm ? 'ពិន្ទុ' : 'Rating'}</th>
                  <th className="p-4 text-right">{isKm ? 'សកម្មភាព' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {filteredPlayers.map((player) => {
                  const squadBadge = getSquadBadge(player.squadType);
                  return (
                    <tr key={player.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="p-4 font-bold text-slate-200">#{player.jerseyNumber}</td>
                      <td className="p-4">
                        <div className="flex items-center space-x-3">
                          <img
                            src={player.photo}
                            alt={player.name}
                            className="w-10 h-10 rounded-full object-cover ring-1 ring-slate-700"
                          />
                          <div>
                            <div className="font-bold text-white">
                              {isKm ? player.nameKm : player.name}
                            </div>
                            <div className="text-[11px] text-slate-400">
                              {player.age} yrs • {isKm ? player.nationalityKm : player.nationality}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${squadBadge.className}`}>
                          {squadBadge.label}
                        </span>
                      </td>
                      <td className="p-4 font-semibold text-emerald-400">{player.position}</td>
                      <td className="p-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            player.status === 'Ready'
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : player.status === 'Injured'
                              ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                              : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                          }`}
                        >
                          {isKm ? player.status : player.status}
                        </span>
                      </td>
                      <td className="p-4 text-center font-bold text-slate-200">{player.matchesPlayed}</td>
                      <td className="p-4 text-center font-extrabold text-emerald-400">{player.goals}</td>
                      <td className="p-4 text-center font-extrabold text-blue-400">{player.assists}</td>
                      <td className="p-4 text-center font-bold text-amber-400">{player.rating}</td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => setViewingPlayer(player)}
                            className="p-1.5 text-slate-400 hover:text-emerald-400 rounded-lg hover:bg-slate-800"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleOpenEdit(player)}
                            className="p-1.5 text-slate-400 hover:text-amber-400 rounded-lg hover:bg-slate-800"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeletingPlayerId(player.id)}
                            className="p-1.5 text-slate-400 hover:text-red-400 rounded-lg hover:bg-slate-800"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Player Modal */}
      {(isAddModalOpen || editingPlayer) && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl space-y-6 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-emerald-400" />
                <span>
                  {editingPlayer
                    ? isKm ? 'កែប្រែទិន្នន័យកីឡាករ' : 'Edit Player Profile'
                    : isKm ? 'បញ្ចូលកីឡាករថ្មី' : 'Add New Player'}
                </span>
              </h3>
              <button
                onClick={() => {
                  setIsAddModalOpen(false);
                  setEditingPlayer(null);
                }}
                className="text-slate-400 hover:text-white p-2 rounded-full hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitForm} className="space-y-6 text-xs sm:text-sm">
              
              {/* Basic Details */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                  <Shield className="w-4 h-4" />
                  <span>{isKm ? 'ព័ត៌មានផ្ទាល់ខ្លួន និងតួនាទី' : 'Personal & Role Info'}</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">
                      {isKm ? 'ឈ្មោះជាភាសាអង់គ្លេស' : 'English Name'} *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name || ''}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500"
                      placeholder="e.g. Chan Vathanaka"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">
                      {isKm ? 'ឈ្មោះជាភាសាខ្មែរ' : 'Khmer Name'} *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.nameKm || ''}
                      onChange={(e) => setFormData({ ...formData, nameKm: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500"
                      placeholder="ឧទាហរណ៍៖ ចាន់ វឌ្ឍនាកា"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">
                      {isKm ? 'លេខអាវ (Jersey #)' : 'Jersey Number'} *
                    </label>
                    <input
                      type="number"
                      required
                      value={formData.jerseyNumber ?? 10}
                      onChange={(e) => setFormData({ ...formData, jerseyNumber: parseInt(e.target.value) || 1 })}
                      className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">
                      {isKm ? 'ក្រុមឈុត' : 'Squad Team'} *
                    </label>
                    <select
                      value={formData.squadType || 'First Team'}
                      onChange={(e) => setFormData({ ...formData, squadType: e.target.value as SquadType })}
                      className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500 font-bold"
                    >
                      <option value="First Team">ឈុតធំ (First Team)</option>
                      <option value="B Team">ឈុត B (Reserves)</option>
                      <option value="Youth U-15">ឈុត U-15 (Youth Under 15)</option>
                      <option value="Youth U-17">ឈុត U-17 (Youth Under 17)</option>
                      <option value="Youth U-18">ឈុត U-18 (Youth Under 18)</option>
                      <option value="Youth U-19">ឈុត U-19 (Youth Under 19)</option>
                      <option value="Youth U-21">ឈុត U-21 (Youth Under 21)</option>
                      <option value="Youth U-23">ឈុត U-23 (Youth Under 23)</option>
                      <option value="Youth Team">ឈុត U ទូទៅ (Youth Team)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">
                      {isKm ? 'តួនាទីលេង' : 'Position Code'}
                    </label>
                    <select
                      value={formData.position || 'ST'}
                      onChange={(e) => setFormData({ ...formData, position: e.target.value as any })}
                      className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500"
                    >
                      <option value="GK">GK - អ្នកចាំទី</option>
                      <option value="CB">CB - ខ្សែការពារកណ្តាល</option>
                      <option value="LB">LB - ខ្សែការពារឆ្វេង</option>
                      <option value="RB">RB - ខ្សែការពារស្តាំ</option>
                      <option value="CDM">CDM - ខ្សែបម្រើការពារ</option>
                      <option value="CM">CM - ខ្សែបម្រើកណ្តាល</option>
                      <option value="CAM">CAM - ខ្សែបម្រើប្រយុទ្ធ</option>
                      <option value="LW">LW - ខ្សែប្រយុទ្ធស្លាបឆ្វេង</option>
                      <option value="RW">RW - ខ្សែប្រយុទ្ធស្លាបស្តាំ</option>
                      <option value="ST">ST - ខ្សែប្រយុទ្ធកណ្តាល</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">
                      {isKm ? 'ប្រភេទទួនាទី' : 'Position Category'}
                    </label>
                    <select
                      value={formData.positionCategory || 'Forward'}
                      onChange={(e) => setFormData({ ...formData, positionCategory: e.target.value as any })}
                      className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500"
                    >
                      <option value="Goalkeeper">Goalkeeper - អ្នកចាំទី</option>
                      <option value="Defender">Defender - ខ្សែការពារ</option>
                      <option value="Midfielder">Midfielder - ខ្សែបម្រើ</option>
                      <option value="Forward">Forward - ខ្សែប្រយុទ្ធ</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">
                      {isKm ? 'ស្ថានភាពកីឡាករ' : 'Player Status'}
                    </label>
                    <select
                      value={formData.status || 'Ready'}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                      className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500"
                    >
                      <option value="Ready">Ready - ត្រៀមខ្លួន</option>
                      <option value="Injured">Injured - មានរបួស</option>
                      <option value="Suspended">Suspended - ពិន័យព្យួរ</option>
                      <option value="Benched">Benched - កីឡាករបម្រុង</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">
                      {isKm ? 'អាយុ' : 'Age'}
                    </label>
                    <input
                      type="number"
                      value={formData.age ?? 22}
                      onChange={(e) => setFormData({ ...formData, age: parseInt(e.target.value) || 18 })}
                      className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">
                      {isKm ? 'កម្ពស់ (cm)' : 'Height (cm)'}
                    </label>
                    <input
                      type="number"
                      value={formData.heightCm ?? 175}
                      onChange={(e) => setFormData({ ...formData, heightCm: parseInt(e.target.value) || 170 })}
                      className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Match Statistics Editable Section */}
              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                  <Award className="w-4 h-4" />
                  <span>{isKm ? 'កែប្រែស្ថិតិការប្រកួត (Match Performance Stats)' : 'Performance Stats'}</span>
                </h4>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-slate-300 text-xs font-semibold mb-1">
                      {isKm ? 'ចំនួនការប្រកួត (Apps)' : 'Matches Played'}
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.matchesPlayed ?? 0}
                      onChange={(e) => setFormData({ ...formData, matchesPlayed: parseInt(e.target.value) || 0 })}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white font-bold text-center focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-emerald-400 text-xs font-semibold mb-1">
                      {isKm ? 'ស៊ុតបញ្ចូលទី (Goals)' : 'Goals Scored'}
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.goals ?? 0}
                      onChange={(e) => setFormData({ ...formData, goals: parseInt(e.target.value) || 0 })}
                      className="w-full px-3 py-2 bg-slate-900 border border-emerald-500/50 rounded-xl text-emerald-400 font-extrabold text-center focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-blue-400 text-xs font-semibold mb-1">
                      {isKm ? 'បញ្ជូនបាល់ (Assists)' : 'Assists'}
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.assists ?? 0}
                      onChange={(e) => setFormData({ ...formData, assists: parseInt(e.target.value) || 0 })}
                      className="w-full px-3 py-2 bg-slate-900 border border-blue-500/50 rounded-xl text-blue-400 font-extrabold text-center focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-amber-400 text-xs font-semibold mb-1">
                      {isKm ? 'ពិន្ទុមធ្យម (Rating)' : 'Rating (0-10)'}
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="10"
                      value={formData.rating ?? 7.5}
                      onChange={(e) => setFormData({ ...formData, rating: parseFloat(e.target.value) || 7.0 })}
                      className="w-full px-3 py-2 bg-slate-900 border border-amber-500/50 rounded-xl text-amber-400 font-bold text-center focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 pt-2">
                  <div>
                    <label className="block text-slate-300 text-xs font-semibold mb-1">
                      {isKm ? 'សមត្ថភាពសរុប (Overall 50-99)' : 'Overall Rating (50-99)'}
                    </label>
                    <input
                      type="number"
                      min="50"
                      max="99"
                      value={formData.overallRating ?? 80}
                      onChange={(e) => setFormData({ ...formData, overallRating: parseInt(e.target.value) || 75 })}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white font-bold text-center focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 text-xs font-semibold mb-1">
                      {isKm ? 'កម្លាំង (Stamina %)' : 'Stamina %'}
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={formData.stamina ?? 90}
                      onChange={(e) => setFormData({ ...formData, stamina: parseInt(e.target.value) || 90 })}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white font-bold text-center focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 text-xs font-semibold mb-1">
                      {isKm ? 'កាតលឿង' : 'Yellow Cards'}
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.yellowCards ?? 0}
                      onChange={(e) => setFormData({ ...formData, yellowCards: parseInt(e.target.value) || 0 })}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-amber-300 font-bold text-center focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Photo Upload Section */}
              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4" />
                  <span>{isKm ? 'រូបភាពកីឡាករ (Upload Photo)' : 'Player Photo'}</span>
                </h4>

                <div className="flex flex-col sm:flex-row items-center gap-4">
                  {/* Photo Preview */}
                  <div className="relative w-24 h-24 rounded-2xl overflow-hidden border-2 border-slate-700 bg-slate-900 flex-shrink-0">
                    {formData.photo ? (
                      <img src={formData.photo} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-slate-500">
                        <Camera className="w-8 h-8" />
                      </div>
                    )}
                  </div>

                  <div className="space-y-2 flex-1 w-full">
                    {/* File Upload Input */}
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">
                        {isKm ? 'ផ្ទុកឡើងរូបភាពពីម៉ាស៊ីន (Upload Image File)' : 'Upload from device'}
                      </label>
                      <label className="flex items-center justify-center space-x-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-emerald-500 rounded-xl cursor-pointer text-xs text-slate-200 transition-all">
                        <Upload className="w-4 h-4 text-emerald-400" />
                        <span>{isKm ? 'ជ្រើសរើសរូបភាព (Choose File)...' : 'Select Photo File'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileUpload}
                          className="hidden"
                        />
                      </label>
                    </div>

                    {/* Or Image URL */}
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">
                        {isKm ? 'ឬបញ្ចូលតំណភ្ជាប់រូបភាព (Image URL)' : 'Or Image URL'}
                      </label>
                      <input
                        type="url"
                        value={formData.photo || ''}
                        onChange={(e) => setFormData({ ...formData, photo: e.target.value })}
                        className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                        placeholder="https://..."
                      />
                    </div>
                  </div>
                </div>

                {/* Preset Photos Selector */}
                <div className="pt-2 border-t border-slate-900">
                  <label className="block text-xs text-slate-400 mb-2">
                    {isKm ? 'ឬជ្រើសរើសរូបភាពគំរូរហ័ស (Preset Photos)' : 'Or select preset photo:'}
                  </label>
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {PRESET_PHOTOS.map((url, idx) => (
                      <img
                        key={idx}
                        src={url}
                        alt="Preset"
                        onClick={() => setFormData({ ...formData, photo: url })}
                        className={`w-12 h-12 rounded-xl object-cover cursor-pointer border-2 transition-transform hover:scale-105 ${
                          formData.photo === url ? 'border-emerald-400 scale-105' : 'border-slate-800'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Submit */}
              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddModalOpen(false);
                    setEditingPlayer(null);
                  }}
                  className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-full text-xs transition-all"
                >
                  {isKm ? 'បោះបង់' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-full shadow-lg shadow-emerald-500/10 transition-all hover:scale-105 active:scale-95"
                >
                  {editingPlayer
                    ? isKm ? 'រក្សាទុកការកែប្រែ' : 'Update Player'
                    : isKm ? 'បញ្ចូលកីឡាករ' : 'Save Player'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Viewing Player Details Modal */}
      {viewingPlayer && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl">
            <div className="relative h-56 bg-slate-950">
              <img src={viewingPlayer.photo} alt={viewingPlayer.name} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent" />
              <button
                onClick={() => setViewingPlayer(null)}
                className="absolute top-3 right-3 p-2 bg-slate-900/80 text-white rounded-full hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="absolute bottom-3 left-4">
                <div className="flex items-center space-x-2 mb-1">
                  <span className="px-2.5 py-0.5 rounded-md bg-emerald-500 text-slate-950 font-black text-xs">
                    #{viewingPlayer.jerseyNumber}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-md bg-slate-800 text-emerald-400 font-bold text-xs border border-slate-700">
                    {getSquadBadge(viewingPlayer.squadType).label}
                  </span>
                </div>
                <h3 className="text-xl font-black text-white">
                  {isKm ? viewingPlayer.nameKm : viewingPlayer.name}
                </h3>
              </div>
            </div>

            <div className="p-6 space-y-4 text-xs sm:text-sm text-slate-300">
              <div className="grid grid-cols-2 gap-3 bg-slate-950 p-4 rounded-2xl border border-slate-800/80">
                <div>
                  <span className="text-slate-500 text-[11px] block">{isKm ? 'តួនាទី' : 'Position'}</span>
                  <span className="font-bold text-emerald-400">{viewingPlayer.position} ({viewingPlayer.positionCategory})</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px] block">{isKm ? 'សញ្ជាតិ' : 'Nationality'}</span>
                  <span className="font-bold text-white">{isKm ? viewingPlayer.nationalityKm : viewingPlayer.nationality}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px] block">{isKm ? 'អាយុ / កម្ពស់' : 'Age / Height'}</span>
                  <span className="font-bold text-white">{viewingPlayer.age} ឆ្នាំ • {viewingPlayer.heightCm} cm</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px] block">{isKm ? 'ជើងជំនាញ' : 'Preferred Foot'}</span>
                  <span className="font-bold text-amber-400">{viewingPlayer.preferredFoot}</span>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-white mb-2">{isKm ? 'ស្ថិតិការប្រកួតរដូវកាលនេះ' : 'Season Performance Stats'}</h4>
                <div className="grid grid-cols-4 gap-2 text-center">
                  <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800">
                    <div className="text-[10px] text-slate-500">{isKm ? 'ប្រកួត' : 'Apps'}</div>
                    <div className="font-extrabold text-white text-base">{viewingPlayer.matchesPlayed}</div>
                  </div>
                  <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800">
                    <div className="text-[10px] text-slate-500">{isKm ? 'ស៊ុតបញ្ចូលទី' : 'Goals'}</div>
                    <div className="font-extrabold text-emerald-400 text-base">{viewingPlayer.goals}</div>
                  </div>
                  <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800">
                    <div className="text-[10px] text-slate-500">{isKm ? 'បញ្ជូនបាល់' : 'Assists'}</div>
                    <div className="font-extrabold text-blue-400 text-base">{viewingPlayer.assists}</div>
                  </div>
                  <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800">
                    <div className="text-[10px] text-slate-500">{isKm ? 'ពិន្ទុមធ្យម' : 'Avg Rating'}</div>
                    <div className="font-extrabold text-amber-400 text-base">{viewingPlayer.rating}</div>
                  </div>
                </div>
              </div>

              {settings.showSalaryAndMarketValue !== false && (
                <div className="grid grid-cols-2 gap-3 bg-slate-950 p-3.5 rounded-2xl border border-slate-800/80">
                  <div>
                    <span className="text-slate-500 text-[11px] block">{isKm ? 'តម្លៃខ្លួនទីផ្សារ' : 'Market Value'}</span>
                    <span className="font-extrabold text-emerald-400 text-sm">${(viewingPlayer.marketValue || 0).toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[11px] block">{isKm ? 'ប្រាក់ខែប្រចាំខែ' : 'Monthly Salary'}</span>
                    <span className="font-extrabold text-blue-400 text-sm">${(viewingPlayer.salaryMonthly || 0).toLocaleString()}</span>
                  </div>
                </div>
              )}

              {viewingPlayer.bioKm && (
                <p className="italic text-slate-400 bg-slate-950/40 p-3.5 rounded-2xl border border-slate-800/50">
                  "{viewingPlayer.bioKm}"
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Injury & Medical Management Modal */}
      {isMedicalModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl relative space-y-6 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsMedicalModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-full bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3 border-b border-slate-800 pb-4">
              <div className="p-3 bg-rose-500/20 text-rose-400 rounded-2xl border border-rose-500/30">
                <Stethoscope className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">
                  {isKm ? 'មជ្ឈមណ្ឌលវេជ្ជសាស្ត្រ និងកំណត់ត្រារបួសកីឡាករ' : 'Medical & Player Injury Tracker'}
                </h3>
                <p className="text-xs text-slate-400">
                  {isKm ? 'តាមដាន របាយការណ៍ និងស្ថានភាពព្យាបាលកីឡាករមានរបួស' : 'Track, record, and resolve player medical conditions'}
                </p>
              </div>
            </div>

            {/* Currently Injured Players Section */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
                <span>{isKm ? 'បញ្ជីកីឡាករកំពុងមានរបួស (Injured Roster)' : 'Currently Injured Players'}</span>
                <span className="text-rose-400 font-extrabold">{players.filter(p => p.status === 'Injured').length} {isKm ? 'នាក់' : 'players'}</span>
              </h4>

              {players.filter(p => p.status === 'Injured').length === 0 ? (
                <div className="text-center py-6 bg-slate-950/50 rounded-2xl border border-slate-800/80 text-slate-400 text-xs">
                  <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
                  <p className="font-semibold text-emerald-400">{isKm ? 'គ្មានកីឡាករមានរបួសទេ! សមាជិកទាំងអស់មានកាយសម្បទារឹងមាំ។' : 'No injured players! Full squad is healthy.'}</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {players.filter(p => p.status === 'Injured').map(player => (
                    <div key={player.id} className="flex items-center justify-between bg-slate-950 p-3 rounded-2xl border border-slate-800">
                      <div className="flex items-center space-x-3">
                        <img src={player.photo} alt={player.name} className="w-10 h-10 rounded-xl object-cover ring-2 ring-rose-500/40" />
                        <div>
                          <div className="text-sm font-bold text-white flex items-center gap-2">
                            <span>#{player.jerseyNumber} {isKm ? player.nameKm || player.name : player.name}</span>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 font-bold border border-rose-500/30">
                              {player.position}
                            </span>
                          </div>
                          <p className="text-[11px] text-rose-400 font-medium">
                            {player.currentInjury ? player.currentInjury.injuryName : (isKm ? 'របួសសាច់ដុំ/កជើង' : 'Muscle / Joint Injury')}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          const updated = {
                            ...player,
                            status: 'Ready' as PlayerStatus,
                            currentInjury: undefined,
                          };
                          onUpdatePlayer(updated);
                        }}
                        className="flex items-center space-x-1 px-3 py-1.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/40 rounded-xl font-bold text-xs transition-all"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{isKm ? 'ជាសះស្បើយ' : 'Mark Recovered'}</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Add Injury Form */}
            <div className="bg-slate-950 p-4 sm:p-5 rounded-2xl border border-slate-800 space-y-4">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Plus className="w-4 h-4 text-emerald-400" />
                <span>{isKm ? 'ចុះឈ្មោះ ឬកត់ត្រារបួសថ្មី' : 'Record New Injury'}</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1 font-semibold">{isKm ? 'ជ្រើសរើសកីឡាករ' : 'Select Player'}</label>
                  <select
                    value={selectedInjuryPlayer?.id || ''}
                    onChange={(e) => {
                      const p = players.find(x => x.id === e.target.value) || null;
                      setSelectedInjuryPlayer(p);
                    }}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white font-bold"
                  >
                    <option value="">{isKm ? '-- ជ្រើសរើសកីឡាករ --' : '-- Select Player --'}</option>
                    {players.map(p => (
                      <option key={p.id} value={p.id}>
                        #{p.jerseyNumber} {isKm ? p.nameKm || p.name : p.name} ({p.position})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1 font-semibold">{isKm ? 'ប្រភេទរបួស (Injury Name)' : 'Injury Type'}</label>
                  <input
                    type="text"
                    value={injuryForm.injuryName}
                    onChange={(e) => setInjuryForm({ ...injuryForm, injuryName: e.target.value })}
                    placeholder={isKm ? 'ឧ. គ្រេចកជើង, ដាច់សរសៃពួរ' : 'e.g. Ankle Sprain, Hamstring'}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white font-medium"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1 font-semibold">{isKm ? 'កម្រិតធ្ងន់ធ្ងរ' : 'Severity'}</label>
                  <select
                    value={injuryForm.severity}
                    onChange={(e) => setInjuryForm({ ...injuryForm, severity: e.target.value as any })}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white font-bold"
                  >
                    <option value="Minor">{isKm ? 'ស្រាល (Minor)' : 'Minor'}</option>
                    <option value="Moderate">{isKm ? 'មធ្យម (Moderate)' : 'Moderate'}</option>
                    <option value="Severe">{isKm ? 'ធ្ងន់ធ្ងរ (Severe)' : 'Severe'}</option>
                    <option value="Critical">{isKm ? 'ធ្ងន់ធ្ងរបំផុត (Critical)' : 'Critical'}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1 font-semibold">{isKm ? 'ថ្ងៃរំពឹងថានឹងជាសះស្បើយ' : 'Expected Return Date'}</label>
                  <input
                    type="date"
                    value={injuryForm.expectedReturnDate}
                    onChange={(e) => setInjuryForm({ ...injuryForm, expectedReturnDate: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white font-medium"
                  />
                </div>
              </div>

              <button
                disabled={!selectedInjuryPlayer || !injuryForm.injuryName}
                onClick={() => {
                  if (!selectedInjuryPlayer) return;

                  const newRecord: InjuryRecord = {
                    id: 'inj_' + Date.now(),
                    injuryName: injuryForm.injuryName,
                    startDate: injuryForm.startDate,
                    expectedReturnDate: injuryForm.expectedReturnDate || new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
                    severity: injuryForm.severity,
                    status: 'Active',
                  };

                  const updatedPlayer: Player = {
                    ...selectedInjuryPlayer,
                    status: 'Injured',
                    currentInjury: newRecord,
                    injuryLog: [...(selectedInjuryPlayer.injuryLog || []), newRecord],
                  };

                  onUpdatePlayer(updatedPlayer);
                  setSelectedInjuryPlayer(null);
                  setInjuryForm({ injuryName: '', severity: 'Minor', startDate: new Date().toISOString().slice(0, 10), expectedReturnDate: '', notes: '' });
                }}
                className="w-full py-2.5 bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-lg transition-all text-center"
              >
                {isKm ? 'រក្សាទុក និងប្តូរស្ថានភាពកីឡាករទៅ "Injured"' : 'Record Injury & Update Player Status'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingPlayerId && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-sm w-full p-6 text-center shadow-2xl space-y-4">
            <div className="w-12 h-12 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white">
              {isKm ? 'តើអ្នកពិតជាចង់លុបកីឡាករនេះមែនទេ?' : 'Confirm Delete Player?'}
            </h3>
            <p className="text-xs text-slate-400">
              {isKm ? 'ទិន្នន័យកីឡាករនឹងត្រូវលុបចេញពីប្រព័ន្ធភ្លាមៗ។' : 'This action cannot be undone.'}
            </p>
            <div className="flex items-center justify-center space-x-3 pt-2">
              <button
                onClick={() => setDeletingPlayerId(null)}
                className="px-5 py-2.5 bg-slate-800 text-slate-300 font-bold text-xs rounded-full"
              >
                {isKm ? 'បោះបង់' : 'Cancel'}
              </button>
              <button
                onClick={() => {
                  onDeletePlayer(deletingPlayerId);
                  setDeletingPlayerId(null);
                }}
                className="px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-full shadow-lg shadow-red-600/30"
              >
                {isKm ? 'យល់ព្រមលុប' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
