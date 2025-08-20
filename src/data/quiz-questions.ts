import { QuizQuestion } from '@/types';

export const quizQuestions: QuizQuestion[] = [
  {
    id: 'state',
    field: 'state',
    question: 'Which state do you live in?',
    type: 'select',
    options: [
      'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
      'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
      'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
      'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
      'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
      'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Delhi', 'Jammu & Kashmir',
      'Ladakh', 'Chandigarh', 'Dadra & Nagar Haveli', 'Daman & Diu', 'Lakshadweep',
      'Puducherry', 'Andaman & Nicobar Islands'
    ],
    required: true
  },
  {
    id: 'age',
    field: 'age',
    question: 'What is your age?',
    type: 'number',
    required: true,
    placeholder: 'Enter your age',
    validation: { min: 1, max: 120 }
  },
  {
    id: 'occupation',
    field: 'occupation',
    question: 'What is your primary occupation?',
    type: 'select',
    options: [
      'Student', 'Farmer', 'Gig Worker', 'Domestic Worker', 'Small Business Owner',
      'Government Employee', 'Private Sector Employee', 'Self Employed', 'Unemployed',
      'Retired', 'Homemaker', 'Other'
    ],
    required: true
  },
  {
    id: 'is_student',
    field: 'is_student',
    question: 'Are you currently a student?',
    type: 'boolean',
    required: true
  },
  {
    id: 'education_level',
    field: 'education_level',
    question: 'What is your highest education level?',
    type: 'select',
    options: [
      'Primary (1-5)', 'Upper Primary (6-8)', 'Secondary (9-10)', 'Higher Secondary (11-12)',
      'Diploma', 'Bachelor\'s Degree', 'Master\'s Degree', 'PhD', 'No Formal Education'
    ],
    required: false
  },
  {
    id: 'income_bracket',
    field: 'income_bracket',
    question: 'What is your annual family income?',
    type: 'select',
    options: [
      'Below ₹1 Lakh', '₹1-2.5 Lakhs', '₹2.5-5 Lakhs', '₹5-8 Lakhs',
      '₹8-12 Lakhs', '₹12-20 Lakhs', 'Above ₹20 Lakhs'
    ],
    required: true
  },
  {
    id: 'rural_urban',
    field: 'rural_urban',
    question: 'Do you live in a rural or urban area?',
    type: 'radio',
    options: ['Rural', 'Urban'],
    required: true
  },
  {
    id: 'caste_category',
    field: 'caste_category',
    question: 'What is your caste category? (Optional)',
    type: 'select',
    options: [
      'General', 'OBC', 'SC', 'ST', 'EWS', 'Prefer not to say'
    ],
    required: false
  },
  {
    id: 'disability',
    field: 'disability',
    question: 'Do you have any disability?',
    type: 'boolean',
    required: false
  },
  {
    id: 'electricity_bill_range',
    field: 'electricity_bill_range',
    question: 'What is your average monthly electricity bill?',
    type: 'select',
    options: [
      'Below ₹100', '₹100-300', '₹300-500', '₹500-1000', 'Above ₹1000'
    ],
    required: false
  },
  {
    id: 'kyc_status',
    field: 'kyc_status',
    question: 'Do you have KYC completed? (Aadhaar, PAN, etc.)',
    type: 'boolean',
    required: true
  },
  {
    id: 'gender',
    field: 'gender',
    question: 'What is your gender?',
    type: 'select',
    options: ['Male', 'Female', 'Other', 'Prefer not to say'],
    required: false
  },
  {
    id: 'marital_status',
    field: 'marital_status',
    question: 'What is your marital status?',
    type: 'select',
    options: ['Single', 'Married', 'Divorced', 'Widowed'],
    required: false
  },
  {
    id: 'family_income',
    field: 'family_income',
    question: 'What is your total family income per month? (₹)',
    type: 'number',
    required: false,
    placeholder: 'Enter monthly family income',
    validation: { min: 0 }
  }
];
