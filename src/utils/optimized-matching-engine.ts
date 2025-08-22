import { cacheService } from '../lib/cache-service';

export interface EligibilityRule {
  field: string;
  operator: '==' | '!=' | '>' | '<' | '>=' | '<=' | 'in' | 'not_in';
  value: any;
}

export interface Scheme {
  id: string;
  name: string;
  eligibility_rules: EligibilityRule[];
  complexity: string;
  benefit: string;
  deadline: string;
}

export interface UserResponse {
  [key: string]: any;
}

export interface SchemeMatch {
  scheme: Scheme;
  score: number;
  passedRules: number;
  totalRules: number;
  complexity: number;
  benefit: number;
  deadline: Date;
  matchPercentage: number;
}

interface IndexedScheme {
  id: string;
  name: string;
  eligibility_rules: EligibilityRule[];
  complexity: number;
  benefit: number;
  deadline: Date;
  indexedRules: Map<string, EligibilityRule[]>;
}

interface MatchingCache {
  [key: string]: {
    matches: SchemeMatch[];
    timestamp: number;
    ttl: number;
  };
}

export class OptimizedMatchingEngine {
  private static schemeIndex: Map<string, IndexedScheme> = new Map();
  private static schemesCache: MatchingCache | null = null;
  private static readonly CACHE_TTL = 3600; // 1 hour
  private static readonly MIN_ELIGIBILITY_PERCENTAGE = 50;
  private static isInitialized = false;

  /**
   * Preprocess schemes into indexed data structures for faster lookups
   */
  static async preprocessSchemes(schemes: Scheme[]): Promise<void> {
    if (this.isInitialized) {
      console.log('Schemes already preprocessed, skipping...');
      return;
    }

    const startTime = performance.now();
    
    try {
      // Try to load from cache first
      const cachedIndex = await cacheService.get('schemeIndex');
      if (cachedIndex) {
        this.schemeIndex = new Map(cachedIndex);
        this.isInitialized = true;
        console.log(`Loaded ${this.schemeIndex.size} schemes from cache`);
        return;
      }

      // Build index from schemes
      this.buildSchemeIndex(schemes);
      
      // Cache the index
      const indexArray = Array.from(this.schemeIndex.entries());
      await cacheService.set('schemeIndex', indexArray, { ttl: 86400 }); // Cache for 24 hours
      
      this.isInitialized = true;
      
      const endTime = performance.now();
      console.log(`Preprocessed ${schemes.length} schemes in ${(endTime - startTime).toFixed(2)}ms`);
    } catch (error) {
      console.error('Error preprocessing schemes:', error);
      // Fallback to building index without caching
      this.buildSchemeIndex(schemes);
      this.isInitialized = true;
    }
  }

  /**
   * Build index from schemes array
   */
  private static buildSchemeIndex(schemes: Scheme[]): void {
    this.schemeIndex.clear();
    
    schemes.forEach(scheme => {
      // Ensure eligibilityRules exists and is an array
      const eligibilityRules = scheme.eligibility_rules || [];
      
      const indexedScheme: IndexedScheme = {
        id: scheme.id,
        name: scheme.name,
        eligibility_rules: eligibilityRules,
        complexity: this.calculateComplexityScore(scheme.complexity),
        benefit: this.extractBenefitScore(scheme.benefit),
        deadline: new Date(scheme.deadline),
        indexedRules: this.indexRules(eligibilityRules)
      };
      
      this.schemeIndex.set(scheme.id, indexedScheme);
    });
  }

  /**
   * Build index from cached data
   */
  private static buildIndexFromCache(): void {
    try {
      const cachedIndex = localStorage.getItem('schematch:schemeIndex');
      if (cachedIndex) {
        const indexArray = JSON.parse(cachedIndex);
        this.schemeIndex = new Map(indexArray);
        this.isInitialized = true;
      }
    } catch (error) {
      console.error('Error building index from cache:', error);
    }
  }

  /**
   * Calculate complexity score (1-3)
   */
  private static calculateComplexityScore(complexity: string): number {
    const scores: { [key: string]: number } = {
      'low': 1,
      'medium': 2,
      'high': 3
    };
    return scores[complexity.toLowerCase()] || 2;
  }

