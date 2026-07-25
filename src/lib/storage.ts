import { Player, Match, TacticalFormation, ClubSettings, ClubStats, TrainingSession, StaffMember } from '../types';
import { DEFAULT_CLUB_SETTINGS, INITIAL_PLAYERS, INITIAL_MATCHES, DEFAULT_FORMATIONS, DEFAULT_CLUB_STATS, INITIAL_TRAINING_SESSIONS, INITIAL_STAFF } from '../data/mockData';

const STORAGE_KEYS = {
  PLAYERS: 'fcm_players_data_v2',
  MATCHES: 'fcm_matches_data_v1',
  FORMATIONS: 'fcm_formations_data_v1',
  SETTINGS: 'fcm_settings_data_v5',
  STATS: 'fcm_stats_data_v1',
  TRAINING: 'fcm_training_data_v1',
  STAFF: 'fcm_staff_data_v1',
};

// Safe localStorage JSON getter
function getStored<T>(key: string, defaultValue: T): T {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (err) {
    console.error(`Error reading ${key} from localStorage`, err);
    return defaultValue;
  }
}

// Safe localStorage JSON setter
function setStored<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error(`Error saving ${key} to localStorage`, err);
  }
}

export const StorageManager = {
  getPlayers(): Player[] {
    return getStored<Player[]>(STORAGE_KEYS.PLAYERS, INITIAL_PLAYERS);
  },
  savePlayers(players: Player[]): void {
    setStored(STORAGE_KEYS.PLAYERS, players);
  },

  getMatches(): Match[] {
    return getStored<Match[]>(STORAGE_KEYS.MATCHES, INITIAL_MATCHES);
  },
  saveMatches(matches: Match[]): void {
    setStored(STORAGE_KEYS.MATCHES, matches);
  },

  getFormations(): TacticalFormation[] {
    return getStored<TacticalFormation[]>(STORAGE_KEYS.FORMATIONS, DEFAULT_FORMATIONS);
  },
  saveFormations(formations: TacticalFormation[]): void {
    setStored(STORAGE_KEYS.FORMATIONS, formations);
  },

  getSettings(): ClubSettings {
    return getStored<ClubSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_CLUB_SETTINGS);
  },
  saveSettings(settings: ClubSettings): void {
    setStored(STORAGE_KEYS.SETTINGS, settings);
  },

  getTrainingSessions(): TrainingSession[] {
    return getStored<TrainingSession[]>(STORAGE_KEYS.TRAINING, INITIAL_TRAINING_SESSIONS);
  },
  saveTrainingSessions(sessions: TrainingSession[]): void {
    setStored(STORAGE_KEYS.TRAINING, sessions);
  },

  getStaff(): StaffMember[] {
    return getStored<StaffMember[]>(STORAGE_KEYS.STAFF, INITIAL_STAFF);
  },
  saveStaff(staff: StaffMember[]): void {
    setStored(STORAGE_KEYS.STAFF, staff);
  },

  getStats(): ClubStats {
    const matches = this.getMatches();
    const completedMatches = matches.filter((m) => m.status === 'Completed');
    
    let wins = 0;
    let draws = 0;
    let losses = 0;
    let goalsFor = 0;
    let goalsAgainst = 0;

    completedMatches.forEach((m) => {
      const home = m.homeScore ?? 0;
      const away = m.awayScore ?? 0;
      if (m.isHome) {
        goalsFor += home;
        goalsAgainst += away;
        if (home > away) wins++;
        else if (home === away) draws++;
        else losses++;
      } else {
        goalsFor += away;
        goalsAgainst += home;
        if (away > home) wins++;
        else if (home === away) draws++;
        else losses++;
      }
    });

    const played = completedMatches.length;
    const points = wins * 3 + draws * 1;

    return {
      played: played || DEFAULT_CLUB_STATS.played,
      wins: played ? wins : DEFAULT_CLUB_STATS.wins,
      draws: played ? draws : DEFAULT_CLUB_STATS.draws,
      losses: played ? losses : DEFAULT_CLUB_STATS.losses,
      goalsFor: played ? goalsFor : DEFAULT_CLUB_STATS.goalsFor,
      goalsAgainst: played ? goalsAgainst : DEFAULT_CLUB_STATS.goalsAgainst,
      points: played ? points : DEFAULT_CLUB_STATS.points,
      rankPosition: DEFAULT_CLUB_STATS.rankPosition,
    };
  },

  resetAll(): void {
    localStorage.removeItem(STORAGE_KEYS.PLAYERS);
    localStorage.removeItem(STORAGE_KEYS.MATCHES);
    localStorage.removeItem(STORAGE_KEYS.FORMATIONS);
    localStorage.removeItem(STORAGE_KEYS.SETTINGS);
    localStorage.removeItem(STORAGE_KEYS.STATS);
    localStorage.removeItem(STORAGE_KEYS.TRAINING);
    localStorage.removeItem(STORAGE_KEYS.STAFF);
  },

  exportDataJson(): string {
    const data = {
      players: this.getPlayers(),
      staff: this.getStaff(),
      matches: this.getMatches(),
      formations: this.getFormations(),
      settings: this.getSettings(),
      trainingSessions: this.getTrainingSessions(),
      exportedAt: new Date().toISOString(),
    };
    return JSON.stringify(data, null, 2);
  },

  importDataJson(jsonStr: string): boolean {
    try {
      const parsed = JSON.parse(jsonStr);
      if (parsed.players && Array.isArray(parsed.players)) {
        this.savePlayers(parsed.players);
      }
      if (parsed.staff && Array.isArray(parsed.staff)) {
        this.saveStaff(parsed.staff);
      }
      if (parsed.matches && Array.isArray(parsed.matches)) {
        this.saveMatches(parsed.matches);
      }
      if (parsed.formations && Array.isArray(parsed.formations)) {
        this.saveFormations(parsed.formations);
      }
      if (parsed.settings && typeof parsed.settings === 'object') {
        this.saveSettings(parsed.settings);
      }
      if (parsed.trainingSessions && Array.isArray(parsed.trainingSessions)) {
        this.saveTrainingSessions(parsed.trainingSessions);
      }
      return true;
    } catch (err) {
      console.error('Failed to import data JSON', err);
      return false;
    }
  },
};
