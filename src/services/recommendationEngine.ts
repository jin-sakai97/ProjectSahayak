import { Scheme } from '@/types';
import { UserProfile, UserPreferences } from '@/types/auth';
import { schemes } from '@/data/schemes';

export interface RecommendationReason {
  type: 'profile_match' | 'preference_match' | 'behavioral' | 'trending' | 'deadline' | 'complexity';
  description: string;
  score: number;
}

export interface PersonalizedRecommendation {
  scheme: Scheme;
  matchScore: number;
  reasons: RecommendationReason[];
  priority: 'high' | 'medium' | 'low';
  estimatedBenefit: number;
  applicationDifficulty: 'easy' | 'medium' | 'hard';
  deadlineUrgency: 'urgent' | 'soon' | 'flexible';
}

export class RecommendationEngine {
  
  /**
   * Generate personalized recommendations based on user profile and preferences
   */
  static generateRecommendations(
    userProfile: UserProfile,
    userPreferences: UserPreferences,
    userBehavior?: {
      viewedSchemes: string[];
      savedSchemes: string[];
      appliedSchemes: string[];
      lastActivity: Date;
    }
  ): PersonalizedRecommendation[] {
    
    const recommendations: PersonalizedRecommendation[] = [];
    
    for (const scheme of schemes) {
      const matchScore = this.calculateMatchScore(scheme, userProfile, userPreferences, userBehavior);
      
      if (matchScore > 0) {
        const reasons = this.generateMatchReasons(scheme, userProfile, userPreferences, userBehavior);
        const priority = this.calculatePriority(matchScore, scheme, userBehavior);
        const estimatedBenefit = this.extractBenefitAmount(scheme.benefit);
        const applicationDifficulty = this.assessApplicationDifficulty(scheme);
        const deadlineUrgency = this.assessDeadlineUrgency(scheme);
        
        recommendations.push({
          scheme,
          matchScore,
          reasons,
          priority,
          estimatedBenefit,
          applicationDifficulty,
          deadlineUrgency
        });
      }
    }
    
    // Sort by match score and priority
    return recommendations
      .sort((a, b) => {
        // Primary sort: match score
        if (Math.abs(a.matchScore - b.matchScore) > 10) {
          return b.matchScore - a.matchScore;
        }
        
        // Secondary sort: priority
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        return priorityOrder[b.priority] - priorityOrder[a.priority];
      })
      .slice(0, 20); // Return top 20 recommendations
  }
  
  /**
   * Calculate overall match score for a scheme
   */
  private static calculateMatchScore(
    scheme: Scheme,
    userProfile: UserProfile,
    userPreferences: UserPreferences,
    userBehavior?: Record<string, unknown>
  ): number {
    let score = 0;
    
    // Profile-based scoring (40% weight)
    score += this.calculateProfileScore(scheme, userProfile) * 0.4;
    
    // Preference-based scoring (30% weight)
    score += this.calculatePreferenceScore(scheme, userPreferences) * 0.3;
    
    // Behavioral scoring (20% weight)
    if (userBehavior) {
      score += this.calculateBehavioralScore(scheme, userBehavior) * 0.2;
    }
    
    // Urgency scoring (10% weight)
    score += this.calculateUrgencyScore(scheme) * 0.1;
    
    return Math.round(score);
  }
  
