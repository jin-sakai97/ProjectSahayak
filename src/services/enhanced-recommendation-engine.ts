import { Scheme } from '@/types';
import { UserProfile, UserPreferences } from '@/types/auth';
import { schemes } from '@/data/schemes';
import { cacheService } from '@/lib/redis';

export interface MLInsights {
  userSegment: string;
  behaviorPattern: string;
  successProbability: number;
  optimalTiming: string;
  riskFactors: string[];
}

export interface MarketTrends {
  trendingSchemes: string[];
  marketDemand: Record<string, number>;
  seasonalFactors: Record<string, number>;
  deadlinePressure: Record<string, number>;
}

export interface ExternalFactors {
  economicConditions: 'recession' | 'stable' | 'growth';
  governmentFocus: string[];
  socialTrends: string[];
  competitionLevel: 'low' | 'medium' | 'high';
}

export interface EnhancedRecommendation {
  scheme: Scheme;
  matchScore: number;
  reasons: RecommendationReason[];
  priority: 'high' | 'medium' | 'low';
  estimatedBenefit: number;
  applicationDifficulty: 'easy' | 'medium' | 'hard';
  deadlineUrgency: 'urgent' | 'soon' | 'flexible';
  successProbability: number;
  mlInsights: MLInsights;
  marketRelevance: number;
  optimalApplicationTime: string;
  riskAssessment: string;
}

export interface RecommendationReason {
  type: 'profile_match' | 'preference_match' | 'behavioral' | 'trending' | 'deadline' | 'complexity' | 'ml_insight' | 'market_trend';
  description: string;
  score: number;
  confidence: number;
}

export class EnhancedRecommendationEngine {
  private static readonly CACHE_TTL = 1800; // 30 minutes
  
  /**
   * Generate comprehensive personalized recommendations with ML insights
   */
  static async generateEnhancedRecommendations(
    userProfile: UserProfile,
    userPreferences: UserPreferences,
    userBehavior?: {
      viewedSchemes: string[];
      savedSchemes: string[];
      appliedSchemes: string[];
      lastActivity: Date;
      successRate: number;
      averageProcessingTime: number;
    },
    externalFactors?: ExternalFactors
  ): Promise<EnhancedRecommendation[]> {
    
    try {
      // Check cache first
      const cacheKey = `enhanced_recs:${this.generateUserHash(userProfile, userBehavior)}`;
      const cached = await cacheService.get<EnhancedRecommendation[]>(cacheKey);
      if (cached) {
        return cached;
      }

      // Generate ML insights
      const mlInsights = await this.generateMLInsights(userProfile, userBehavior);
      
      // Analyze market trends
      const marketTrends = await this.analyzeMarketTrends();
      
      // Get external factors
      const factors = externalFactors || await this.getDefaultExternalFactors();
      
      // Generate recommendations
      const recommendations = await this.generateRecommendationsWithML(
        userProfile, 
        userPreferences, 
        userBehavior, 
        mlInsights, 
        marketTrends, 
        factors
      );
      
      // Cache results
      await cacheService.set(cacheKey, recommendations, { ttl: this.CACHE_TTL });
      
      return recommendations;
      
    } catch (error) {
      console.error('Error generating enhanced recommendations:', error);
      // Fallback to basic recommendations
      return this.generateBasicRecommendations(userProfile, userPreferences, userBehavior);
    }
  }

  /**
   * Generate ML-powered insights about the user
   */
  private static async generateMLInsights(
    userProfile: UserProfile, 
    userBehavior?: any
  ): Promise<MLInsights> {
    
    // User segmentation based on profile
    const userSegment = this.calculateUserSegment(userProfile);
    
    // Behavior pattern analysis
    const behaviorPattern = this.analyzeBehaviorPattern(userBehavior);
    
    // Success probability calculation
    const successProbability = this.calculateSuccessProbability(userProfile, userBehavior);
    
    // Optimal timing analysis
    const optimalTiming = this.calculateOptimalTiming(userProfile, userBehavior);
    
    // Risk factor identification
    const riskFactors = this.identifyRiskFactors(userProfile, userBehavior);
    
    return {
      userSegment,
      behaviorPattern,
      successProbability,
      optimalTiming,
      riskFactors
    };
  }