  /**
   * Extract benefit score (1-3)
   */
  private static extractBenefitScore(benefit: string): number {
    const scores: { [key: string]: number } = {
      'low': 1,
      'medium': 2,
      'high': 3
    };
    return scores[benefit.toLowerCase()] || 2;
  }

  /**
   * Index rules by field for faster lookup
   */
  private static indexRules(rules: EligibilityRule[]): Map<string, EligibilityRule[]> {
    const indexed = new Map<string, EligibilityRule[]>();
    
    // Ensure rules is an array and has items
    if (!Array.isArray(rules) || rules.length === 0) {
      return indexed;
    }
    
    rules.forEach(rule => {
      if (!rule || !rule.field) {
        console.warn('Invalid rule found, skipping:', rule);
        return;
      }
      
      if (!indexed.has(rule.field)) {
        indexed.set(rule.field, []);
      }
      indexed.get(rule.field)!.push(rule);
    });
    
    return indexed;
  }

  /**
   * Find matching schemes for a user response
   */
  static async findMatches(userResponse: UserResponse): Promise<SchemeMatch[]> {
    if (!this.isInitialized) {
      throw new Error('Matching engine not initialized. Call preprocessSchemes first.');
    }

    const startTime = performance.now();
    
    try {
      // Check cache first
      const cacheKey = this.generateUserResponseHash(userResponse);
      const cachedResult = await cacheService.get(`matches:${cacheKey}`);
      
      if (cachedResult) {
        console.log('Cache hit for user response');
        return cachedResult;
      }

      // Process schemes in batches for better performance
      const batchSize = 100;
      const schemeArray = Array.from(this.schemeIndex.values());
      const batches = this.chunkArray(schemeArray, batchSize);
      
      const allMatches: SchemeMatch[] = [];
      
      // Process batches sequentially to avoid overwhelming the system
      for (const batch of batches) {
        const batchMatches = await Promise.all(
          batch.map(scheme => this.evaluateSchemeOptimized(scheme, userResponse))
        );
        
        allMatches.push(...batchMatches.filter(match => match !== null) as SchemeMatch[]);
      }

      // Sort by score and complexity
      const sortedMatches = allMatches.sort((a, b) => {
        if (Math.abs(a.score - b.score) < 0.01) {
          // If scores are similar, prefer simpler schemes
          return a.complexity - b.complexity;
        }
        return b.score - a.score;
      });

      // Cache the result
      await cacheService.set(`matches:${cacheKey}`, sortedMatches, { ttl: this.CACHE_TTL });
      
      const endTime = performance.now();
      console.log(`Found ${sortedMatches.length} matches in ${(endTime - startTime).toFixed(2)}ms`);
      
      return sortedMatches;
    } catch (error) {
      console.error('Error finding matches:', error);
      throw error;
    }
  }

  /**
   * Evaluate a single scheme against user response
   */
  private static async evaluateSchemeOptimized(
    indexedScheme: IndexedScheme, 
    userResponse: UserResponse
  ): Promise<SchemeMatch | null> {
    let score = 0;
    let passedRules = 0;
    const totalRules = indexedScheme.eligibility_rules.length;
    
    // Evaluate each rule
    for (const rule of indexedScheme.eligibility_rules) {
      const fieldValue = userResponse[rule.field];
      if (this.evaluateRuleOptimized(rule, fieldValue)) {
        passedRules++;
        score += 100 / totalRules;
      }
    }

    // Check if user meets minimum eligibility threshold
    const matchPercentage = (passedRules / totalRules) * 100;
    if (matchPercentage < this.MIN_ELIGIBILITY_PERCENTAGE) {
      return null;
    }

    return {
      scheme: {
        id: indexedScheme.id,
        name: indexedScheme.name,
        eligibility_rules: indexedScheme.eligibility_rules,
        complexity: ['low', 'medium', 'high'][indexedScheme.complexity - 1] || 'medium',
        benefit: ['low', 'medium', 'high'][indexedScheme.benefit - 1] || 'medium',
        deadline: indexedScheme.deadline.toISOString()
      },
      score,
      passedRules,
      totalRules,
      complexity: indexedScheme.complexity,
      benefit: indexedScheme.benefit,
      deadline: indexedScheme.deadline,
      matchPercentage
    };
  }