  /**
   * Calculate profile-based match score
   */
  private static calculateProfileScore(scheme: Scheme, userProfile: UserProfile): number {
    let score = 0;
    
    // Age-based matching
    if (userProfile.age && scheme.eligibility_rules) {
      const ageRules = scheme.eligibility_rules.filter(rule => rule.field === 'age');
      if (ageRules.length > 0) {
        const ageMatch = this.evaluateAgeRules(ageRules, userProfile.age);
        score += ageMatch ? 20 : 0;
      }
    }
    
    // Income-based matching
    if (userProfile.income_bracket && scheme.eligibility_rules) {
      const incomeRules = scheme.eligibility_rules.filter(rule => rule.field === 'income_bracket');
      if (incomeRules.length > 0) {
        const incomeMatch = this.evaluateIncomeRules(incomeRules, userProfile.income_bracket);
        score += incomeMatch ? 20 : 0;
      }
    }
    
    // Student status matching
    if (userProfile.is_student !== undefined && scheme.eligibility_rules) {
      const studentRules = scheme.eligibility_rules.filter(rule => rule.field === 'is_student');
      if (studentRules.length > 0) {
        const studentMatch = this.evaluateStudentRules(studentRules, userProfile.is_student);
        score += studentMatch ? 15 : 0;
      }
    }
    
    // Location-based matching
    if (userProfile.rural_urban && scheme.eligibility_rules) {
      const locationRules = scheme.eligibility_rules.filter(rule => rule.field === 'rural_urban');
      if (locationRules.length > 0) {
        const locationMatch = this.evaluateLocationRules(locationRules, userProfile.rural_urban);
        score += locationMatch ? 15 : 0;
      }
    }
    
    // Caste category matching
    if (userProfile.caste_category && scheme.eligibility_rules) {
      const casteRules = scheme.eligibility_rules.filter(rule => rule.field === 'caste_category');
      if (casteRules.length > 0) {
        const casteMatch = this.evaluateCasteRules(casteRules, userProfile.caste_category);
        score += casteMatch ? 15 : 0;
      }
    }
    
    // Disability status matching
    if (userProfile.disability !== undefined && scheme.eligibility_rules) {
      const disabilityRules = scheme.eligibility_rules.filter(rule => rule.field === 'disability');
      if (disabilityRules.length > 0) {
        const disabilityMatch = this.evaluateDisabilityRules(disabilityRules, userProfile.disability);
        score += disabilityMatch ? 15 : 0;
      }
    }
    
    return Math.min(score, 100);
  }
  
  /**
   * Calculate preference-based match score
   */
  private static calculatePreferenceScore(scheme: Scheme, userPreferences: UserPreferences): number {
    let score = 0;
    
    // Category preference matching
    if (userPreferences.categories.length > 0) {
      const schemeCategories = scheme.categories || [];
            const categoryMatches = userPreferences.categories.filter((cat: string) =>
        schemeCategories.includes(cat)
      );
      score += (categoryMatches.length / userPreferences.categories.length) * 40;
    }
    
    // Complexity preference matching
    if (userPreferences.complexity !== 'all') {
      if (scheme.complexity === userPreferences.complexity) {
        score += 30;
      } else if (
        (userPreferences.complexity === 'low' && scheme.complexity === 'medium') ||
        (userPreferences.complexity === 'medium' && scheme.complexity === 'low')
      ) {
        score += 20;
      }
    } else {
      score += 30; // User accepts all complexity levels
    }
    
    // Language preference matching
    if (userPreferences.language === 'hi' && scheme.name.includes('हिंदी')) {
      score += 15;
    } else if (userPreferences.language === 'en') {
      score += 15;
    }
    
    return Math.min(score, 100);
  }
  
  /**
   * Calculate behavioral score based on user interactions
   */
  private static calculateBehavioralScore(scheme: Scheme, userBehavior: Record<string, unknown>): number {
    let score = 0;
    
    // Viewed schemes boost
    if (userBehavior.viewedSchemes.includes(scheme.id)) {
      score += 20;
    }
    
    // Saved schemes boost
    if (userBehavior.savedSchemes.includes(scheme.id)) {
      score += 30;
    }
    
    // Applied schemes boost (similar schemes)
    if (userBehavior.appliedSchemes.length > 0) {
      const similarSchemes = this.findSimilarSchemes(scheme, userBehavior.appliedSchemes);
      score += similarSchemes.length * 10;
    }
    
    // Recency boost
    const daysSinceLastActivity = Math.floor(
      (Date.now() - userBehavior.lastActivity.getTime()) / (1000 * 60 * 60 * 24)
    );
    if (daysSinceLastActivity <= 7) {
      score += 20;
    } else if (daysSinceLastActivity <= 30) {
      score += 10;
    }
    
    return Math.min(score, 100);
  }
  
