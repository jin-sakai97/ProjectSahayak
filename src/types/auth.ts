export interface User {
  id: string;
  email: string;
  name?: string;
  phone?: string;
  state?: string;
  role?: 'user' | 'official' | 'admin';
  created_at: string;
  last_active: string;
  preferences: UserPreferences;
  profile: UserProfile;
}

export interface UserPreferences {
  categories: string[];
  complexity: 'low' | 'medium' | 'high' | 'all';
  notifications: {
    email: boolean;
    sms: boolean;
    deadlines: boolean;
    new_schemes: boolean;
  };
  language: 'en' | 'hi';
}

export interface UserProfile {
  age?: number;
  income_bracket?: string;
  occupation?: string;
  education_level?: string;
  rural_urban?: 'rural' | 'urban';
  family_income?: number;
  gender?: 'male' | 'female' | 'other';
  marital_status?: 'single' | 'married' | 'divorced' | 'widowed';
  is_student?: boolean;
  caste_category?: string;
  disability?: boolean;
  electricity_bill_range?: string;
  kyc_status?: boolean;
  state?: string;
}

export interface UserQuizHistory {
  id: string;
  user_id: string;
  quiz_date: string;
  responses: import('./index').UserResponse;
  matches: import('./index').SchemeMatch[];
  completed: boolean;
}

export interface SavedScheme {
  id: string;
  user_id: string;
  scheme_id: string;
  saved_date: string;
  application_status: 'not_started' | 'in_progress' | 'submitted' | 'approved' | 'rejected';
  documents_collected: string[];
  notes?: string;
  deadline_reminder?: string | null;
}

export interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  hasGuestData: boolean;
}

export interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  register: (email: string, password: string, name?: string) => Promise<void>;
  updateProfile: (profile: Partial<UserProfile>) => Promise<void>;
  updatePreferences: (preferences: Partial<UserPreferences>) => Promise<void>;
  migrateGuestData: () => Promise<import('../services/dataMigrationService').MigrationResult | null>;
  checkGuestData: () => boolean;
  migrationResult?: import('../services/dataMigrationService').MigrationResult | null;
  showMigrationSuccess?: boolean;
  setShowMigrationSuccess?: (show: boolean) => void;
  refreshProfileFromQuiz: () => Promise<boolean>;
}

export interface GuestData {
  userResponse?: import('./index').UserResponse;
  matches?: import('./index').SchemeMatch[];
  checklistItems?: import('./index').ChecklistItem[];
  lastQuizDate?: string;
}
