import { Scheme, UserResponse, SchemeMatch, EligibilityRule } from '@/types';

export class MatchingEngine {
  private static evaluateRule(rule: EligibilityRule, userResponse: UserResponse): boolean {
    const fieldValue = userResponse[rule.field as keyof UserResponse];
    
    if (fieldValue === undefined) {
      return false;
    }

    switch (rule.operator) {
      case '==':
        return fieldValue === rule.value;
      case '!=':
        return fieldValue !== rule.value;
      case '>=':
        return Number(fieldValue) >= Number(rule.value);
      case '<=':
        return Number(fieldValue) <= Number(rule.value);
      case '>':
        return Number(fieldValue) > Number(rule.value);
      case '<':
        return Number(fieldValue) < Number(rule.value);
      case 'in':
        return Array.isArray(rule.value) && rule.value.includes(String(fieldValue));
      case 'not_in':
        return Array.isArray(rule.value) && !rule.value.includes(String(fieldValue));
      default:
        return false;
    }
  }

  private static evaluateScheme(scheme: Scheme, userResponse: UserResponse): {
    matchedRules: number;
    totalRules: number;
    eligibilityPercentage: number;
  } {
    let matchedRules = 0;
    const totalRules = scheme.eligibility_rules.length;

    for (const rule of scheme.eligibility_rules) {
      if (this.evaluateRule(rule, userResponse)) {
        matchedRules++;
      }
    }

    const eligibilityPercentage = totalRules > 0 ? (matchedRules / totalRules) * 100 : 0;

    return {
      matchedRules,
      totalRules,
      eligibilityPercentage
    };
  }

  private static calculateScore(
    matchedRules: number,
    totalRules: number,
    scheme: Scheme,
    userResponse: UserResponse
  ): number {
    // Base score: percentage of rules matched
    let score = (matchedRules / totalRules) * 100;

    // Bonus for high priority schemes
    score += scheme.priority_weight;

    // Bonus for schemes with benefits (extract numeric value)
    const benefitMatch = scheme.benefit.match(/₹([\d,]+)/);
    if (benefitMatch) {
      const benefitValue = parseInt(benefitMatch[1].replace(/,/g, ''));
      score += Math.min(benefitValue / 10000, 10); // Cap at 10 points
    }

    // Bonus for low complexity
    if (scheme.complexity === 'low') score += 5;
    else if (scheme.complexity === 'medium') score += 3;

    // Bonus for schemes matching user's state
    if (scheme.state && scheme.state === userResponse.state) {
      score += 8;
    }

    // Bonus for schemes matching user's occupation
    if (scheme.categories.includes(userResponse.occupation.toLowerCase())) {
      score += 5;
    }

    // Bonus for schemes matching user's student status
    if (scheme.categories.includes('student') && userResponse.is_student) {
      score += 5;
    }

    return Math.round(score * 100) / 100; // Round to 2 decimal places
  }

  public static findMatches(userResponse: UserResponse, schemes: Scheme[]): SchemeMatch[] {
    const matches: SchemeMatch[] = [];

    for (const scheme of schemes) {
      const { matchedRules, totalRules, eligibilityPercentage } = this.evaluateScheme(scheme, userResponse);
      
      // Only include schemes where user matches at least 50% of rules
      if (eligibilityPercentage >= 50) {
        const score = this.calculateScore(matchedRules, totalRules, scheme, userResponse);
        
        matches.push({
          scheme,
          score,
          matched_rules: matchedRules,
          total_rules: totalRules,
          eligibility_percentage: eligibilityPercentage
        });
      }
    }

    // Sort by score (highest first)
    return matches.sort((a, b) => b.score - a.score);
  }

  public static getTopMatches(userResponse: UserResponse, schemes: Scheme[], limit: number = 10): SchemeMatch[] {
    const allMatches = this.findMatches(userResponse, schemes);
    return allMatches.slice(0, limit);
  }

  public static getEligibilitySummary(userResponse: UserResponse, schemes: Scheme[]) {
    const matches = this.findMatches(userResponse, schemes);
    
    const totalSchemes = schemes.length;
    const eligibleSchemes = matches.length;
    const highEligibilitySchemes = matches.filter(m => m.eligibility_percentage >= 80).length;
    
    // Calculate total potential benefit
    let totalPotentialBenefit = 0;
    for (const match of matches) {
      const benefitMatch = match.scheme.benefit.match(/₹([\d,]+)/);
      if (benefitMatch) {
        const benefitValue = parseInt(benefitMatch[1].replace(/,/g, ''));
        totalPotentialBenefit += benefitValue;
      }
    }

    return {
      totalSchemes,
      eligibleSchemes,
      highEligibilitySchemes,
      totalPotentialBenefit,
      matches
    };
  }
}
