export type Language = 'km' | 'en';

export type PlayerPosition = 'GK' | 'CB' | 'LB' | 'RB' | 'LWB' | 'RWB' | 'CDM' | 'CM' | 'CAM' | 'LM' | 'RM' | 'LW' | 'RW' | 'ST' | 'CF';

export type PositionCategory = 'Goalkeeper' | 'Defender' | 'Midfielder' | 'Forward';

export type PlayerStatus = 'Ready' | 'Injured' | 'Suspended' | 'Benched' | 'Resting';

export type StaffRole = 
  | 'Head Coach' 
  | 'Assistant Coach' 
  | 'Goalkeeper Coach' 
  | 'Fitness Coach' 
  | 'Medical / Physio' 
  | 'Tactical Analyst' 
  | 'Kit Manager' 
  | 'Club Official / Admin' 
  | 'Other';

export interface StaffMember {
  id: string;
  name: string;
  nameKm: string;
  role: StaffRole;
  roleKm?: string;
  photo: string;
  phone?: string;
  email?: string;
  joinedDate: string;
  salaryMonthly?: number;
  status: 'Active' | 'On Leave' | 'Inactive';
  bio?: string;
  bioKm?: string;
  qualifications?: string; // e.g. "AFC A License", "Master of Physiotherapy"
  qualificationsKm?: string;
}

export type PreferredFoot = 'Right' | 'Left' | 'Both' | 'ស្តាំ' | 'ឆ្វេង' | 'សងខាង';

export type SquadType = 'First Team' | 'B Team' | 'Youth Team' | 'Youth U-15' | 'Youth U-17' | 'Youth U-18' | 'Youth U-19' | 'Youth U-21' | 'Youth U-23';

export type AttendanceStatus = 'Present' | 'Absent' | 'Excused' | 'Late' | 'Injured';

export interface PlayerAttendanceRecord {
  playerId: string;
  playerName: string;
  playerNameKm?: string;
  status: AttendanceStatus;
  reason?: string; // Reason for absence or lateness (e.g., 'សុំច្បាប់', 'មានធុរៈផ្ទាល់ខ្លួន', 'ឈឺ/ជំងឺ')
}

export interface TrainingSession {
  id: string;
  title: string;
  titleKm: string;
  sessionDate: string; // YYYY-MM-DD
  sessionTime: string; // HH:mm
  location: string;
  locationKm: string;
  coachName: string;
  focusTopic: string; // e.g. "សមយុទ្ធប្រយុទ្ធ", "កាយសម្បទា", "បច្ចេកទេសប៉ះបាល់"
  squadTypeTarget?: string; // e.g. 'All' or 'First Team' or 'Youth U-19'
  notes?: string;
  notesKm?: string;
  attendance: PlayerAttendanceRecord[];
}

export interface InjuryRecord {
  id: string;
  injuryName: string; // e.g. "គ្រេចកជើង (Ankle Sprain)", "ដាច់សរសៃពួរ (ACL Tear)"
  injuryNameKm?: string;
  startDate: string; // YYYY-MM-DD
  expectedReturnDate: string; // YYYY-MM-DD
  severity: 'Minor' | 'Moderate' | 'Severe' | 'Critical';
  status: 'Active' | 'Recovered' | 'Rehabilitation';
  notes?: string;
  notesKm?: string;
}

export interface Player {
  id: string;
  name: string;
  nameKm: string;
  jerseyNumber: number;
  position: PlayerPosition;
  positionCategory: PositionCategory;
  squadType?: SquadType; // 'First Team' | 'B Team' | 'Youth Team'
  photo: string;
  age: number;
  heightCm: number;
  weightKg: number;
  preferredFoot: PreferredFoot;
  nationality: string;
  nationalityKm: string;
  status: PlayerStatus;
  marketValue: number; // in USD
  salaryMonthly: number; // in USD
  matchesPlayed: number;
  goals: number;
  assists: number;
  yellowCards: number;
  redCards: number;
  rating: number; // 0 - 10 rating
  stamina: number; // 0 - 100 percentage
  overallRating: number; // 50 - 99 rating
  joinedDate: string;
  bio?: string;
  bioKm?: string;
  injuryLog?: InjuryRecord[];
  currentInjury?: InjuryRecord;
}

export interface MatchGoal {
  id: string;
  playerId: string;
  playerName: string;
  minute: number;
  isPenalty?: boolean;
  isOwnGoal?: boolean;
  assistPlayerId?: string;
  assistPlayerName?: string;
}

export interface MatchCard {
  id: string;
  playerId: string;
  playerName: string;
  type: 'yellow' | 'red';
  minute: number;
}

export type CompetitionType = 'Cambodian Premier League' | 'Hun Sen Cup' | 'AFC Cup' | 'International Friendly' | 'Pre-Season Friendly';

export type MatchStatus = 'Scheduled' | 'Completed' | 'Postponed' | 'Live';

export interface Match {
  id: string;
  gameweek: number;
  opponent: string;
  opponentKm: string;
  opponentLogo?: string;
  isHome: boolean;
  homeScore?: number;
  awayScore?: number;
  matchDate: string; // YYYY-MM-DD
  matchTime: string; // HH:mm
  venue: string;
  venueKm: string;
  competition: CompetitionType;
  status: MatchStatus;
  possessionHome?: number; // e.g. 55
  shotsHome?: number;
  shotsAway?: number;
  shotsOnTargetHome?: number;
  shotsOnTargetAway?: number;
  goalsHome?: MatchGoal[];
  goalsAway?: MatchGoal[];
  cards?: MatchCard[];
  playerOfTheMatchId?: string;
  tacticsUsed?: string;
  notes?: string;
  notesKm?: string;
}

export interface FormationPosition {
  id: string;
  slotName: string; // e.g. 'GK', 'CB1', 'ST'
  slotKm: string;
  category: PositionCategory;
  x: number; // 0 - 100 pitch percentage X
  y: number; // 0 - 100 pitch percentage Y
  assignedPlayerId?: string;
}

export interface TacticalFormation {
  id: string;
  name: string; // e.g. '4-3-3', '4-2-3-1'
  positions: FormationPosition[];
}

export interface ClubSettings {
  clubName: string;
  clubNameKm: string;
  shortName: string;
  crestUrl: string;
  managerName: string;
  managerNameKm: string;
  stadiumName: string;
  stadiumNameKm: string;
  stadiumCapacity: number;
  foundedYear: number;
  primaryColor: string;
  secondaryColor: string;
  language: Language;
  currency: 'USD' | 'KHR';
  season: string;
  // Feature Toggles & Control Settings
  themeMode?: 'dark' | 'light';
  showTrainingModule?: boolean;
  showAiTacticsAssistant?: boolean;
  showYouthSquads?: boolean;
  enableAutoSaveToast?: boolean;
  showSalaryAndMarketValue?: boolean;
}

export interface ClubStats {
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  points: number;
  rankPosition: number;
}