  /**
   * Analyze current market trends and scheme popularity
   */
  private static async analyzeMarketTrends(): Promise<MarketTrends> {
    
    // Check cache first
    const cached = await cacheService.get<MarketTrends>('market_trends');
    if (cached) {
      return cached;
    }

    // Analyze scheme popularity and demand
    const trendingSchemes = this.getTrendingSchemes();
    const marketDemand = this.calculateMarketDemand();
    const seasonalFactors = this.calculateSeasonalFactors();
    const deadlinePressure = this.calculateDeadlinePressure();
    
    const trends: MarketTrends = {
      trendingSchemes,
      marketDemand,
      seasonalFactors,
      deadlinePressure
    };
    
    // Cache market trends for 1 hour
    await cacheService.set('market_trends', trends, { ttl: 3600 });
    
    return trends;
  }

  /**
   * Generate recommendations combining all factors
   */
  private static async generateRecommendationsWithML(
    userProfile: UserProfile,
    userPreferences: UserPreferences,
    userBehavior: any,
    mlInsights: MLInsights,
    marketTrends: MarketTrends,
    externalFactors: ExternalFactors
  ): Promise<EnhancedRecommendation[]> {
    
    const recommendations: EnhancedRecommendation[] = [];
    
    for (const scheme of schemes) {
      const matchScore = this.calculateEnhancedMatchScore(
        scheme, 
        userProfile, 
        userPreferences, 
        userBehavior,
        mlInsights,
        marketTrends,
        externalFactors
      );
      
      if (matchScore > 0) {
        const reasons = this.generateEnhancedMatchReasons(
          scheme, 
          userProfile, 
          userPreferences, 
          userBehavior,
          mlInsights,
          marketTrends
        );
        
        const priority = this.calculateEnhancedPriority(matchScore, scheme, mlInsights, marketTrends);
        const estimatedBenefit = this.extractBenefitAmount(scheme.benefit);
        const applicationDifficulty = this.assessApplicationDifficulty(scheme);
        const deadlineUrgency = this.assessDeadlineUrgency(scheme);
        const successProbability = this.calculateSchemeSuccessProbability(scheme, userProfile, mlInsights);
        const marketRelevance = this.calculateMarketRelevance(scheme, marketTrends);
        const optimalApplicationTime = this.calculateOptimalApplicationTime(scheme, mlInsights, marketTrends);
        const riskAssessment = this.assessSchemeRisk(scheme, userProfile, mlInsights);
        
        recommendations.push({
          scheme,
          matchScore,
          reasons,
          priority,
          estimatedBenefit,
          applicationDifficulty,
          deadlineUrgency,
          successProbability,
          mlInsights,
          marketRelevance,
          optimalApplicationTime,
          riskAssessment
        });
      }
    }
    
    // Sort by enhanced match score and return top recommendations
    return recommendations
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 25);
  }

  /**
   * Calculate enhanced match score with ML and market factors
   */
  private static calculateEnhancedMatchScore(
    scheme: Scheme,
    userProfile: UserProfile,
    userPreferences: UserPreferences,
    userBehavior: any,
    mlInsights: MLInsights,
    marketTrends: MarketTrends,
    externalFactors: ExternalFactors
  ): number {
    
    let score = 0;
    
    // Base profile matching (35% weight)
    score += this.calculateProfileScore(scheme, userProfile) * 0.35;
    
    // Preference matching (25% weight)
    score += this.calculatePreferenceScore(scheme, userPreferences) * 0.25;
    
    // Behavioral analysis (20% weight)
    if (userBehavior) {
      score += this.calculateBehavioralScore(scheme, userBehavior) * 0.20;
    }
    
    // ML insights (10% weight)
    score += this.calculateMLInsightScore(scheme, mlInsights) * 0.10;
    
    // Market trends (10% weight)
    score += this.calculateMarketTrendScore(scheme, marketTrends) * 0.10;
    
    return Math.round(score);
  }

  /**
   * Calculate ML insight score
   */
  private static calculateMLInsightScore(scheme: Scheme, mlInsights: MLInsights): number {
    let score = 0;
    
    // User segment matching
    if (this.matchesUserSegment(scheme, mlInsights.userSegment)) {
      score += 30;
    }
    
    // Success probability boost
    if (mlInsights.successProbability > 0.8) {
      score += 25;
    } else if (mlInsights.successProbability > 0.6) {
      score += 15;
    }
    
    // Risk factor consideration
    const riskPenalty = mlInsights.riskFactors.length * 5;
    score = Math.max(0, score - riskPenalty);
    
    return Math.min(score, 100);
  }

  /**
   * Calculate market trend score
   */
  private static calculateMarketTrendScore(scheme: Scheme, marketTrends: MarketTrends): number {
    let score = 0;
    
    // Trending schemes boost
    if (marketTrends.trendingSchemes.includes(scheme.id)) {
      score += 40;
    }
    
    // Market demand consideration
    const demand = marketTrends.marketDemand[scheme.id] || 0;
    score += Math.min(demand * 10, 30);
    
    // Seasonal factors
    const seasonal = marketTrends.seasonalFactors[scheme.id] || 0;
    score += seasonal * 20;
    
    // Deadline pressure
    const pressure = marketTrends.deadlinePressure[scheme.id] || 0;
    score += pressure * 10;
    
    return Math.min(score, 100);
  }

  /**
   * Calculate optimal application time
   */
  private static calculateOptimalApplicationTime(
    scheme: Scheme, 
    mlInsights: MLInsights, 
    marketTrends: MarketTrends
  ): string {
    
    const now = new Date();
    const schemeDeadline = scheme.deadline ? new Date(scheme.deadline) : null;
    
    if (!schemeDeadline || scheme.deadline === 'rolling') {
      return 'Anytime - Rolling deadline';
    }
    
    const daysUntilDeadline = Math.floor((schemeDeadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysUntilDeadline <= 7) {
      return 'Immediate - Deadline approaching';
    } else if (daysUntilDeadline <= 30) {
      return 'Within 2 weeks - Optimal timing';
    } else if (daysUntilDeadline <= 90) {
      return 'Within 1 month - Good timing';
    } else {
      return 'Flexible - Early application recommended';
    }
  }

  /**
   * Assess scheme-specific risk
   */
  private static assessSchemeRisk(scheme: Scheme, userProfile: UserProfile, mlInsights: MLInsights): string {
    const risks: string[] = [];
    
    // Document complexity risk
    if (scheme.docs && scheme.docs.length > 5) {
      risks.push('High document requirements');
    }
    
    // Deadline risk
    if (scheme.deadline && scheme.deadline !== 'rolling') {
      const deadline = new Date(scheme.deadline);
      const now = new Date();
      const daysUntilDeadline = Math.floor((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysUntilDeadline <= 7) {
        risks.push('Tight deadline');
      }
    }
    
    // User-specific risks
    if (mlInsights.riskFactors.length > 0) {
      risks.push(...mlInsights.riskFactors);
    }
    
    if (risks.length === 0) {
      return 'Low risk - Good candidate';
    } else if (risks.length <= 2) {
      return `Medium risk - ${risks.join(', ')}`;
    } else {
      return `High risk - ${risks.slice(0, 3).join(', ')}`;
    }
  }

  // Helper methods
  private static calculateUserSegment(userProfile: UserProfile): string {
    if (userProfile.is_student) return 'student';
    if (userProfile.age && userProfile.age < 25) return 'young_professional';
    if (userProfile.age && userProfile.age > 60) return 'senior_citizen';
    if (userProfile.income_bracket && userProfile.income_bracket.includes('low')) return 'low_income';
    return 'general';
  }

  private static analyzeBehaviorPattern(userBehavior: any): string {
    if (!userBehavior) return 'new_user';
    
    const { successRate, averageProcessingTime } = userBehavior;
    
    if (successRate > 0.8) return 'high_achiever';
    if (successRate > 0.6) return 'consistent_applicant';
    if (averageProcessingTime < 7) return 'fast_applicant';
    return 'standard_user';
  }

  private static calculateSuccessProbability(userProfile: UserProfile, userBehavior: any): number {
    let probability = 0.5; // Base probability
    
    // Profile-based adjustments
    if (userProfile.kyc_status) probability += 0.1;
    if (userProfile.is_student) probability += 0.05;
    if (userProfile.disability) probability += 0.05;
    
    // Behavior-based adjustments
    if (userBehavior?.successRate) {
      probability += userBehavior.successRate * 0.2;
    }
    
    return Math.min(Math.max(probability, 0.1), 0.95);
  }

  private static calculateOptimalTiming(userProfile: UserProfile, userBehavior: any): string {
    // Simple timing logic - can be enhanced with ML
    const now = new Date();
    const month = now.getMonth();
    
    // Government fiscal year considerations
    if (month >= 3 && month <= 5) return 'Q1 - High activity period';
    if (month >= 8 && month <= 10) return 'Q3 - Moderate activity period';
    return 'Q2/Q4 - Standard period';
  }

  private static identifyRiskFactors(userProfile: UserProfile, userBehavior: any): string[] {
    const risks: string[] = [];
    
    if (!userProfile.kyc_status) risks.push('KYC not completed');
    if (userProfile.income_bracket && userProfile.income_bracket.includes('high')) {
      risks.push('High income may limit eligibility');
    }
    if (userBehavior?.successRate && userBehavior.successRate < 0.4) {
      risks.push('Low historical success rate');
    }
    
    return risks;
  }

  private static getTrendingSchemes(): string[] {
    // Mock trending logic - in real app, this would come from analytics
    return ['scheme_001', 'scheme_005', 'scheme_012', 'scheme_018', 'scheme_025'];
  }

  private static calculateMarketDemand(): Record<string, number> {
    // Mock market demand calculation
    const demand: Record<string, number> = {};
    schemes.forEach(scheme => {
      demand[scheme.id] = Math.random() * 10; // Random demand score
    });
    return demand;
  }

  private static calculateSeasonalFactors(): Record<string, number> {
    // Mock seasonal factors
    const seasonal: Record<string, number> = {};
    schemes.forEach(scheme => {
      seasonal[scheme.id] = Math.random(); // Random seasonal factor
    });
    return seasonal;
  }

  private static calculateDeadlinePressure(): Record<string, number> {
    // Mock deadline pressure calculation
    const pressure: Record<string, number> = {};
    const now = new Date();
    
    schemes.forEach(scheme => {
      if (scheme.deadline && scheme.deadline !== 'rolling') {
        const deadline = new Date(scheme.deadline);
        const daysUntilDeadline = Math.floor((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        
        if (daysUntilDeadline <= 7) {
          pressure[scheme.id] = 1.0; // High pressure
        } else if (daysUntilDeadline <= 30) {
          pressure[scheme.id] = 0.7; // Medium pressure
        } else {
          pressure[scheme.id] = 0.3; // Low pressure
        }
      } else {
        pressure[scheme.id] = 0.1; // Rolling deadline
      }
    });
    
    return pressure;
  }

  private static getDefaultExternalFactors(): ExternalFactors {
    return {
      economicConditions: 'stable',
      governmentFocus: ['digital_transformation', 'financial_inclusion'],
      socialTrends: ['online_applications', 'mobile_first'],
      competitionLevel: 'medium'
    };
  }

  private static matchesUserSegment(scheme: Scheme, userSegment: string): boolean {
    // Simple segment matching logic
    if (userSegment === 'student' && scheme.categories.includes('student')) return true;
    if (userSegment === 'senior_citizen' && scheme.categories.includes('senior')) return true;
    if (userSegment === 'low_income' && scheme.categories.includes('low-income')) return true;
    return false;
  }

  private static calculateSchemeSuccessProbability(scheme: Scheme, userProfile: UserProfile, mlInsights: MLInsights): number {
    let probability = 0.6; // Base probability
    
    // Scheme complexity adjustment
    if (scheme.complexity === 'low') probability += 0.2;
    else if (scheme.complexity === 'high') probability -= 0.2;
    
    // User profile adjustments
    if (userProfile.kyc_status) probability += 0.1;
    if (mlInsights.successProbability > 0.7) probability += 0.1;
    
    return Math.min(Math.max(probability, 0.1), 0.95);
  }

  private static calculateMarketRelevance(scheme: Scheme, marketTrends: MarketTrends): number {
    let relevance = 0.5; // Base relevance
    
    if (marketTrends.trendingSchemes.includes(scheme.id)) relevance += 0.3;
    if (marketTrends.marketDemand[scheme.id] > 5) relevance += 0.2;
    
    return Math.min(Math.max(relevance, 0.1), 1.0);
  }

  private static calculateEnhancedPriority(
    matchScore: number, 
    scheme: Scheme, 
    mlInsights: MLInsights, 
    marketTrends: MarketTrends
  ): 'high' | 'medium' | 'low' {
    
    let priorityScore = matchScore;
    
    // ML insights boost
    if (mlInsights.successProbability > 0.8) priorityScore += 20;
    if (mlInsights.riskFactors.length === 0) priorityScore += 15;
    
    // Market trends boost
    if (marketTrends.trendingSchemes.includes(scheme.id)) priorityScore += 25;
    if (marketTrends.deadlinePressure[scheme.id] > 0.7) priorityScore += 20;
    
    if (priorityScore >= 80) return 'high';
    if (priorityScore >= 60) return 'medium';
    return 'low';
  }

  private static generateEnhancedMatchReasons(
    scheme: Scheme,
    userProfile: UserProfile,
    userPreferences: UserPreferences,
    userBehavior: any,
    mlInsights: MLInsights,
    marketTrends: MarketTrends
  ): RecommendationReason[] {
    
    const reasons: RecommendationReason[] = [];
    
    // Profile-based reasons
    if (this.matchesUserSegment(scheme, mlInsights.userSegment)) {
      reasons.push({
        type: 'ml_insight',
        description: `Perfect match for ${mlInsights.userSegment} segment`,
        score: 30,
        confidence: 0.9
      });
    }
    
    // Market trend reasons
    if (marketTrends.trendingSchemes.includes(scheme.id)) {
      reasons.push({
        type: 'market_trend',
        description: 'Currently trending among users',
        score: 25,
        confidence: 0.8
      });
    }
    
    // Success probability reasons
    if (mlInsights.successProbability > 0.8) {
      reasons.push({
        type: 'ml_insight',
        description: 'High success probability based on your profile',
        score: 20,
        confidence: 0.85
      });
    }
    
    // Add other standard reasons...
    // (This would include the existing reason generation logic)
    
    return reasons.sort((a, b) => b.score - a.score);
  }

  // Fallback methods for basic recommendations
  private static generateBasicRecommendations(
    userProfile: UserProfile,
    userPreferences: UserPreferences,
    userBehavior?: any
  ): EnhancedRecommendation[] {
    // Simplified recommendation generation without ML
    return [];
  }

  private static calculateProfileScore(scheme: Scheme, userProfile: UserProfile): number {
    // Basic profile scoring logic
    return 50; // Placeholder
  }

  private static calculatePreferenceScore(scheme: Scheme, userPreferences: UserPreferences): number {
    // Basic preference scoring logic
    return 50; // Placeholder
  }

  private static calculateBehavioralScore(scheme: Scheme, userBehavior: any): number {
    // Basic behavioral scoring logic
    return 50; // Placeholder
  }

  private static extractBenefitAmount(benefit: string): number {
    const match = benefit.match(/₹?(\d+(?:,\d+)*(?:\.\d+)?)/);
    if (match) {
      return parseInt(match[1].replace(/,/g, ''));
    }
    return 0;
  }

  private static assessApplicationDifficulty(scheme: Scheme): 'easy' | 'medium' | 'hard' {
    const docCount = scheme.docs?.length || 0;
    const complexity = scheme.complexity;
    
    if (complexity === 'low' || docCount <= 3) return 'easy';
    if (complexity === 'high' || docCount >= 6) return 'hard';
    return 'medium';
  }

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

  private static generateUserHash(userProfile: UserProfile, userBehavior?: any): string {
    const data = { profile: userProfile, behavior: userBehavior };
    const string = JSON.stringify(data);
    let hash = 0;
    for (let i = 0; i < string.length; i++) {
      const char = string.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash).toString(36);
  }
}
