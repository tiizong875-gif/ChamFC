import React, { useState } from 'react';
import { TrainingSession, Player, AttendanceStatus, PlayerAttendanceRecord, ClubSettings, SquadType } from '../types';
import { Calendar, Clock, MapPin, UserX, CheckCircle2, XCircle, AlertTriangle, UserCheck, Plus, Search, Filter, Edit3, Trash2, X, Dumbbell, Shield, Award, ClipboardCheck, AlertCircle, FileText, Printer, FileSpreadsheet } from 'lucide-react';
import { exportAttendanceToCSV, printFormattedReport } from '../lib/exportUtils';

interface TrainingViewProps {
  sessions: TrainingSession[];
  players: Player[];
  settings: ClubSettings;
  onAddSession: (session: TrainingSession) => void;
  onUpdateSession: (session: TrainingSession) => void;
  onDeleteSession: (id: string) => void;
}

export const TrainingView: React.FC<TrainingViewProps> = ({
  sessions,
  players,
  settings,
  onAddSession,
  onUpdateSession,
  onDeleteSession,
}) => {
  const isKm = settings.language === 'km';

  // Navigation tab: 'sessions' | 'absentees'
  const [activeTab, setActiveTab] = useState<'sessions' | 'absentees'>('sessions');

  // Search & Filters for Session List
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSquadTarget, setSelectedSquadTarget] = useState<string>('All');

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [activeAttendanceSession, setActiveAttendanceSession] = useState<TrainingSession | null>(null);
  const [deletingSessionId, setDeletingSessionId] = useState<string | null>(null);

  // New Session Form State
  const [newSessionData, setNewSessionData] = useState<Partial<TrainingSession>>({
    titleKm: 'ការហ្វឹកហាត់កាយសម្បទា និងយុទ្ធសាស្ត្រ',
    title: 'Fitness & Tactical Training',
    sessionDate: new Date().toISOString().split('T')[0],
    sessionTime: '08:00',
    locationKm: 'ទីលានហ្វឹកហាត់ A',
    location: 'Training Pitch A',
    coachName: isKm ? settings.managerNameKm : settings.managerName,
    focusTopic: 'សមយុទ្ធប្រយុទ្ធ និងប៉ះបាល់លឿន',
    squadTypeTarget: 'All',
    notesKm: '',
  });

  // Calculate High Level Metrics
  const totalSessions = sessions.length;

  let totalPresentCount = 0;
  let totalAbsentCount = 0;
  let totalExcusedCount = 0;
  let totalLateCount = 0;
  let totalRecordsCount = 0;

  sessions.forEach((s) => {
    s.attendance.forEach((a) => {
      totalRecordsCount++;
      if (a.status === 'Present') totalPresentCount++;
      else if (a.status === 'Absent') totalAbsentCount++;
      else if (a.status === 'Excused') totalExcusedCount++;
      else if (a.status === 'Late') totalLateCount++;
    });
  });

  const overallAttendanceRate = totalRecordsCount > 0
    ? Math.round(((totalPresentCount + totalLateCount) / totalRecordsCount) * 100)
    : 100;

  // Filter Sessions
  const filteredSessions = sessions.filter((s) => {
    const matchesSearch =
      s.titleKm.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.focusTopic.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.locationKm.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesSquad =
      selectedSquadTarget === 'All' ||
      s.squadTypeTarget === 'All' ||
      s.squadTypeTarget === selectedSquadTarget;

    return matchesSearch && matchesSquad;
  });

  // Handle create new session
  const handleCreateSession = (e: React.FormEvent) => {
    e.preventDefault();
    const id = `ts_${Date.now()}`;
    
    // Auto populate attendance for target players
    const targetSquad = newSessionData.squadTypeTarget || 'All';
    const targetPlayers = players.filter((p) => {
      if (targetSquad === 'All') return true;
      if (p.squadType === targetSquad) return true;
      if (targetSquad.startsWith('Youth') && p.squadType?.startsWith('Youth')) return true;
      return false;
    });

    const initialAttendance: PlayerAttendanceRecord[] = targetPlayers.map((p) => ({
      playerId: p.id,
      playerName: p.name,
      playerNameKm: p.nameKm,
      status: p.status === 'Injured' ? 'Injured' : 'Present',
      reason: p.status === 'Injured' ? 'មានរបួសស្រាប់' : '',
    }));

    const sessionToAdd: TrainingSession = {
      id,
      title: newSessionData.title || 'Training Session',
      titleKm: newSessionData.titleKm || 'វគ្គហ្វឹកហាត់',
      sessionDate: newSessionData.sessionDate || new Date().toISOString().split('T')[0],
      sessionTime: newSessionData.sessionTime || '08:00',
      location: newSessionData.location || 'Training Pitch',
      locationKm: newSessionData.locationKm || 'ទីលានហ្វឹកហាត់',
      coachName: newSessionData.coachName || settings.managerNameKm,
      focusTopic: newSessionData.focusTopic || 'សមយុទ្ធទូទៅ',
      squadTypeTarget: targetSquad,
      notesKm: newSessionData.notesKm || '',
      attendance: initialAttendance,
    };

    onAddSession(sessionToAdd);
    setIsAddModalOpen(false);
    // Open attendance modal directly so user can review/edit status
    setActiveAttendanceSession(sessionToAdd);
  };

  // Absentees aggregate stats per player
  const playerAbsenceStats = players.map((p) => {
    let unexcusedAbsences = 0;
    let excusedAbsences = 0;
    let lateCount = 0;
    let totalPresent = 0;
    let totalSessionAttended = 0;
    const absenceLogs: { date: string; sessionTitle: string; status: AttendanceStatus; reason?: string }[] = [];

    sessions.forEach((s) => {
      const record = s.attendance.find((a) => a.playerId === p.id);
      if (record) {
        totalSessionAttended++;
        if (record.status === 'Absent') {
          unexcusedAbsences++;
          absenceLogs.push({ date: s.sessionDate, sessionTitle: s.titleKm, status: 'Absent', reason: record.reason });
        } else if (record.status === 'Excused') {
          excusedAbsences++;
          absenceLogs.push({ date: s.sessionDate, sessionTitle: s.titleKm, status: 'Excused', reason: record.reason });
        } else if (record.status === 'Late') {
          lateCount++;
          absenceLogs.push({ date: s.sessionDate, sessionTitle: s.titleKm, status: 'Late', reason: record.reason });
        } else if (record.status === 'Present') {
          totalPresent++;
        }
      }
    });

    const attendanceRate = totalSessionAttended > 0
      ? Math.round(((totalPresent + lateCount) / totalSessionAttended) * 100)
      : 100;

    return {
      player: p,
      unexcusedAbsences,
      excusedAbsences,
      lateCount,
      totalPresent,
      totalSessionAttended,
      attendanceRate,
      absenceLogs,
    };
  }).sort((a, b) => b.unexcusedAbsences - a.unexcusedAbsences || b.excusedAbsences - a.excusedAbsences);

  const handlePrintAttendanceReport = () => {
    const headers = isKm
      ? ['លេខអាវ', 'ឈ្មោះកីឡាករ', 'អវត្តមានអត់ច្បាប់', 'សុំច្បាប់', 'មកយឺត', 'វត្តមានសរុប', 'អត្រាវត្តមាន']
      : ['Jersey #', 'Player Name', 'Unexcused', 'Excused', 'Late', 'Present', 'Att. Rate'];

    const rows = playerAbsenceStats.map(stat => [
      stat.player.jerseyNumber,
      isKm ? stat.player.nameKm || stat.player.name : stat.player.name,
      stat.unexcusedAbsences,
      stat.excusedAbsences,
      stat.lateCount,
      stat.totalPresent,
      `${stat.attendanceRate}%`,
    ]);

    printFormattedReport(
      isKm ? 'របាយការណ៍វត្តមាន និងអវត្តមានកីឡាករ' : 'Player Attendance & Discipline Report',
      isKm ? 'សង្ខេបស្ថិតិវត្តមាន អវត្តមានអត់ច្បាប់ និងសុំច្បាប់គ្រប់វគ្គហ្វឹកហាត់' : 'Comprehensive attendance & absence stats',
      headers,
      rows,
      settings
    );
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold mb-3">
              <ClipboardCheck className="w-3.5 h-3.5" />
              <span>{isKm ? 'ប្រព័ន្ធកត់ត្រាវត្តមាន និងអវត្តមាន' : 'Training Attendance System'}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              {isKm ? 'គ្រប់គ្រងការហ្វឹកហាត់ & អវត្តមានកីឡាករ' : 'Training Sessions & Absence Tracker'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">
              {isKm
                ? 'កត់ត្រាវគ្គហ្វឹកហាត់ តាមដានវត្តមាន អវត្តមានអត់ច្បាប់ សុំច្បាប់ និងវិន័យកីឡាករគ្រប់ឈុត (ឈុតធំ ឈុត B និងឈុត U)'
                : 'Log training sessions, record attendance, unexcused absences, and discipline across all squads.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
            {/* Export CSV */}
            <button
              onClick={() => exportAttendanceToCSV(sessions, settings)}
              className="flex items-center space-x-1.5 px-3.5 py-2.5 bg-slate-950 hover:bg-slate-800 text-emerald-400 border border-slate-800 rounded-2xl font-bold text-xs transition-all"
              title={isKm ? 'នាំចេញជា CSV/Excel' : 'Export CSV / Excel'}
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
              <span className="hidden sm:inline">{isKm ? 'នាំចេញ Excel' : 'Export Excel'}</span>
            </button>

            {/* Print PDF */}
            <button
              onClick={handlePrintAttendanceReport}
              className="flex items-center space-x-1.5 px-3.5 py-2.5 bg-slate-950 hover:bg-slate-800 text-blue-400 border border-slate-800 rounded-2xl font-bold text-xs transition-all"
              title={isKm ? 'បោះពុម្ភរបាយការណ៍ PDF' : 'Print Attendance PDF'}
            >
              <Printer className="w-4 h-4 text-blue-400" />
              <span className="hidden sm:inline">{isKm ? 'បោះពុម្ភ PDF' : 'Print PDF'}</span>
            </button>

            <button
              onClick={() => setIsAddModalOpen(true)}
              className="flex items-center justify-center space-x-2 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold rounded-2xl shadow-lg shadow-emerald-500/20 transition-all hover:scale-105 active:scale-95 text-xs sm:text-sm"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>{isKm ? 'បង្កើតវគ្គហ្វឹកហាត់ថ្មី' : 'New Training Session'}</span>
            </button>
          </div>
        </div>

        {/* Stats Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mt-6 pt-6 border-t border-slate-800/80">
          <div className="bg-slate-950/70 p-4 rounded-2xl border border-slate-800/80">
            <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
              <span>{isKm ? 'វគ្គហ្វឹកហាត់សរុប' : 'Total Sessions'}</span>
              <Dumbbell className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-black text-white mt-1">{totalSessions}</div>
            <div className="text-[10px] text-slate-500 mt-0.5">{isKm ? 'វគ្គដែលបានកត់ត្រា' : 'Recorded sessions'}</div>
          </div>

          <div className="bg-slate-950/70 p-4 rounded-2xl border border-slate-800/80">
            <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
              <span>{isKm ? 'អត្រាវត្តមានសរុប' : 'Attendance Rate'}</span>
              <UserCheck className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-black text-emerald-400 mt-1">{overallAttendanceRate}%</div>
            <div className="text-[10px] text-emerald-500/80 mt-0.5">{isKm ? 'វត្តមាន + មកយឺត' : 'Present & Late'}</div>
          </div>

          <div className="bg-slate-950/70 p-4 rounded-2xl border border-red-900/30 bg-red-950/10">
            <div className="flex items-center justify-between text-red-400 text-xs font-semibold">
              <span>{isKm ? 'អវត្តមានអត់ច្បាប់' : 'Unexcused Absences'}</span>
              <UserX className="w-4 h-4 text-red-400" />
            </div>
            <div className="text-2xl font-black text-red-400 mt-1">{totalAbsentCount}</div>
            <div className="text-[10px] text-red-400/80 mt-0.5">{isKm ? 'គ្មានមូលហេតុ' : 'No reason given'}</div>
          </div>

          <div className="bg-slate-950/70 p-4 rounded-2xl border border-amber-900/30 bg-amber-950/10">
            <div className="flex items-center justify-between text-amber-400 text-xs font-semibold">
              <span>{isKm ? 'សុំច្បាប់ / មកយឺត' : 'Excused / Late'}</span>
              <AlertTriangle className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-2xl font-black text-amber-400 mt-1">{totalExcusedCount + totalLateCount}</div>
            <div className="text-[10px] text-amber-400/80 mt-0.5">{isKm ? `${totalExcusedCount} ច្បាប់ • ${totalLateCount} យឺត` : `${totalExcusedCount} excused • ${totalLateCount} late`}</div>
          </div>
        </div>
      </div>

      {/* Primary Tab Selection (Sessions List vs Absentees & Discipline Report) */}
      <div className="flex items-center justify-between bg-slate-900 p-2 rounded-2xl border border-slate-800">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('sessions')}
            className={`flex items-center space-x-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              activeTab === 'sessions'
                ? 'bg-emerald-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>{isKm ? 'បញ្ជីវគ្គហ្វឹកហាត់ (Sessions)' : 'Training Sessions'}</span>
            <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] bg-slate-950/40">
              {sessions.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('absentees')}
            className={`flex items-center space-x-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              activeTab === 'absentees'
                ? 'bg-red-500 text-white shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <UserX className="w-4 h-4" />
            <span>{isKm ? 'របាយការណ៍អវត្តមាន & វិន័យ' : 'Absence & Discipline Report'}</span>
            {totalAbsentCount > 0 && (
              <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] bg-red-950 text-red-300 border border-red-500/40">
                {totalAbsentCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* VIEW 1: TRAINING SESSIONS LIST */}
      {activeTab === 'sessions' && (
        <div className="space-y-4">
          {/* Filter & Search Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-900/60 p-4 rounded-2xl border border-slate-800/80">
            <div className="relative sm:col-span-2">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
              <input
                type="text"
                placeholder={isKm ? 'ស្វែងរកចំណងជើងវគ្គ ទីលាន ឬប្រធានបទហ្វឹកហាត់...' : 'Search training title, pitch, or focus topic...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <select
                value={selectedSquadTarget}
                onChange={(e) => setSelectedSquadTarget(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs sm:text-sm text-slate-200 focus:outline-none focus:border-emerald-500"
              >
                <option value="All">{isKm ? 'គ្រប់ក្រុមឈុតទាំងអស់ (All Squads)' : 'All Squad Targets'}</option>
                <option value="First Team">{isKm ? 'ឈុតធំ (First Team)' : 'First Team'}</option>
                <option value="B Team">{isKm ? 'ឈុត B (B Team)' : 'B Team'}</option>
                <option value="Youth U-15">{isKm ? 'ឈុត U-15' : 'Youth U-15'}</option>
                <option value="Youth U-17">{isKm ? 'ឈុត U-17' : 'Youth U-17'}</option>
                <option value="Youth U-19">{isKm ? 'ឈុត U-19' : 'Youth U-19'}</option>
                <option value="Youth U-21">{isKm ? 'ឈុត U-21' : 'Youth U-21'}</option>
                <option value="Youth U-23">{isKm ? 'ឈុត U-23' : 'Youth U-23'}</option>
              </select>
            </div>
          </div>

          {/* Sessions Grid */}
          {filteredSessions.length === 0 ? (
            <div className="bg-slate-900 rounded-3xl border border-slate-800 p-12 text-center text-slate-400 space-y-3">
              <Dumbbell className="w-12 h-12 text-slate-600 mx-auto animate-pulse" />
              <p className="text-sm font-semibold">{isKm ? 'មិនទាន់មានវគ្គហ្វឹកហាត់នៅឡើយទេ' : 'No training sessions found'}</p>
              <button
                onClick={() => setIsAddModalOpen(true)}
                className="px-4 py-2 bg-emerald-500 text-slate-950 text-xs font-bold rounded-xl"
              >
                {isKm ? '+ បង្កើតវគ្គហ្វឹកហាត់ដំបូង' : '+ Create First Session'}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredSessions.map((session) => {
                const presentCount = session.attendance.filter((a) => a.status === 'Present').length;
                const absentCount = session.attendance.filter((a) => a.status === 'Absent').length;
                const excusedCount = session.attendance.filter((a) => a.status === 'Excused').length;
                const lateCount = session.attendance.filter((a) => a.status === 'Late').length;

                return (
                  <div
                    key={session.id}
                    className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-3xl p-5 shadow-xl transition-all space-y-4 flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      {/* Session Top Bar: Date & Squad Badge */}
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5 px-3 py-1 bg-slate-950 border border-slate-800 text-slate-300 text-xs font-mono font-bold rounded-xl">
                          <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                          <span>{session.sessionDate} • {session.sessionTime}</span>
                        </span>

                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                          {session.squadTypeTarget === 'All'
                            ? (isKm ? 'គ្រប់ឈុត' : 'All Squads')
                            : session.squadTypeTarget}
                        </span>
                      </div>

                      {/* Title & Focus */}
                      <div>
                        <h3 className="text-base font-extrabold text-white">
                          {isKm ? session.titleKm : session.title}
                        </h3>
                        <p className="text-xs text-emerald-400 font-semibold mt-1 flex items-center gap-1.5">
                          <Dumbbell className="w-3.5 h-3.5" />
                          <span>{isKm ? `ប្រធានបទ៖ ${session.focusTopic}` : `Focus: ${session.focusTopic}`}</span>
                        </p>
                      </div>

                      {/* Location & Coach */}
                      <div className="flex items-center gap-4 text-xs text-slate-400 bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80">
                        <span className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-blue-400" />
                          <span>{isKm ? session.locationKm : session.location}</span>
                        </span>
                        <span className="text-slate-600">•</span>
                        <span>{isKm ? `គ្រូបង្វឹក៖ ${session.coachName}` : `Coach: ${session.coachName}`}</span>
                      </div>

                      {/* Attendance Pills Bar */}
                      <div className="grid grid-cols-4 gap-1.5 pt-1 text-center text-[11px] font-bold">
                        <div className="bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 p-1.5 rounded-xl">
                          <div>🟢 {presentCount}</div>
                          <div className="text-[9px] text-emerald-400/80 font-normal">{isKm ? 'វត្តមាន' : 'Present'}</div>
                        </div>

                        <div className="bg-red-950/40 border border-red-500/30 text-red-300 p-1.5 rounded-xl">
                          <div>🔴 {absentCount}</div>
                          <div className="text-[9px] text-red-400/80 font-normal">{isKm ? 'អវត្តមាន' : 'Absent'}</div>
                        </div>

                        <div className="bg-amber-950/40 border border-amber-500/30 text-amber-300 p-1.5 rounded-xl">
                          <div>🟡 {excusedCount}</div>
                          <div className="text-[9px] text-amber-400/80 font-normal">{isKm ? 'សុំច្បាប់' : 'Excused'}</div>
                        </div>

                        <div className="bg-blue-950/40 border border-blue-500/30 text-blue-300 p-1.5 rounded-xl">
                          <div>🟠 {lateCount}</div>
                          <div className="text-[9px] text-blue-400/80 font-normal">{isKm ? 'មកយឺត' : 'Late'}</div>
                        </div>
                      </div>
                    </div>

                    {/* Action Bar */}
                    <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2">
                      <button
                        onClick={() => setActiveAttendanceSession(session)}
                        className="flex-1 py-2 px-3 bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-slate-950 border border-emerald-500/40 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                      >
                        <ClipboardCheck className="w-4 h-4" />
                        <span>{isKm ? 'កត់ត្រា/កែប្រែវត្តមាន' : 'Mark Attendance'}</span>
                      </button>

                      <button
                        onClick={() => setDeletingSessionId(session.id)}
                        className="p-2 text-slate-500 hover:text-red-400 hover:bg-slate-800 rounded-xl transition-colors"
                        title="Delete Session"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* VIEW 2: ABSENTEES & DISCIPLINE REPORT */}
      {activeTab === 'absentees' && (
        <div className="space-y-4">
          <div className="bg-slate-900 rounded-3xl border border-slate-800 p-6 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                  <UserX className="w-5 h-5 text-red-400" />
                  <span>{isKm ? 'តារាងតាមដានអវត្តមាន និងវិន័យកីឡាករ' : 'Player Absence & Discipline Ranking'}</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {isKm ? 'រាប់ចំនួនដងអវត្តមានឥតច្បាប់ សុំច្បាប់ និងមកយឺត ដើម្បីវាយតម្លៃវិន័យកីឡាករ' : 'Track unexcused absences, permissions, and lateness records across all sessions.'}
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs font-semibold">
                <span className="px-2.5 py-1 bg-red-950/80 border border-red-500/40 text-red-300 rounded-xl">
                  🚨 {isKm ? '3+ ដង = ត្រូវព្រមាន' : '3+ Absences = Warning'}
                </span>
              </div>
            </div>

            {/* Absentees Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm text-slate-300">
                <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800">
                  <tr>
                    <th className="p-3.5">{isKm ? 'កីឡាករ' : 'Player'}</th>
                    <th className="p-3.5">{isKm ? 'ក្រុមឈុត' : 'Squad'}</th>
                    <th className="p-3.5 text-center">{isKm ? 'វត្តមាន (%)' : 'Attendance Rate'}</th>
                    <th className="p-3.5 text-center text-red-400">{isKm ? 'អវត្តមានឥតច្បាប់' : 'Unexcused'}</th>
                    <th className="p-3.5 text-center text-amber-400">{isKm ? 'សុំច្បាប់' : 'Excused'}</th>
                    <th className="p-3.5 text-center text-blue-400">{isKm ? 'មកយឺត' : 'Late'}</th>
                    <th className="p-3.5 text-center">{isKm ? 'ស្ថានភាពវិន័យ' : 'Discipline Status'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {playerAbsenceStats.map(({ player, unexcusedAbsences, excusedAbsences, lateCount, attendanceRate, totalSessionAttended, absenceLogs }) => {
                    return (
                      <tr key={player.id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="p-3.5">
                          <div className="flex items-center space-x-3">
                            <img
                              src={player.photo}
                              alt={player.name}
                              className="w-9 h-9 rounded-full object-cover ring-1 ring-slate-700"
                            />
                            <div>
                              <div className="font-bold text-white flex items-center gap-1.5">
                                <span>{isKm ? player.nameKm : player.name}</span>
                                <span className="text-slate-400 font-normal text-xs">#{player.jerseyNumber}</span>
                              </div>
                              <div className="text-[11px] text-slate-400">{player.position}</div>
                            </div>
                          </div>
                        </td>

                        <td className="p-3.5">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 border border-slate-700 text-slate-300">
                            {player.squadType || 'First Team'}
                          </span>
                        </td>

                        <td className="p-3.5 text-center">
                          <div className="font-extrabold text-white">{attendanceRate}%</div>
                          <div className="text-[10px] text-slate-500">{totalSessionAttended} {isKm ? 'វគ្គ' : 'sessions'}</div>
                        </td>

                        <td className="p-3.5 text-center">
                          <span className={`font-black text-sm ${unexcusedAbsences > 0 ? 'text-red-400' : 'text-slate-500'}`}>
                            {unexcusedAbsences}
                          </span>
                        </td>

                        <td className="p-3.5 text-center">
                          <span className={`font-bold text-sm ${excusedAbsences > 0 ? 'text-amber-400' : 'text-slate-500'}`}>
                            {excusedAbsences}
                          </span>
                        </td>

                        <td className="p-3.5 text-center">
                          <span className={`font-bold text-sm ${lateCount > 0 ? 'text-blue-400' : 'text-slate-500'}`}>
                            {lateCount}
                          </span>
                        </td>

                        <td className="p-3.5 text-center">
                          {unexcusedAbsences >= 2 ? (
                            <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-red-500/20 text-red-300 border border-red-500/40 inline-flex items-center gap-1">
                              <AlertOctagon className="w-3 h-3 text-red-400" />
                              <span>{isKm ? 'ត្រូវប្រុងប្រយ័ត្ន / ព្រមាន' : 'Warning Level'}</span>
                            </span>
                          ) : unexcusedAbsences === 1 ? (
                            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 inline-flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3 text-amber-400" />
                              <span>{isKm ? 'តាមដានវិន័យ' : 'Under Review'}</span>
                            </span>
                          ) : (
                            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 inline-flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                              <span>{isKm ? 'វិន័យល្អប្រសើរ' : 'Good Discipline'}</span>
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 1: CREATE NEW TRAINING SESSION */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl space-y-5 my-8">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Dumbbell className="w-5 h-5 text-emerald-400" />
                <span>{isKm ? 'បង្កើតវគ្គហ្វឹកហាត់ថ្មី' : 'Create Training Session'}</span>
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-white p-2 rounded-full hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSession} className="space-y-4 text-xs sm:text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-slate-300 font-semibold mb-1">
                    {isKm ? 'ចំណងជើងវគ្គហ្វឹកហាត់ (ខ្មែរ)' : 'Training Title (Khmer)'} *
                  </label>
                  <input
                    type="text"
                    required
                    value={newSessionData.titleKm || ''}
                    onChange={(e) => setNewSessionData({ ...newSessionData, titleKm: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500"
                    placeholder="ឧ. សមយុទ្ធប្រយុទ្ធ និងប៉ះបាល់លឿន"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    {isKm ? 'កាលបរិច្ឆេទ' : 'Date'} *
                  </label>
                  <input
                    type="date"
                    required
                    value={newSessionData.sessionDate || ''}
                    onChange={(e) => setNewSessionData({ ...newSessionData, sessionDate: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    {isKm ? 'ម៉ោងហ្វឹកហាត់' : 'Time'} *
                  </label>
                  <input
                    type="time"
                    required
                    value={newSessionData.sessionTime || ''}
                    onChange={(e) => setNewSessionData({ ...newSessionData, sessionTime: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    {isKm ? 'ទីលានហ្វឹកហាត់ (Location)' : 'Pitch Location'}
                  </label>
                  <input
                    type="text"
                    value={newSessionData.locationKm || ''}
                    onChange={(e) => setNewSessionData({ ...newSessionData, locationKm: e.target.value, location: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500"
                    placeholder="ឧ. ទីលានហ្វឹកហាត់ A"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    {isKm ? 'ក្រុមឈុតតម្រង់ទិស' : 'Target Squad'}
                  </label>
                  <select
                    value={newSessionData.squadTypeTarget || 'All'}
                    onChange={(e) => setNewSessionData({ ...newSessionData, squadTypeTarget: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500 font-bold"
                  >
                    <option value="All">គ្រប់ក្រុមឈុតទាំងអស់ (All)</option>
                    <option value="First Team">ឈុតធំ (First Team)</option>
                    <option value="B Team">ឈុត B (Reserves)</option>
                    <option value="Youth U-15">ឈុត U-15</option>
                    <option value="Youth U-17">ឈុត U-17</option>
                    <option value="Youth U-19">ឈុត U-19</option>
                    <option value="Youth U-21">ឈុត U-21</option>
                    <option value="Youth U-23">ឈុត U-23</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-slate-300 font-semibold mb-1">
                    {isKm ? 'ប្រធានបទ ឬចំណុចកែប្រែ' : 'Focus Topic'}
                  </label>
                  <input
                    type="text"
                    value={newSessionData.focusTopic || ''}
                    onChange={(e) => setNewSessionData({ ...newSessionData, focusTopic: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500"
                    placeholder="ឧ. សមយុទ្ធវាយបកលឿន និងការការពារបាល់ជ្រុង"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  {isKm ? 'បោះបង់' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-extrabold hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/20"
                >
                  {isKm ? 'រក្សាទុក & កត់ត្រាវត្តមាន' : 'Save & Take Attendance'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: INTERACTIVE ATTENDANCE MARKER SHEET */}
      {activeAttendanceSession && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-4xl w-full p-6 sm:p-8 shadow-2xl space-y-6 my-8 max-h-[90vh] flex flex-col justify-between">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                    {activeAttendanceSession.squadTypeTarget}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    {activeAttendanceSession.sessionDate} • {activeAttendanceSession.sessionTime}
                  </span>
                </div>
                <h3 className="text-lg font-black text-white mt-1">
                  {isKm ? activeAttendanceSession.titleKm : activeAttendanceSession.title}
                </h3>
              </div>

              <button
                onClick={() => setActiveAttendanceSession(null)}
                className="text-slate-400 hover:text-white p-2 rounded-full hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Action: Mark All Present */}
            <div className="flex items-center justify-between bg-slate-950 p-3 rounded-2xl border border-slate-800/80">
              <span className="text-xs text-slate-400">
                {isKm ? 'កត់ត្រាវត្តមានកីឡាករម្នាក់ៗ ឬជ្រើសរើសទាំងអស់' : 'Mark attendance individually or set all at once:'}
              </span>
              <button
                onClick={() => {
                  const updatedAttendance = activeAttendanceSession.attendance.map((a) => ({
                    ...a,
                    status: 'Present' as AttendanceStatus,
                    reason: '',
                  }));
                  const updatedSession = { ...activeAttendanceSession, attendance: updatedAttendance };
                  setActiveAttendanceSession(updatedSession);
                  onUpdateSession(updatedSession);
                }}
                className="px-3.5 py-1.5 bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-slate-950 border border-emerald-500/40 rounded-xl text-xs font-bold transition-all"
              >
                {isKm ? '✓ កំណត់ទាំងអស់ជា "វត្តមាន"' : 'Mark All Present'}
              </button>
            </div>

            {/* Player Attendance List */}
            <div className="overflow-y-auto space-y-3 pr-2 max-h-[50vh]">
              {activeAttendanceSession.attendance.map((record) => {
                const playerObj = players.find((p) => p.id === record.playerId);
                if (!playerObj) return null;

                return (
                  <div
                    key={record.playerId}
                    className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    {/* Player Info */}
                    <div className="flex items-center space-x-3 min-w-[200px]">
                      <img
                        src={playerObj.photo}
                        alt={playerObj.name}
                        className="w-10 h-10 rounded-full object-cover ring-1 ring-slate-700"
                      />
                      <div>
                        <div className="font-bold text-white text-xs sm:text-sm flex items-center gap-1.5">
                          <span>{isKm ? playerObj.nameKm : playerObj.name}</span>
                          <span className="text-slate-500 font-normal">#{playerObj.jerseyNumber}</span>
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {playerObj.position} • {playerObj.squadType || 'First Team'}
                        </div>
                      </div>
                    </div>

                    {/* Status Radio Pills */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          const updated = activeAttendanceSession.attendance.map((a) =>
                            a.playerId === record.playerId ? { ...a, status: 'Present' as AttendanceStatus, reason: '' } : a
                          );
                          const updatedSession = { ...activeAttendanceSession, attendance: updated };
                          setActiveAttendanceSession(updatedSession);
                          onUpdateSession(updatedSession);
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                          record.status === 'Present'
                            ? 'bg-emerald-500 text-slate-950 font-black shadow-md'
                            : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
                        }`}
                      >
                        🟢 {isKm ? 'វត្តមាន' : 'Present'}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const updated = activeAttendanceSession.attendance.map((a) =>
                            a.playerId === record.playerId ? { ...a, status: 'Absent' as AttendanceStatus } : a
                          );
                          const updatedSession = { ...activeAttendanceSession, attendance: updated };
                          setActiveAttendanceSession(updatedSession);
                          onUpdateSession(updatedSession);
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                          record.status === 'Absent'
                            ? 'bg-red-500 text-white font-black shadow-md'
                            : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
                        }`}
                      >
                        🔴 {isKm ? 'អវត្តមាន' : 'Absent'}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const updated = activeAttendanceSession.attendance.map((a) =>
                            a.playerId === record.playerId ? { ...a, status: 'Excused' as AttendanceStatus } : a
                          );
                          const updatedSession = { ...activeAttendanceSession, attendance: updated };
                          setActiveAttendanceSession(updatedSession);
                          onUpdateSession(updatedSession);
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                          record.status === 'Excused'
                            ? 'bg-amber-500 text-slate-950 font-black shadow-md'
                            : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
                        }`}
                      >
                        🟡 {isKm ? 'សុំច្បាប់' : 'Excused'}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const updated = activeAttendanceSession.attendance.map((a) =>
                            a.playerId === record.playerId ? { ...a, status: 'Late' as AttendanceStatus } : a
                          );
                          const updatedSession = { ...activeAttendanceSession, attendance: updated };
                          setActiveAttendanceSession(updatedSession);
                          onUpdateSession(updatedSession);
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                          record.status === 'Late'
                            ? 'bg-blue-500 text-white font-black shadow-md'
                            : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
                        }`}
                      >
                        🟠 {isKm ? 'មកយឺត' : 'Late'}
                      </button>
                    </div>

                    {/* Absence Reason Input Field */}
                    {(record.status === 'Absent' || record.status === 'Excused' || record.status === 'Late') && (
                      <div className="w-full sm:w-48">
                        <input
                          type="text"
                          placeholder={isKm ? 'មូលហេតុ (ឧ. សុំច្បាប់/ជំងឺ)' : 'Reason / Note...'}
                          value={record.reason || ''}
                          onChange={(e) => {
                            const updated = activeAttendanceSession.attendance.map((a) =>
                              a.playerId === record.playerId ? { ...a, reason: e.target.value } : a
                            );
                            const updatedSession = { ...activeAttendanceSession, attendance: updated };
                            setActiveAttendanceSession(updatedSession);
                            onUpdateSession(updatedSession);
                          }}
                          className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Modal Footer */}
            <div className="pt-4 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => setActiveAttendanceSession(null)}
                className="px-6 py-2.5 bg-emerald-500 text-slate-950 font-extrabold rounded-xl hover:bg-emerald-400 transition-colors shadow-lg"
              >
                {isKm ? 'បិទ & រក្សាទុក' : 'Done & Save'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: DELETE CONFIRMATION */}
      {deletingSessionId && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-4 text-center">
            <Trash2 className="w-12 h-12 text-red-500 mx-auto" />
            <h3 className="text-lg font-bold text-white">
              {isKm ? 'លុបវគ្គហ្វឹកហាត់នេះ?' : 'Delete Training Session?'}
            </h3>
            <p className="text-xs text-slate-400">
              {isKm ? 'តើអ្នកពិតជាចង់លុបកំណត់ត្រាវគ្គហ្វឹកហាត់នេះមែនទេ? ទិន្នន័យវត្តមាននឹងត្រូវលុបចោល។' : 'Are you sure you want to delete this training session record?'}
            </p>
            <div className="flex items-center justify-center space-x-3 pt-2">
              <button
                onClick={() => setDeletingSessionId(null)}
                className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs font-bold"
              >
                {isKm ? 'បោះបង់' : 'Cancel'}
              </button>
              <button
                onClick={() => {
                  onDeleteSession(deletingSessionId);
                  setDeletingSessionId(null);
                }}
                className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold"
              >
                {isKm ? 'លុប' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Helper Alert Icon
function AlertOctagon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}
