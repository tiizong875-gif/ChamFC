import React, { useState } from 'react';
import { ClubSettings } from '../types';
import { Settings, Shield, Globe, Download, Upload, RotateCcw, Check, Sparkles, Sliders, Dumbbell, Users, DollarSign, Bell, Sun, Moon } from 'lucide-react';

interface SettingsViewProps {
  settings: ClubSettings;
  onUpdateSettings: (newSettings: ClubSettings) => void;
  onExportData: () => void;
  onImportData: (jsonStr: string) => boolean;
  onResetData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  onExportData,
  onImportData,
  onResetData,
}) => {
  const isKm = settings.language === 'km';

  const [formData, setFormData] = useState<ClubSettings>(settings);
  const [importJsonText, setImportJsonText] = useState('');
  const [showImportBox, setShowImportBox] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings(formData);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleToggle = (key: keyof ClubSettings) => {
    const updated = { ...formData, [key]: !formData[key] };
    setFormData(updated);
    onUpdateSettings(updated);
  };

  const handleImportSubmit = () => {
    if (!importJsonText) return;
    const ok = onImportData(importJsonText);
    if (ok) {
      alert(isKm ? 'បញ្ចូលទិន្នន័យបានជោគជ័យ!' : 'Data imported successfully!');
      setShowImportBox(false);
      setImportJsonText('');
      window.location.reload();
    } else {
      alert(isKm ? 'ទិន្នន័យមិនត្រឹមត្រូវ សូមពិនិត្យមើលឡើងវិញ!' : 'Invalid JSON format!');
    }
  };

  return (
    <div className="space-y-6 pb-12 max-w-4xl mx-auto">
      
      {/* Header */}
      <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 shadow-xl">
        <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
          <Settings className="w-6 h-6 text-emerald-400" />
          <span>{isKm ? 'ការកំណត់ប្រព័ន្ធ និងព័ត៌មានក្លឹប' : 'System & Club Settings'}</span>
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          {isKm ? 'កែប្រែព័ត៌មានក្លឹប បើក/បិទមុខងារប្រព័ន្ធ ភាសា និងការរក្សាទុកទិន្នន័យ' : 'Configure club details, feature toggles, language preferences, and data backups'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-slate-900 rounded-3xl border border-slate-800 p-6 sm:p-8 shadow-xl space-y-8">
        
        {/* Language Selection & Theme Mode Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-3 border-b border-slate-800 pb-2">
              <Globe className="w-4 h-4 text-emerald-400" />
              <span>{isKm ? 'ភាសាប្រព័ន្ធ (Language Preference)' : 'Language Setting'}</span>
            </h3>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  const updated = { ...formData, language: 'km' as const };
                  setFormData(updated);
                  onUpdateSettings(updated);
                }}
                className={`flex-1 p-3.5 rounded-2xl border text-center font-bold text-xs sm:text-sm transition-all ${
                  formData.language === 'km'
                    ? 'bg-emerald-500 border-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/10'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                🇰🇭 ភាសាខ្មែរ (Khmer)
              </button>
              <button
                type="button"
                onClick={() => {
                  const updated = { ...formData, language: 'en' as const };
                  setFormData(updated);
                  onUpdateSettings(updated);
                }}
                className={`flex-1 p-3.5 rounded-2xl border text-center font-bold text-xs sm:text-sm transition-all ${
                  formData.language === 'en'
                    ? 'bg-emerald-500 border-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/10'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                🇬🇧 English
              </button>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-3 border-b border-slate-800 pb-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>{isKm ? 'ម៉ូដបង្ហាញផ្ទៃកម្មវិធី (Theme / Mold Mode)' : 'Appearance Theme'}</span>
            </h3>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  const updated = { ...formData, themeMode: 'dark' as const };
                  setFormData(updated);
                  onUpdateSettings(updated);
                }}
                className={`flex-1 p-3.5 rounded-2xl border text-center font-bold text-xs sm:text-sm transition-all flex items-center justify-center space-x-2 ${
                  formData.themeMode !== 'light'
                    ? 'bg-slate-800 border-emerald-500 text-emerald-400 shadow-lg'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <Moon className="w-4 h-4" />
                <span>{isKm ? 'ម៉ូដងងឹត (Dark)' : 'Dark Mode'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const updated = { ...formData, themeMode: 'light' as const };
                  setFormData(updated);
                  onUpdateSettings(updated);
                }}
                className={`flex-1 p-3.5 rounded-2xl border text-center font-bold text-xs sm:text-sm transition-all flex items-center justify-center space-x-2 ${
                  formData.themeMode === 'light'
                    ? 'bg-amber-500 border-amber-400 text-slate-950 shadow-lg'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <Sun className="w-4 h-4" />
                <span>{isKm ? 'ម៉ូដពន្លឺ (Light)' : 'Light Mode'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Feature Controls / Module Toggles Section */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-2">
            <Sliders className="w-4 h-4 text-emerald-400" />
            <span>{isKm ? 'ការកំណត់បញ្ជាបិទ/បើកមុខងារប្រព័ន្ធ (Feature Controls)' : 'Module Toggles & Feature Controls'}</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            
            {/* Toggle 1: Training & Attendance */}
            <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800/80 flex items-center justify-between">
              <div className="flex items-center space-x-3 pr-2">
                <div className="p-2 bg-emerald-500/10 rounded-xl text-emerald-400">
                  <Dumbbell className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-white">
                    {isKm ? 'ការហ្វឹកហាត់ & វត្តមាន' : 'Training & Attendance'}
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    {isKm ? 'បង្ហាញ ឬលាក់ Menu វគ្គហ្វឹកហាត់' : 'Show/hide training module in navbar'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleToggle('showTrainingModule')}
                className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  formData.showTrainingModule !== false ? 'bg-emerald-500' : 'bg-slate-800'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-slate-950 shadow ring-0 transition duration-200 ease-in-out ${
                    formData.showTrainingModule !== false ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Toggle 2: AI Tactics Assistant */}
            <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800/80 flex items-center justify-between">
              <div className="flex items-center space-x-3 pr-2">
                <div className="p-2 bg-purple-500/10 rounded-xl text-purple-400">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-white">
                    {isKm ? 'AI ជំនួយការយុទ្ធសាស្ត្រ' : 'AI Tactics Advisor'}
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    {isKm ? 'បង្ហាញ/លាក់ ប៊ូតុង AI វិភាគ' : 'Enable AI coach assistant button'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleToggle('showAiTacticsAssistant')}
                className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  formData.showAiTacticsAssistant !== false ? 'bg-emerald-500' : 'bg-slate-800'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-slate-950 shadow ring-0 transition duration-200 ease-in-out ${
                    formData.showAiTacticsAssistant !== false ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Toggle 3: Youth Squad Categories */}
            <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800/80 flex items-center justify-between">
              <div className="flex items-center space-x-3 pr-2">
                <div className="p-2 bg-blue-500/10 rounded-xl text-blue-400">
                  <Users className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-white">
                    {isKm ? 'ក្រុមឈុតវ័យក្មេង (U-15 ដល់ U-23)' : 'Youth Squad U-Categories'}
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    {isKm ? 'បើកដំណើរការជម្រើស U-15 ដល់ U-23' : 'Enable sub-age groups for youth squad'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleToggle('showYouthSquads')}
                className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  formData.showYouthSquads !== false ? 'bg-emerald-500' : 'bg-slate-800'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-slate-950 shadow ring-0 transition duration-200 ease-in-out ${
                    formData.showYouthSquads !== false ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Toggle 4: Market Value & Salary */}
            <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800/80 flex items-center justify-between">
              <div className="flex items-center space-x-3 pr-2">
                <div className="p-2 bg-amber-500/10 rounded-xl text-amber-400">
                  <DollarSign className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-white">
                    {isKm ? 'បង្ហាញតម្លៃខ្លួន & ប្រាក់ខែ' : 'Market Value & Salary'}
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    {isKm ? 'បង្ហាញព័ត៌មានហិរញ្ញវត្ថុកីឡាករ' : 'Show financial details on player cards'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleToggle('showSalaryAndMarketValue')}
                className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  formData.showSalaryAndMarketValue !== false ? 'bg-emerald-500' : 'bg-slate-800'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-slate-950 shadow ring-0 transition duration-200 ease-in-out ${
                    formData.showSalaryAndMarketValue !== false ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Toggle 5: Auto-Save Notification Toast */}
            <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800/80 flex items-center justify-between sm:col-span-2">
              <div className="flex items-center space-x-3 pr-2">
                <div className="p-2 bg-indigo-500/10 rounded-xl text-indigo-400">
                  <Bell className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-white">
                    {isKm ? 'ជូនដំណឹងរក្សាទុកទិន្នន័យស្វ័យប្រវត្តិ (Auto-Save Protection)' : 'Auto-Save System Protection'}
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    {isKm ? 'ទិន្នន័យកីឡាករ ការប្រកួត និងការកំណត់ត្រូវបានរក្សាទុកក្នុង LocalStorage ដោយស្វ័យប្រវត្តិនឹងមិនបាត់បង់ឡើយ' : 'Data is saved automatically in browser LocalStorage without data loss'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleToggle('enableAutoSaveToast')}
                className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  formData.enableAutoSaveToast !== false ? 'bg-emerald-500' : 'bg-slate-800'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-slate-950 shadow ring-0 transition duration-200 ease-in-out ${
                    formData.enableAutoSaveToast !== false ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

          </div>
        </div>

        {/* Club Information */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-2">
            <Shield className="w-4 h-4 text-emerald-400" />
            <span>{isKm ? 'ព័ត៌មានក្លឹបបាល់ទាត់' : 'Club Profile Info'}</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                {isKm ? 'ឈ្មោះក្លឹប (អង់គ្លេស)' : 'Club Name (English)'}
              </label>
              <input
                type="text"
                value={formData.clubName}
                onChange={(e) => setFormData({ ...formData, clubName: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                {isKm ? 'ឈ្មោះក្លឹប (ភាសាខ្មែរ)' : 'Club Name (Khmer)'}
              </label>
              <input
                type="text"
                value={formData.clubNameKm}
                onChange={(e) => setFormData({ ...formData, clubNameKm: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                {isKm ? 'ឈ្មោះគ្រូបង្វឹក' : 'Manager Name'}
              </label>
              <input
                type="text"
                value={formData.managerNameKm}
                onChange={(e) => setFormData({ ...formData, managerNameKm: e.target.value, managerName: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                {isKm ? 'ឈ្មោះកីឡដ្ឋាន' : 'Stadium Name'}
              </label>
              <input
                type="text"
                value={formData.stadiumNameKm}
                onChange={(e) => setFormData({ ...formData, stadiumNameKm: e.target.value, stadiumName: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                {isKm ? 'ចំណុះកីឡដ្ឋាន (ទស្សនិកជន)' : 'Stadium Capacity'}
              </label>
              <input
                type="number"
                value={formData.stadiumCapacity}
                onChange={(e) => setFormData({ ...formData, stadiumCapacity: parseInt(e.target.value) || 20000 })}
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                {isKm ? 'រូបភាពឡូហ្គោ/ផ្លាកសញ្ញា (URL)' : 'Club Logo URL'}
              </label>
              <div className="flex items-center space-x-3">
                <input
                  type="url"
                  value={formData.crestUrl}
                  onChange={(e) => setFormData({ ...formData, crestUrl: e.target.value })}
                  placeholder="https://ibb.co/..."
                  className="flex-1 px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500 text-xs sm:text-sm"
                />
                {formData.crestUrl && (
                  <img
                    src={formData.crestUrl.includes('ibb.co/') && !formData.crestUrl.includes('i.ibb.co/')
                      ? `https://i.ibb.co/${formData.crestUrl.split('ibb.co/')[1]?.split('/')[0]}/logo.png`
                      : formData.crestUrl}
                    alt="Logo Preview"
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-xl object-cover ring-2 ring-emerald-500/50 bg-slate-950 flex-shrink-0"
                    onError={(e) => { (e.target as HTMLElement).style.opacity = '0.3'; }}
                  />
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Submit Save Settings */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-800">
          {savedSuccess ? (
            <span className="text-emerald-400 font-bold text-xs flex items-center gap-1">
              <Check className="w-4 h-4" />
              <span>{isKm ? 'រក្សាទុកជោគជ័យ!' : 'Settings saved!'}</span>
            </span>
          ) : <span />}

          <button
            type="submit"
            className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs sm:text-sm rounded-full shadow-lg shadow-emerald-500/10 transition-all hover:scale-105 active:scale-95"
          >
            {isKm ? 'រក្សាទុកការកំណត់' : 'Save Changes'}
          </button>
        </div>
      </form>

      {/* Data Backup & Reset Box */}
      <div className="bg-slate-900 rounded-3xl border border-slate-800 p-6 sm:p-8 shadow-xl space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Download className="w-4 h-4 text-emerald-400" />
          <span>{isKm ? 'គ្រប់គ្រងទិន្នន័យ (Data Backup & Reset)' : 'Data Management'}</span>
        </h3>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={onExportData}
            className="flex items-center space-x-2 px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs sm:text-sm font-bold rounded-full border border-slate-700 transition-all"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            <span>{isKm ? 'ទាញយកទិន្នន័យទុក (Export JSON)' : 'Export Backup'}</span>
          </button>

          <button
            onClick={() => setShowImportBox(!showImportBox)}
            className="flex items-center space-x-2 px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs sm:text-sm font-bold rounded-full border border-slate-700 transition-all"
          >
            <Upload className="w-4 h-4 text-blue-400" />
            <span>{isKm ? 'បញ្ចូលទិន្នន័យឡើងវិញ (Import JSON)' : 'Import Backup'}</span>
          </button>

          <button
            onClick={() => {
              if (confirm(isKm ? 'តើអ្នកពិតជាចង់កំណត់ទិន្នន័យទាំងអស់ឡើងវិញមែនទេ?' : 'Reset all data to defaults?')) {
                onResetData();
              }
            }}
            className="flex items-center space-x-2 px-5 py-2.5 bg-red-950/40 hover:bg-red-900/50 text-red-300 text-xs sm:text-sm font-bold rounded-full border border-red-900/50 transition-all"
          >
            <RotateCcw className="w-4 h-4 text-red-400" />
            <span>{isKm ? 'កំណត់ឡើងវិញទិន្នន័យដើម' : 'Reset All Defaults'}</span>
          </button>
        </div>

        {showImportBox && (
          <div className="mt-4 p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-3">
            <textarea
              rows={4}
              value={importJsonText}
              onChange={(e) => setImportJsonText(e.target.value)}
              placeholder="Paste JSON backup data here..."
              className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white font-mono"
            />
            <button
              onClick={handleImportSubmit}
              className="px-5 py-2 bg-emerald-500 text-slate-950 font-bold text-xs rounded-full shadow"
            >
              {isKm ? 'បញ្ចូលទិន្នន័យ' : 'Confirm Import'}
            </button>
          </div>
        )}
      </div>

    </div>
  );
};