  /**
   * Evaluate a single rule against a field value
   */
  private static evaluateRuleOptimized(rule: EligibilityRule, fieldValue: any): boolean {
    if (fieldValue === undefined || fieldValue === null) {
      return false;
    }

    switch (rule.operator) {
      case '==':
        return fieldValue === rule.value;
      case '!=':
        return fieldValue !== rule.value;
      case '>':
        return Number(fieldValue) > Number(rule.value);
      case '<':
        return Number(fieldValue) < Number(rule.value);
      case '>=':
        return Number(fieldValue) >= Number(rule.value);
      case '<=':
        return Number(fieldValue) <= Number(rule.value);
      case 'in':
        return Array.isArray(rule.value) ? rule.value.includes(fieldValue) : rule.value === fieldValue;
      case 'not_in':
        return Array.isArray(rule.value) ? !rule.value.includes(fieldValue) : rule.value !== fieldValue;
      default:
        return false;
    }
  }

  /**
   * Calculate field score based on rules
   */
  private static calculateFieldScore(field: string, value: any, rules: EligibilityRule[]): number {
    let score = 0;
    let totalRules = 0;
    
    rules.forEach(rule => {
      if (rule.field === field) {
        totalRules++;
        if (this.evaluateRuleOptimized(rule, value)) {
          score += 100;
        }
      }
    });
    
    return totalRules > 0 ? score / totalRules : 0;
  }

  /**
   * Split array into chunks for batch processing
   */
  private static chunkArray<T>(array: T[], size: number): T[][] {
    const chunks: T[][] = [];
    for (let i = 0; i < array.length; i += size) {
      chunks.push(array.slice(i, i + size));
    }
    return chunks;
  }

  /**
   * Get top N matches
   */
  static async getTopMatches(userResponse: UserResponse, limit: number = 10): Promise<SchemeMatch[]> {
    const allMatches = await this.findMatches(userResponse);
    return allMatches.slice(0, limit);
  }

  /**
   * Get eligibility summary
   */
  static async getEligibilitySummary(userResponse: UserResponse) {
    const matches = await this.findMatches(userResponse);
    
    const summary = {
      totalSchemes: this.schemeIndex.size,
      eligibleSchemes: matches.length,
      eligibilityRate: ((matches.length / this.schemeIndex.size) * 100).toFixed(2),
      topMatches: matches.slice(0, 5),
      complexityDistribution: {
        low: matches.filter(m => m.complexity === 1).length,
        medium: matches.filter(m => m.complexity === 2).length,
        high: matches.filter(m => m.complexity === 3).length
      },
      benefitDistribution: {
        low: matches.filter(m => m.benefit === 1).length,
        medium: matches.filter(m => m.benefit === 2).length,
        high: matches.filter(m => m.benefit === 3).length
      }
    };
    
    return summary;
  }

  /**
   * Generate hash for user response to use as cache key
   */
  private static generateUserResponseHash(userResponse: UserResponse): string {
    const sortedKeys = Object.keys(userResponse).sort();
    const hashData = sortedKeys.map(key => `${key}:${userResponse[key]}`).join('|');
    return btoa(hashData).replace(/[^a-zA-Z0-9]/g, '');
  }

  /**
   * Clear all caches
   */
  static async clearCache(): Promise<void> {
    try {
      await cacheService.clear('schemeIndex');
      await cacheService.clear('matches');
      this.schemeIndex.clear();
      this.isInitialized = false;
      console.log('Cache cleared successfully');
    } catch (error) {
      console.error('Error clearing cache:', error);
    }
  }

  /**
   * Get performance metrics
   */
  static getPerformanceMetrics(): { 
    indexedSchemes: number; 
    cacheStatus: string; 
    lastUpdated: number | null;
    isInitialized: boolean;
  } {
    return {
      indexedSchemes: this.schemeIndex.size,
      cacheStatus: this.isInitialized ? 'Active' : 'Not Initialized',
      lastUpdated: this.isInitialized ? Date.now() : null,
      isInitialized: this.isInitialized
    };
  }

  /**
   * Check if engine is ready
   */
  static isReady(): boolean {
    return this.isInitialized && this.schemeIndex.size > 0;
  }
}