  /**
   * Calculate urgency score based on deadlines
   */
  private static calculateUrgencyScore(scheme: Scheme): number {
    let score = 0;
    
    if (scheme.deadline === 'rolling') {
      score += 30; // Rolling deadlines are always relevant
    } else if (scheme.deadline) {
      const deadline = new Date(scheme.deadline);
      const now = new Date();
      const daysUntilDeadline = Math.floor((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysUntilDeadline <= 7) {
        score += 50; // Very urgent
      } else if (daysUntilDeadline <= 30) {
        score += 30; // Soon
      } else if (daysUntilDeadline <= 90) {
        score += 20; // Coming up
      }
    }
    
    return Math.min(score, 100);
  }
  
  /**
   * Generate specific reasons for the match
   */
  private static generateMatchReasons(
    scheme: Scheme,
    userProfile: UserProfile,
    userPreferences: UserPreferences,
    userBehavior?: Record<string, unknown>
  ): RecommendationReason[] {
    const reasons: RecommendationReason[] = [];
    
    // Profile-based reasons
    if (userProfile.age && this.evaluateAgeRules(scheme.eligibility_rules, userProfile.age)) {
      reasons.push({
        type: 'profile_match',
        description: `Age ${userProfile.age} matches scheme requirements`,
        score: 20
      });
    }
    
    if (userProfile.income_bracket && this.evaluateIncomeRules(scheme.eligibility_rules, userProfile.income_bracket)) {
      reasons.push({
        type: 'profile_match',
        description: `Income bracket "${userProfile.income_bracket}" qualifies`,
        score: 20
      });
    }
    
    if (userProfile.is_student && this.evaluateStudentRules(scheme.eligibility_rules, userProfile.is_student)) {
      reasons.push({
        type: 'profile_match',
        description: 'Student status matches requirements',
        score: 15
      });
    }
    
    // Preference-based reasons
        if (userPreferences.categories.some((cat: string) => scheme.categories?.includes(cat))) {
      const matchingCategories = userPreferences.categories.filter((cat: string) =>
        scheme.categories?.includes(cat)
      );
      reasons.push({
        type: 'preference_match',
        description: `Matches your interests: ${matchingCategories.join(', ')}`,
        score: 25
      });
    }
    
    if (userPreferences.complexity === scheme.complexity || userPreferences.complexity === 'all') {
      reasons.push({
        type: 'preference_match',
        description: `Complexity level matches your preference`,
        score: 15
      });
    }
    
    // Behavioral reasons
    if (userBehavior?.savedSchemes.includes(scheme.id)) {
      reasons.push({
        type: 'behavioral',
        description: 'You previously saved this scheme',
        score: 30
      });
    }
    
    if (userBehavior?.viewedSchemes.includes(scheme.id)) {
      reasons.push({
        type: 'behavioral',
        description: 'You showed interest in this scheme',
        score: 20
      });
    }
    
    // Urgency reasons
    if (scheme.deadline && scheme.deadline !== 'rolling') {
      const deadline = new Date(scheme.deadline);
      const now = new Date();
      const daysUntilDeadline = Math.floor((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysUntilDeadline <= 7) {
        reasons.push({
          type: 'deadline',
          description: 'Deadline approaching soon!',
          score: 40
        });
      } else if (daysUntilDeadline <= 30) {
        reasons.push({
          type: 'deadline',
          description: 'Deadline in the next month',
          score: 25
        });
      }
    }
    
    return reasons.sort((a, b) => b.score - a.score);
  }
  
  /**
   * Calculate recommendation priority
   */
  private static calculatePriority(matchScore: number, scheme: Scheme, userBehavior?: Record<string, unknown>): 'high' | 'medium' | 'low' {
    if (matchScore >= 80) return 'high';
    if (matchScore >= 60) return 'medium';
    return 'low';
  }
  
  /**
   * Extract numeric benefit amount from benefit string
   */
  private static extractBenefitAmount(benefit: string): number {
    const match = benefit.match(/₹?(\d+(?:,\d+)*(?:\.\d+)?)/);
    if (match) {
      return parseInt(match[1].replace(/,/g, ''));
    }
    return 0;
  }
  
  /**
   * Assess application difficulty
   */
  private static assessApplicationDifficulty(scheme: Scheme): 'easy' | 'medium' | 'hard' {
    const docCount = scheme.docs?.length || 0;
    const complexity = scheme.complexity;
    
    if (complexity === 'low' || docCount <= 3) return 'easy';
    if (complexity === 'high' || docCount >= 6) return 'hard';
    return 'medium';
  }
  
  /**
   * Assess deadline urgency
   */
  private static assessDeadlineUrgency(scheme: Scheme): 'urgent' | 'soon' | 'flexible' {
    if (scheme.deadline === 'rolling') return 'flexible';
    
    if (scheme.deadline) {
      const deadline = new Date(scheme.deadline);
      const now = new Date();
      const daysUntilDeadline = Math.floor((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysUntilDeadline <= 7) return 'urgent';
      if (daysUntilDeadline <= 30) return 'soon';
    }
    
    return 'flexible';
  }
  
  /**
   * Find similar schemes based on categories and complexity
   */
  private static findSimilarSchemes(targetScheme: Scheme, appliedSchemeIds: string[]): string[] {
    const appliedSchemes = schemes.filter(s => appliedSchemeIds.includes(s.id));
    
    return appliedSchemes
      .filter(scheme => 
        scheme.id !== targetScheme.id &&
        (scheme.categories?.some(cat => targetScheme.categories?.includes(cat)) ||
         scheme.complexity === targetScheme.complexity)
      )
      .map(scheme => scheme.id);
  }
  
  // Helper methods for rule evaluation
  private static evaluateAgeRules(rules: Array<{ operator: string; value: number }>, age: number): boolean {
    // Simplified age rule evaluation
    return rules.some(rule => {
      if (rule.operator === '>=' && age >= rule.value) return true;
      if (rule.operator === '<=' && age <= rule.value) return true;
      if (rule.operator === '>' && age > rule.value) return true;
      if (rule.operator === '<' && age < rule.value) return true;
      return false;
    });
  }
  
  private static evaluateIncomeRules(rules: Array<{ operator: string; value: string | string[] }>, incomeBracket: string): boolean {
    return rules.some(rule => {
      if (rule.operator === 'in' && Array.isArray(rule.value)) {
        return rule.value.includes(incomeBracket);
      }
      return rule.value === incomeBracket;
    });
  }
  
  private static evaluateStudentRules(rules: Array<{ value: boolean }>, isStudent: boolean): boolean {
    return rules.some(rule => rule.value === isStudent);
  }
  
  private static evaluateLocationRules(rules: Array<{ value: string }>, location: string): boolean {
    return rules.some(rule => rule.value === location);
  }
  
  private static evaluateCasteRules(rules: Array<{ operator: string; value: string | string[] }>, caste: string): boolean {
    return rules.some(rule => {
      if (rule.operator === 'in' && Array.isArray(rule.value)) {
        return rule.value.includes(caste);
      }
      return rule.value === caste;
    });
  }
  
  private static evaluateDisabilityRules(rules: Array<{ value: boolean }>, hasDisability: boolean): boolean {
    return rules.some(rule => rule.value === hasDisability);
  }
  
  /**
   * Get trending schemes (popular among users)
   */
  static getTrendingSchemes(limit: number = 5): Scheme[] {
    // Mock trending logic - in real app, this would come from analytics
    const trendingIds = ['scheme_001', 'scheme_005', 'scheme_012', 'scheme_018', 'scheme_025'];
    return schemes.filter(scheme => trendingIds.includes(scheme.id)).slice(0, limit);
  }
  
  /**
   * Get deadline-based recommendations
   */
  static getDeadlineBasedRecommendations(limit: number = 5): Scheme[] {
    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    
    return schemes
      .filter(scheme => {
        if (scheme.deadline === 'rolling') return false;
        if (!scheme.deadline) return false;
        
        const deadline = new Date(scheme.deadline);
        return deadline >= now && deadline <= thirtyDaysFromNow;
      })
      .sort((a, b) => new Date(a.deadline!).getTime() - new Date(b.deadline!).getTime())
      .slice(0, limit);
  }
  
  /**
   * Get category-based recommendations
   */
  static getCategoryBasedRecommendations(category: string, limit: number = 5): Scheme[] {
    return schemes
      .filter(scheme => scheme.categories?.includes(category))
      .sort((a, b) => {
        // Sort by benefit amount (descending)
        const benefitA = this.extractBenefitAmount(a.benefit);
        const benefitB = this.extractBenefitAmount(b.benefit);
        return benefitB - benefitA;
      })
      .slice(0, limit);
  }
}
