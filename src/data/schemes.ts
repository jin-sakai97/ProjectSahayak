import { Scheme } from '@/types';

export const schemes: Scheme[] = [
  // Central Schemes
  {
    id: 'pm-kisan',
    name: 'PM-KISAN Samman Nidhi',
    jurisdiction: 'central',
    categories: ['farmer', 'rural'],
    eligibility_rules: [
      { field: 'occupation', operator: '==', value: 'Farmer' },
      { field: 'rural_urban', operator: '==', value: 'rural' },
      { field: 'age', operator: '>=', value: 18 }
    ],
    benefit: '₹6,000 per year',
    deadline: 'rolling',
    docs: ['Aadhaar', 'Land Records', 'Bank Account', 'Income Certificate'],
    apply_url: 'https://pmkisan.gov.in',
    complexity: 'low',
    description: 'Direct income support of ₹6,000 per year to eligible farmer families',
    priority_weight: 10
  },
  {
    id: 'pm-ujjwala',
    name: 'PM Ujjwala Yojana',
    jurisdiction: 'central',
    categories: ['rural', 'low-income'],
    eligibility_rules: [
      { field: 'rural_urban', operator: '==', value: 'rural' },
      { field: 'income_bracket', operator: 'in', value: ['Below ₹1 Lakh', '₹1-2.5 Lakhs'] }
    ],
    benefit: 'Free LPG Connection',
    deadline: 'rolling',
    docs: ['Aadhaar', 'Income Certificate', 'BPL Certificate', 'Bank Account'],
    apply_url: 'https://pmuy.gov.in',
    complexity: 'medium',
    description: 'Free LPG connection to women from BPL households',
    priority_weight: 8
  },
  {
    id: 'pm-ayushman',
    name: 'PM Ayushman Bharat Yojana',
    jurisdiction: 'central',
    categories: ['health', 'low-income'],
    eligibility_rules: [
      { field: 'income_bracket', operator: 'in', value: ['Below ₹1 Lakh', '₹1-2.5 Lakhs'] }
    ],
    benefit: '₹5 Lakhs health coverage',
    deadline: 'rolling',
    docs: ['Aadhaar', 'Income Certificate', 'Caste Certificate', 'BPL Card'],
    apply_url: 'https://pmjay.gov.in',
    complexity: 'low',
    description: 'Health insurance coverage of ₹5 lakhs per family per year',
    priority_weight: 9
  },
  {
    id: 'pm-scholarship',
    name: 'PM Scholarship for Higher Education',
    jurisdiction: 'central',
    categories: ['student', 'low-income'],
    eligibility_rules: [
      { field: 'is_student', operator: '==', value: true },
      { field: 'education_level', operator: 'in', value: ['Bachelor\'s Degree', 'Master\'s Degree'] },
      { field: 'income_bracket', operator: 'in', value: ['Below ₹1 Lakh', '₹1-2.5 Lakhs'] }
    ],
    benefit: '₹25,000 - ₹50,000 per year',
    deadline: 'August 31',
    docs: ['Aadhaar', 'Income Certificate', 'Caste Certificate', 'Bonafide Certificate', 'Bank Passbook'],
    apply_url: 'https://scholarships.gov.in',
    complexity: 'medium',
    description: 'Scholarship for students from minority communities pursuing higher education',
    priority_weight: 7
  },
  {
    id: 'pm-fasal-bima',
    name: 'PM Fasal Bima Yojana',
    jurisdiction: 'central',
    categories: ['farmer', 'insurance'],
    eligibility_rules: [
      { field: 'occupation', operator: '==', value: 'Farmer' }
    ],
    benefit: 'Crop insurance coverage',
    deadline: 'rolling',
    docs: ['Aadhaar', 'Land Records', 'Bank Account', 'Crop Details'],
    apply_url: 'https://pmfby.gov.in',
    complexity: 'medium',
    description: 'Comprehensive crop insurance scheme for farmers',
    priority_weight: 6
  },
  {
    id: 'pm-svanidhi',
    name: 'PM SVANidhi',
    jurisdiction: 'central',
    categories: ['street-vendor', 'micro-credit'],
    eligibility_rules: [
      { field: 'occupation', operator: '==', value: 'Small Business Owner' },
      { field: 'rural_urban', operator: '==', value: 'urban' }
    ],
    benefit: '₹10,000 - ₹50,000 loan',
    deadline: 'rolling',
    docs: ['Aadhaar', 'Vendor ID Card', 'Bank Account', 'Address Proof'],
    apply_url: 'https://pmsvanidhi.mohua.gov.in',
    complexity: 'medium',
    description: 'Micro-credit facility for street vendors',
    priority_weight: 5
  },
  {
    id: 'pm-kaushal',
    name: 'PM Kaushal Vikas Yojana',
    jurisdiction: 'central',
    categories: ['skill-development', 'youth'],
    eligibility_rules: [
      { field: 'age', operator: '>=', value: 15 },
      { field: 'age', operator: '<=', value: 45 }
    ],
    benefit: 'Free skill training + ₹8,000 stipend',
    deadline: 'rolling',
    docs: ['Aadhaar', 'Educational Certificates', 'Bank Account', 'Passport Photos'],
    apply_url: 'https://pmkvyofficial.org',
    complexity: 'low',
    description: 'Skill development and training program for youth',
    priority_weight: 6
  },
  {
    id: 'pm-gramin-awas',
    name: 'PM Gramin Awas Yojana',
    jurisdiction: 'central',
    categories: ['housing', 'rural', 'low-income'],
    eligibility_rules: [
      { field: 'rural_urban', operator: '==', value: 'rural' },
      { field: 'income_bracket', operator: 'in', value: ['Below ₹1 Lakh', '₹1-2.5 Lakhs'] }
    ],
    benefit: '₹1.2 Lakhs housing assistance',
    deadline: 'rolling',
    docs: ['Aadhaar', 'Income Certificate', 'Land Records', 'Caste Certificate', 'Bank Account'],
    apply_url: 'https://pmayg.nic.in',
    complexity: 'high',
    description: 'Housing assistance for rural poor families',
    priority_weight: 8
  },
  {
    id: 'pm-digital-india',
    name: 'PM Digital India Learning',
    jurisdiction: 'central',
    categories: ['student', 'digital-literacy'],
    eligibility_rules: [
      { field: 'is_student', operator: '==', value: true },
      { field: 'age', operator: '>=', value: 12 }
    ],
    benefit: 'Free digital literacy training',
    deadline: 'rolling',
    docs: ['Aadhaar', 'Student ID', 'Bank Account'],
    apply_url: 'https://digitalindia.gov.in',
    complexity: 'low',
    description: 'Digital literacy and skill development for students',
    priority_weight: 4
  },
  {
    id: 'pm-annadata',
    name: 'PM Annadata Aay Sanrakshan Abhiyan',
    jurisdiction: 'central',
    categories: ['farmer', 'income-support'],
    eligibility_rules: [
      { field: 'occupation', operator: '==', value: 'Farmer' }
    ],
    benefit: '₹2,000 per acre (max 2 acres)',
    deadline: 'rolling',
    docs: ['Aadhaar', 'Land Records', 'Bank Account', 'Crop Details'],
    apply_url: 'https://pmkisan.gov.in',
    complexity: 'medium',
    description: 'Income support for farmers growing specific crops',
    priority_weight: 7
  },

  // Maharashtra State Schemes
  {
    id: 'mh-rajarshi-shahu',
    name: 'Rajarshi Shahu Maharaj Shikshan Shulk Shishyavrutti Yojana',
    jurisdiction: 'state',
    state: 'Maharashtra',
    categories: ['student', 'scholarship', 'mahar'],
    eligibility_rules: [
      { field: 'state', operator: '==', value: 'Maharashtra' },
      { field: 'is_student', operator: '==', value: true },
      { field: 'caste_category', operator: '==', value: 'SC' },
      { field: 'income_bracket', operator: 'in', value: ['Below ₹1 Lakh', '₹1-2.5 Lakhs'] }
    ],
    benefit: '₹50,000 - ₹1 Lakh per year',
    deadline: 'July 31',
    docs: ['Aadhaar', 'Caste Certificate', 'Income Certificate', 'Bonafide Certificate', 'Bank Passbook'],
    apply_url: 'https://mahadbt.maharashtra.gov.in',
    complexity: 'medium',
    description: 'Scholarship for SC students from Maharashtra',
    priority_weight: 9
  },
  {
    id: 'mh-eknari',
    name: 'Eknari Yojana',
    jurisdiction: 'state',
    state: 'Maharashtra',
    categories: ['women', 'entrepreneurship'],
    eligibility_rules: [
      { field: 'state', operator: '==', value: 'Maharashtra' },
      { field: 'gender', operator: '==', value: 'female' },
      { field: 'age', operator: '>=', value: 18 },
      { field: 'age', operator: '<=', value: 55 }
    ],
    benefit: '₹1 Lakh loan + training',
    deadline: 'rolling',
    docs: ['Aadhaar', 'PAN Card', 'Bank Account', 'Business Plan', 'Address Proof'],
    apply_url: 'https://mahadbt.maharashtra.gov.in',
    complexity: 'medium',
    description: 'Women entrepreneurship development scheme',
    priority_weight: 6
  },
  {
    id: 'mh-majhi-kanya-bhagyashree',
    name: 'Majhi Kanya Bhagyashree',
    jurisdiction: 'state',
    state: 'Maharashtra',
    categories: ['girl-child', 'financial-support'],
    eligibility_rules: [
      { field: 'state', operator: '==', value: 'Maharashtra' },
      { field: 'gender', operator: '==', value: 'female' },
      { field: 'age', operator: '<=', value: 18 }
    ],
    benefit: '₹50,000 on 18th birthday',
    deadline: 'rolling',
    docs: ['Aadhaar', 'Birth Certificate', 'Bank Account', 'Parent Aadhaar'],
    apply_url: 'https://mahadbt.maharashtra.gov.in',
    complexity: 'low',
    description: 'Financial support for girl child education',
    priority_weight: 7
  },
  {
    id: 'mh-maharashtra-employment',
    name: 'Maharashtra Employment Generation Scheme',
    jurisdiction: 'state',
    state: 'Maharashtra',
    categories: ['employment', 'youth'],
    eligibility_rules: [
      { field: 'state', operator: '==', value: 'Maharashtra' },
      { field: 'age', operator: '>=', value: 18 },
      { field: 'age', operator: '<=', value: 35 }
    ],
    benefit: '₹10,000 - ₹50,000 assistance',
    deadline: 'rolling',
    docs: ['Aadhaar', 'Educational Certificates', 'Bank Account', 'Project Report'],
    apply_url: 'https://mahadbt.maharashtra.gov.in',
    complexity: 'high',
    description: 'Support for youth to start their own business',
    priority_weight: 5
  },
  {
    id: 'mh-farmer-producer',
    name: 'Maharashtra Farmer Producer Organization',
    jurisdiction: 'state',
    state: 'Maharashtra',
    categories: ['farmer', 'cooperative'],
    eligibility_rules: [
      { field: 'state', operator: '==', value: 'Maharashtra' },
      { field: 'occupation', operator: '==', value: 'Farmer' }
    ],
    benefit: '₹25 Lakhs - ₹1 Crore support',
    deadline: 'rolling',
    docs: ['Aadhaar', 'Land Records', 'Bank Account', 'Organization Registration'],
    apply_url: 'https://mahadbt.maharashtra.gov.in',
    complexity: 'high',
    description: 'Support for farmer producer organizations',
    priority_weight: 6
  },
  {
    id: 'mh-urban-housing',
    name: 'Maharashtra Urban Housing Scheme',
    jurisdiction: 'state',
    state: 'Maharashtra',
    categories: ['housing', 'urban', 'low-income'],
    eligibility_rules: [
      { field: 'state', operator: '==', value: 'Maharashtra' },
      { field: 'rural_urban', operator: '==', value: 'urban' },
      { field: 'income_bracket', operator: 'in', value: ['Below ₹1 Lakh', '₹1-2.5 Lakhs'] }
    ],
    benefit: '₹2.5 Lakhs housing assistance',
    deadline: 'rolling',
    docs: ['Aadhaar', 'Income Certificate', 'Address Proof', 'Bank Account'],
    apply_url: 'https://mhada.maharashtra.gov.in',
    complexity: 'high',
    description: 'Affordable housing for urban poor in Maharashtra',
    priority_weight: 8
  },
  {
    id: 'mh-student-travel',
    name: 'Maharashtra Student Travel Pass',
    jurisdiction: 'state',
    state: 'Maharashtra',
    categories: ['student', 'transport'],
    eligibility_rules: [
      { field: 'state', operator: '==', value: 'Maharashtra' },
      { field: 'is_student', operator: '==', value: true }
    ],
    benefit: '50% discount on bus travel',
    deadline: 'rolling',
    docs: ['Aadhaar', 'Student ID', 'Bonafide Certificate', 'Passport Photos'],
    apply_url: 'https://msrtc.maharashtra.gov.in',
    complexity: 'low',
    description: 'Concessional bus travel for students',
    priority_weight: 4
  },
  {
    id: 'mh-farmer-loan-waiver',
    name: 'Maharashtra Farmer Loan Waiver',
    jurisdiction: 'state',
    state: 'Maharashtra',
    categories: ['farmer', 'debt-relief'],
    eligibility_rules: [
      { field: 'state', operator: '==', value: 'Maharashtra' },
      { field: 'occupation', operator: '==', value: 'Farmer' },
      { field: 'income_bracket', operator: 'in', value: ['Below ₹1 Lakh', '₹1-2.5 Lakhs'] }
    ],
    benefit: 'Up to ₹2 Lakhs loan waiver',
    deadline: 'rolling',
    docs: ['Aadhaar', 'Land Records', 'Loan Documents', 'Bank Statements'],
    apply_url: 'https://mahadbt.maharashtra.gov.in',
    complexity: 'high',
    description: 'Loan waiver for small and marginal farmers',
    priority_weight: 9
  },
  {
    id: 'mh-women-skill',
    name: 'Maharashtra Women Skill Development',
    jurisdiction: 'state',
    state: 'Maharashtra',
    categories: ['women', 'skill-development'],
    eligibility_rules: [
      { field: 'state', operator: '==', value: 'Maharashtra' },
      { field: 'gender', operator: '==', value: 'female' },
      { field: 'age', operator: '>=', value: 18 },
      { field: 'age', operator: '<=', value: 45 }
    ],
    benefit: 'Free training + ₹5,000 stipend',
    deadline: 'rolling',
    docs: ['Aadhaar', 'Educational Certificates', 'Bank Account', 'Passport Photos'],
    apply_url: 'https://mahadbt.maharashtra.gov.in',
    complexity: 'low',
    description: 'Skill development training for women',
    priority_weight: 5
  },
  {
    id: 'mh-disability-support',
    name: 'Maharashtra Disability Support Scheme',
    jurisdiction: 'state',
    state: 'Maharashtra',
    categories: ['disability', 'support'],
    eligibility_rules: [
      { field: 'state', operator: '==', value: 'Maharashtra' },
      { field: 'disability', operator: '==', value: true }
    ],
    benefit: '₹50,000 - ₹1 Lakh assistance',
    deadline: 'rolling',
    docs: ['Aadhaar', 'Disability Certificate', 'Income Certificate', 'Bank Account'],
    apply_url: 'https://mahadbt.maharashtra.gov.in',
    complexity: 'medium',
    description: 'Financial support for persons with disabilities',
    priority_weight: 7
  }
];
