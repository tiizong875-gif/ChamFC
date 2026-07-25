import React, { useState, useRef } from 'react';
import { StaffMember, StaffRole, ClubSettings } from '../types';
import { Users, UserPlus, Search, Filter, Edit3, Trash2, Eye, Shield, Phone, Mail, Award, Calendar, DollarSign, Stethoscope, Dumbbell, Briefcase, Plus, X, Camera, Printer, FileSpreadsheet, CheckCircle2, Upload, Image as ImageIcon } from 'lucide-react';
import { printFormattedReport } from '../lib/exportUtils';

interface StaffViewProps {
  staffList: StaffMember[];
  onAddStaff: (member: StaffMember) => void;
  onUpdateStaff: (member: StaffMember) => void;
  onDeleteStaff: (id: string) => void;
  settings: ClubSettings;
}

export const StaffView: React.FC<StaffViewProps> = ({
  staffList,
  onAddStaff,
  onUpdateStaff,
  onDeleteStaff,
  settings,
}) => {
  const isKm = settings.language === 'km';
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRole, setSelectedRole] = useState<string>('All');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<StaffMember | null>(null);
  const [viewingStaff, setViewingStaff] = useState<StaffMember | null>(null);
  const [deletingStaffId, setDeletingStaffId] = useState<string | null>(null);

  // Form State
  const getInitialForm = (): Partial<StaffMember> => ({
    name: '',
    nameKm: '',
    role: 'Assistant Coach',
    roleKm: 'គ្រូជំនួយ',
    photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    phone: '',
    email: '',
    joinedDate: new Date().toISOString().slice(0, 10),
    salaryMonthly: 1500,
    status: 'Active',
    qualifications: '',
    qualificationsKm: '',
    bioKm: '',
  });

  const [formData, setFormData] = useState<Partial<StaffMember>>(getInitialForm());
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert(isKm ? 'ទំហំរូបភាពត្រូវតែតូចជាង 5MB' : 'Image size must be less than 5MB');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        setFormData(prev => ({ ...prev, photo: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const PRESET_PHOTOS = [
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=400&q=80',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
    'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&q=80',
    'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&q=80',
  ];

  const ROLES: { en: StaffRole; km: string }[] = [
    { en: 'Head Coach', km: 'គ្រូបង្វឹកធំ' },
    { en: 'Assistant Coach', km: 'គ្រូជំនួយ' },
    { en: 'Goalkeeper Coach', km: 'គ្រូបង្វឹកអ្នកចាំទី' },
    { en: 'Fitness Coach', km: 'គ្រូកាយសម្បទា' },
    { en: 'Medical / Physio', km: 'គ្រូពេទ្យ/រូបវន្តបកប្រែ' },
    { en: 'Tactical Analyst', km: 'អ្នកវិភាគយុទ្ធសាស្ត្រ' },
    { en: 'Kit Manager', km: 'អ្នករៀបចំសម្ភារ' },
    { en: 'Club Official / Admin', km: 'មន្ត្រីក្លឹប/រដ្ឋបាល' },
    { en: 'Other', km: 'ផ្សេងៗ' },
  ];

  const getRoleLabel = (role: StaffRole, member?: StaffMember) => {
    if (isKm && member?.roleKm) return member.roleKm;
    const found = ROLES.find(r => r.en === role);
    return isKm ? (found?.km || role) : role;
  };

  const filteredStaff = staffList.filter(s => {
    const matchesSearch =
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.nameKm.includes(searchQuery) ||
      (s.qualifications && s.qualifications.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesRole = selectedRole === 'All' || s.role === selectedRole;
    return matchesSearch && matchesRole;
  });

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;

    const matchedRoleObj = ROLES.find(r => r.en === formData.role);

    if (editingStaff) {
      const updated: StaffMember = {
        ...editingStaff,
        ...formData as StaffMember,
        roleKm: matchedRoleObj?.km || formData.roleKm || formData.role,
      };
      onUpdateStaff(updated);
      setEditingStaff(null);
    } else {
      const newMember: StaffMember = {
        id: 'staff_' + Date.now(),
        name: formData.name || 'New Staff',
        nameKm: formData.nameKm || formData.name || 'បុគ្គលិកថ្មី',
        role: (formData.role as StaffRole) || 'Assistant Coach',
        roleKm: matchedRoleObj?.km || 'គ្រូជំនួយ',
        photo: formData.photo || PRESET_PHOTOS[0],
        phone: formData.phone || '',
        email: formData.email || '',
        joinedDate: formData.joinedDate || new Date().toISOString().slice(0, 10),
        salaryMonthly: Number(formData.salaryMonthly) || 0,
        status: (formData.status as any) || 'Active',
        qualifications: formData.qualifications || '',
        qualificationsKm: formData.qualificationsKm || '',
        bioKm: formData.bioKm || '',
      };
      onAddStaff(newMember);
      setIsAddModalOpen(false);
    }

    setFormData(getInitialForm());
  };

  const handlePrintStaffReport = () => {
    const headers = isKm
      ? ['#', 'ឈ្មោះក្រុមការងារ', 'តួនាទី', 'លេខទូរស័ព្ទ', 'កាលបរិច្ឆេទចូលរួម', 'សញ្ញាបត្រ/ជំនាញ', 'ស្ថានភាព']
      : ['#', 'Staff Name', 'Role', 'Phone', 'Joined Date', 'Qualifications', 'Status'];

    const rows = filteredStaff.map((s, idx) => [
      idx + 1,
      isKm ? s.nameKm || s.name : s.name,
      getRoleLabel(s.role, s),
      s.phone || '-',
      s.joinedDate,
      (isKm ? s.qualificationsKm || s.qualifications : s.qualifications) || '-',
      s.status,
    ]);

    printFormattedReport(
      isKm ? 'របាយការណ៍បញ្ជីបុគ្គលិក និងគ្រូបង្វឹក' : 'Club Coaching & Support Staff Directory',
      isKm ? 'បញ្ជីឈ្មោះគ្រូបង្វឹក គ្រូពេទ្យ និងក្រុមការងារបច្ចេកទេសទាំងអស់' : 'Official list of technical and medical staff',
      headers,
      rows,
      settings
    );
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-xl">
        <div className="absolute -right-10 -bottom-10 w-60 h-60 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full text-xs font-semibold mb-3">
              <Briefcase className="w-3.5 h-3.5" />
              <span>{isKm ? 'គ្រប់គ្រងក្រុមការងារ និងបុគ្គលិកក្លឹប' : 'Technical & Support Staff'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {isKm ? 'ក្រុមការងារបច្ចេកទេស & គ្រូបង្វឹក' : 'Coaching & Management Staff'}
            </h1>
            <p className="text-slate-400 text-xs sm:text-sm mt-1">
              {isKm ? 'គ្រប់គ្រងគ្រូបង្វឹក គ្រូពេទ្យ គ្រូកាយសម្បទា និងក្រុមការងារគាំទ្រទាំងអស់' : 'Manage coaches, medical team, fitness trainers, and support personnel'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
            {/* Print PDF Report */}
            <button
              onClick={handlePrintStaffReport}
              className="flex items-center space-x-1.5 px-3.5 py-2.5 bg-slate-950 hover:bg-slate-800 text-blue-400 border border-slate-800 rounded-2xl font-bold text-xs transition-all"
            >
              <Printer className="w-4 h-4 text-blue-400" />
              <span className="hidden sm:inline">{isKm ? 'បោះពុម្ភ PDF' : 'Print PDF'}</span>
            </button>

            {/* Add Staff Button */}
            <button
              onClick={() => {
                setEditingStaff(null);
                setFormData(getInitialForm());
                setIsAddModalOpen(true);
              }}
              className="flex items-center justify-center space-x-2 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold rounded-2xl shadow-lg shadow-emerald-500/20 transition-all hover:scale-105 active:scale-95 text-xs sm:text-sm"
            >
              <UserPlus className="w-4 h-4 stroke-[3]" />
              <span>{isKm ? 'បន្ថែមក្រុមការងារថ្មី' : 'Add Staff Member'}</span>
            </button>
          </div>
        </div>

        {/* Staff Quick Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-slate-800/80">
          <div className="bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
            <span className="text-slate-400 text-[11px] font-medium block">{isKm ? 'បុគ្គលិកសរុប' : 'Total Staff'}</span>
            <span className="text-xl font-extrabold text-white">{staffList.length} {isKm ? 'នាក់' : ''}</span>
          </div>
          <div className="bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
            <span className="text-slate-400 text-[11px] font-medium block">{isKm ? 'គ្រូបង្វឹក (Coaches)' : 'Coaches'}</span>
            <span className="text-xl font-extrabold text-emerald-400">
              {staffList.filter(s => s.role.includes('Coach')).length}
            </span>
          </div>
          <div className="bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
            <span className="text-slate-400 text-[11px] font-medium block">{isKm ? 'ក្រុមគ្រូពេទ្យ (Medical)' : 'Medical Staff'}</span>
            <span className="text-xl font-extrabold text-rose-400">
              {staffList.filter(s => s.role === 'Medical / Physio').length}
            </span>
          </div>
          <div className="bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
            <span className="text-slate-400 text-[11px] font-medium block">{isKm ? 'ស្ថានភាពសកម្ម' : 'Active Personnel'}</span>
            <span className="text-xl font-extrabold text-blue-400">
              {staffList.filter(s => s.status === 'Active').length}
            </span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900/80 backdrop-blur-md p-4 rounded-2xl border border-slate-800 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isKm ? 'ស្វែងរកឈ្មោះក្រុមការងារ...' : 'Search staff by name...'}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* Role Filter Buttons */}
        <div className="flex items-center space-x-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-none">
          <button
            onClick={() => setSelectedRole('All')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              selectedRole === 'All'
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-white'
            }`}
          >
            {isKm ? 'ទាំងអស់' : 'All Roles'}
          </button>
          {ROLES.map(r => (
            <button
              key={r.en}
              onClick={() => setSelectedRole(r.en)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                selectedRole === r.en
                  ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                  : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-white'
              }`}
            >
              {isKm ? r.km : r.en}
            </button>
          ))}
        </div>
      </div>

      {/* Staff Grid View */}
      {filteredStaff.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center text-slate-400 space-y-3">
          <Users className="w-12 h-12 mx-auto text-slate-600" />
          <p className="font-semibold text-slate-300">
            {isKm ? 'មិនរកឃើញក្រុមការងារស្របតាមការស្វែងរកទេ' : 'No staff members found'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredStaff.map((member) => (
            <div
              key={member.id}
              className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-3xl p-5 shadow-lg transition-all hover:translate-y-[-2px] flex flex-col justify-between relative group"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center space-x-3">
                    <img
                      src={member.photo}
                      alt={member.name}
                      className="w-14 h-14 rounded-2xl object-cover ring-2 ring-emerald-500/30 group-hover:ring-emerald-500 transition-all shadow-md"
                    />
                    <div>
                      <h3 className="font-bold text-base text-white line-clamp-1">
                        {isKm ? member.nameKm || member.name : member.name}
                      </h3>
                      <span className="inline-block mt-0.5 px-2.5 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg text-[11px] font-bold">
                        {getRoleLabel(member.role, member)}
                      </span>
                    </div>
                  </div>

                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    member.status === 'Active' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                  }`}>
                    {member.status}
                  </span>
                </div>

                {/* Details list */}
                <div className="space-y-2 text-xs text-slate-400 bg-slate-950/50 p-3 rounded-2xl border border-slate-800/80 mb-4">
                  {member.qualifications && (
                    <div className="flex items-center space-x-2 text-slate-300">
                      <Award className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                      <span className="truncate">{isKm ? member.qualificationsKm || member.qualifications : member.qualifications}</span>
                    </div>
                  )}

                  {member.phone && (
                    <div className="flex items-center space-x-2">
                      <Phone className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
                      <span>{member.phone}</span>
                    </div>
                  )}

                  {member.email && (
                    <div className="flex items-center space-x-2">
                      <Mail className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
                      <span className="truncate">{member.email}</span>
                    </div>
                  )}

                  <div className="flex items-center space-x-2">
                    <Calendar className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
                    <span>{isKm ? 'ចូលរួម៖' : 'Joined:'} {member.joinedDate}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-800">
                <button
                  onClick={() => setViewingStaff(member)}
                  className="flex items-center space-x-1.5 text-xs text-slate-300 hover:text-emerald-400 font-bold transition-colors"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{isKm ? 'មើលព័ត៌មាន' : 'View Profile'}</span>
                </button>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => {
                      setEditingStaff(member);
                      setFormData(member);
                      setIsAddModalOpen(true);
                    }}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                    title={isKm ? 'កែប្រែ' : 'Edit'}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => setDeletingStaffId(member.id)}
                    className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-colors"
                    title={isKm ? 'លុប' : 'Delete'}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Staff Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsAddModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-full bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-extrabold text-white mb-6">
              {editingStaff
                ? (isKm ? 'កែប្រែព័ត៌មានបុគ្គលិក/គ្រូបង្វឹក' : 'Edit Staff Member')
                : (isKm ? 'បន្ថែមក្រុមការងារ/គ្រូបង្វឹកថ្មី' : 'Add New Staff Member')}
            </h2>

            <form onSubmit={handleSaveForm} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">{isKm ? 'ឈ្មោះជាភាសាខ្មែរ *' : 'Khmer Name *'}</label>
                  <input
                    type="text"
                    required
                    value={formData.nameKm || ''}
                    onChange={(e) => setFormData({ ...formData, nameKm: e.target.value })}
                    placeholder="ឧ. អ៊ឹម ចំរើន"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">{isKm ? 'ឈ្មោះជាភាសាអង់គ្លេស *' : 'English Name *'}</label>
                  <input
                    type="text"
                    required
                    value={formData.name || ''}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Oem Chomroern"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">{isKm ? 'តួនាទី / មុខតំណែង *' : 'Role / Position *'}</label>
                  <select
                    value={formData.role || 'Assistant Coach'}
                    onChange={(e) => {
                      const matched = ROLES.find(r => r.en === e.target.value);
                      setFormData({
                        ...formData,
                        role: e.target.value as StaffRole,
                        roleKm: matched?.km || e.target.value,
                      });
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white font-bold focus:outline-none focus:border-emerald-500"
                  >
                    {ROLES.map(r => (
                      <option key={r.en} value={r.en}>{isKm ? r.km : r.en}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">{isKm ? 'សញ្ញាបត្រ/ជំនាញ' : 'Qualifications'}</label>
                  <input
                    type="text"
                    value={formData.qualificationsKm || formData.qualifications || ''}
                    onChange={(e) => setFormData({ ...formData, qualificationsKm: e.target.value, qualifications: e.target.value })}
                    placeholder={isKm ? 'ឧ. AFC Pro License / ឯកទេសគ្រូពេទ្យ' : 'e.g. AFC Pro License'}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">{isKm ? 'លេខទូរស័ព្ទ' : 'Phone Number'}</label>
                  <input
                    type="text"
                    value={formData.phone || ''}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="012 888 999"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">{isKm ? 'អ៊ីមែល' : 'Email Address'}</label>
                  <input
                    type="email"
                    value={formData.email || ''}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="coach@chamfc.com"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">{isKm ? 'កាលបរិច្ឆេទចូលរួម' : 'Joined Date'}</label>
                  <input
                    type="date"
                    value={formData.joinedDate || ''}
                    onChange={(e) => setFormData({ ...formData, joinedDate: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">{isKm ? 'ប្រាក់ខែប្រចាំខែ ($)' : 'Monthly Salary ($)'}</label>
                  <input
                    type="number"
                    value={formData.salaryMonthly || 0}
                    onChange={(e) => setFormData({ ...formData, salaryMonthly: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-emerald-500 font-bold"
                  />
                </div>
              </div>

              {/* Photo Upload & Presets Section */}
              <div className="space-y-3 pt-2 bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <label className="block text-slate-300 font-semibold text-xs flex items-center justify-between">
                  <span>{isKm ? 'រូបថតផ្ទាល់ខ្លួន / រូបភាព' : 'Staff Profile Photo'}</span>
                  <span className="text-[10px] text-emerald-400 font-normal">{isKm ? 'Upload ឬ ជ្រើសរើសរូប' : 'Upload or Select'}</span>
                </label>

                {/* Upload Button + Preview */}
                <div className="flex flex-col sm:flex-row items-center gap-3">
                  <div className="relative group flex-shrink-0">
                    <img
                      src={formData.photo || PRESET_PHOTOS[0]}
                      alt="Staff Preview"
                      className="w-16 h-16 rounded-2xl object-cover ring-2 ring-emerald-500/50 shadow-md bg-slate-900"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="absolute inset-0 bg-slate-950/60 rounded-2xl opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all text-white text-xs font-bold"
                    >
                      <Camera className="w-5 h-5 text-emerald-400" />
                    </button>
                  </div>

                  <div className="flex-1 w-full space-y-2">
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handlePhotoFileUpload}
                      accept="image/*"
                      className="hidden"
                    />

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="flex-1 flex items-center justify-center space-x-2 px-3 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-xl text-xs font-bold transition-all"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>{isKm ? 'Upload រូបភាពពីម៉ាស៊ីន (File)' : 'Upload from Device'}</span>
                      </button>
                    </div>

                    <input
                      type="url"
                      value={formData.photo || ''}
                      onChange={(e) => setFormData({ ...formData, photo: e.target.value })}
                      placeholder={isKm ? 'ឬ វាយបញ្ជូល URL រូបភាព...' : 'Or enter image URL...'}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-white text-xs focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                {/* Preset Avatars */}
                <div>
                  <span className="text-[10px] text-slate-500 font-bold block mb-1.5">{isKm ? 'ជ្រើសរើសរូបគំរូស្រាប់ (Presets)៖' : 'Or Choose Preset Avatar:'}</span>
                  <div className="flex items-center space-x-2 overflow-x-auto pb-1 scrollbar-none">
                    {PRESET_PHOTOS.map((pUrl, i) => (
                      <img
                        key={i}
                        src={pUrl}
                        alt="Preset"
                        onClick={() => setFormData({ ...formData, photo: pUrl })}
                        className={`w-9 h-9 rounded-xl object-cover cursor-pointer border-2 transition-all flex-shrink-0 ${
                          formData.photo === pUrl ? 'border-emerald-500 scale-105 ring-2 ring-emerald-500/50' : 'border-slate-800 opacity-60 hover:opacity-100'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Bio */}
              <div>
                <label className="block text-slate-300 font-semibold text-xs mb-1">{isKm ? 'ជីវប្រវត្តិ/ព័ត៌មានបន្ថែម' : 'Biography / Notes'}</label>
                <textarea
                  rows={2}
                  value={formData.bioKm || ''}
                  onChange={(e) => setFormData({ ...formData, bioKm: e.target.value })}
                  placeholder={isKm ? 'បទពិសោធន៍ដឹកនាំ និងសមិទ្ធផល...' : 'Career background...'}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold text-xs"
                >
                  {isKm ? 'បោះបង់' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl font-extrabold text-xs shadow-lg shadow-emerald-500/20"
                >
                  {isKm ? 'រក្សាទុក' : 'Save Staff'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Staff Detail View Modal */}
      {viewingStaff && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl relative space-y-5">
            <button
              onClick={() => setViewingStaff(null)}
              className="absolute top-5 right-5 p-2 rounded-full bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-4 border-b border-slate-800 pb-5">
              <img src={viewingStaff.photo} alt={viewingStaff.name} className="w-20 h-20 rounded-2xl object-cover ring-2 ring-emerald-500/50 shadow-lg" />
              <div>
                <h3 className="text-xl font-extrabold text-white">
                  {isKm ? viewingStaff.nameKm || viewingStaff.name : viewingStaff.name}
                </h3>
                <span className="inline-block mt-1 px-3 py-0.5 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-lg text-xs font-bold">
                  {getRoleLabel(viewingStaff.role, viewingStaff)}
                </span>
              </div>
            </div>

            <div className="space-y-3 text-xs text-slate-300">
              {viewingStaff.qualifications && (
                <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 flex items-center space-x-3">
                  <Award className="w-5 h-5 text-amber-400 flex-shrink-0" />
                  <div>
                    <span className="text-[10px] text-slate-500 block uppercase font-bold">{isKm ? 'សញ្ញាបត្រ/អាជ្ញាប័ណ្ណ' : 'Qualifications'}</span>
                    <span className="font-bold text-slate-200">{isKm ? viewingStaff.qualificationsKm || viewingStaff.qualifications : viewingStaff.qualifications}</span>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800">
                  <span className="text-[10px] text-slate-500 block font-bold">{isKm ? 'ទូរស័ព្ទ' : 'Phone'}</span>
                  <span className="font-bold text-white">{viewingStaff.phone || '-'}</span>
                </div>
                <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800">
                  <span className="text-[10px] text-slate-500 block font-bold">{isKm ? 'អ៊ីមែល' : 'Email'}</span>
                  <span className="font-bold text-white truncate block">{viewingStaff.email || '-'}</span>
                </div>
                <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800">
                  <span className="text-[10px] text-slate-500 block font-bold">{isKm ? 'កាលបរិច្ឆេទចូលរួម' : 'Joined Date'}</span>
                  <span className="font-bold text-white">{viewingStaff.joinedDate}</span>
                </div>
                <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800">
                  <span className="text-[10px] text-slate-500 block font-bold">{isKm ? 'ប្រាក់ខែប្រចាំខែ' : 'Monthly Salary'}</span>
                  <span className="font-bold text-emerald-400">${viewingStaff.salaryMonthly?.toLocaleString()}</span>
                </div>
              </div>

              {viewingStaff.bioKm && (
                <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800">
                  <span className="text-[10px] text-slate-500 block font-bold mb-1">{isKm ? 'ជីវប្រវត្តិ' : 'Bio'}</span>
                  <p className="text-slate-300 leading-relaxed">{viewingStaff.bioKm}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingStaffId && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-sm w-full p-6 text-center space-y-4 shadow-2xl">
            <Trash2 className="w-10 h-10 text-rose-500 mx-auto" />
            <h3 className="text-lg font-bold text-white">
              {isKm ? 'តើអ្នកពិតជាចង់លុបសមាជិកនេះមែនទេ?' : 'Confirm Delete Staff Member'}
            </h3>
            <div className="flex justify-center space-x-3 pt-2">
              <button
                onClick={() => setDeletingStaffId(null)}
                className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl font-bold text-xs"
              >
                {isKm ? 'បោះបង់' : 'Cancel'}
              </button>
              <button
                onClick={() => {
                  onDeleteStaff(deletingStaffId);
                  setDeletingStaffId(null);
                }}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl font-bold text-xs"
              >
                {isKm ? 'លុបចេញ' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
