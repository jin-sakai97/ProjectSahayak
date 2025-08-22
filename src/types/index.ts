export interface Scheme {
  id: string;
  name: string;
  jurisdiction: 'central' | 'state' | 'municipal' | 'ngo';
  state?: string;
  categories: string[];
  eligibility_rules: EligibilityRule[];
  benefit: string;
  deadline: string;
  docs: string[];
  apply_url: string;
  complexity: 'low' | 'medium' | 'high';
  description?: string;
  priority_weight: number;
}

export interface EligibilityRule {
  field: string;
  operator: '==' | '!=' | '>=' | '<=' | '>' | '<' | 'in' | 'not_in';
  value: string | number | boolean | string[];
  condition?: 'AND' | 'OR';
}

export interface UserResponse {
  age: number;
  income_bracket: string;
  state: string;
  occupation: string;
  is_student: boolean;
  caste_category?: string;
  disability?: boolean;
  electricity_bill_range?: string;
  kyc_status: boolean;
  education_level?: string;
  family_income?: number;
  rural_urban: 'rural' | 'urban';
  gender?: 'male' | 'female' | 'other';
  marital_status?: 'single' | 'married' | 'divorced' | 'widowed';
}

export interface QuizQuestion {
  id: string;
  field: keyof UserResponse;
  question: string;
  type: 'number' | 'select' | 'boolean' | 'radio';
  options?: string[];
  required: boolean;
  placeholder?: string;
  validation?: {
    min?: number;
    max?: number;
    pattern?: string;
  };
}

export interface SchemeMatch {
  scheme: Scheme;
  score: number;
  matched_rules: number;
  total_rules: number;
  eligibility_percentage: number;
}

export interface ChecklistItem {
  id: string;
  document: string;
  description: string;
  how_to_get?: string;
  is_required: boolean;
  status: 'pending' | 'collected' | 'not_needed';
}
