'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Filter, SortAsc, SortDesc, MessageCircle } from 'lucide-react';
import { schemes } from '@/data/schemes';
import { MatchingEngine } from '@/utils/matching-engine';
import { UserResponse, SchemeMatch } from '@/types';
import SchemeCard from '@/components/SchemeCard';

export default function MatchesPage() {
  const router = useRouter();
  const [userResponse, setUserResponse] = useState<UserResponse | null>(null);
  const [matches, setMatches] = useState<SchemeMatch[]>([]);
  const [filteredMatches, setFilteredMatches] = useState<SchemeMatch[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sortBy, setSortBy] = useState<'score' | 'benefit' | 'complexity'>('score');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedComplexities, setSelectedComplexities] = useState<string[]>([]);

  useEffect(() => {
    // Get user response from localStorage
    const storedResponse = localStorage.getItem('userResponse');
    if (storedResponse) {
      const response = JSON.parse(storedResponse) as UserResponse;
      setUserResponse(response);
      
      // Find matches
      const foundMatches = MatchingEngine.findMatches(response, schemes);
      setMatches(foundMatches);
      setFilteredMatches(foundMatches);
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    // Apply filters and sorting
    let filtered = [...matches];

    // Apply category filter
    if (selectedCategories.length > 0) {
      filtered = filtered.filter(match => 
        match.scheme.categories.some(cat => selectedCategories.includes(cat))
      );
    }

    // Apply complexity filter
    if (selectedComplexities.length > 0) {
      filtered = filtered.filter(match => 
        selectedComplexities.includes(match.scheme.complexity)
      );
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue: number, bValue: number;

      switch (sortBy) {
        case 'score':
          aValue = a.score;
          bValue = b.score;
          break;
        case 'benefit':
          const aBenefit = a.scheme.benefit.match(/₹([\d,]+)/);
          const bBenefit = b.scheme.benefit.match(/₹([\d,]+)/);
          aValue = aBenefit ? parseInt(aBenefit[1].replace(/,/g, '')) : 0;
          bValue = bBenefit ? parseInt(bBenefit[1].replace(/,/g, '')) : 0;
          break;
        case 'complexity':
          const complexityOrder = { low: 3, medium: 2, high: 1 };
          aValue = complexityOrder[a.scheme.complexity];
          bValue = complexityOrder[b.scheme.complexity];
          break;
        default:
          aValue = a.score;
          bValue = b.score;
      }

      if (sortOrder === 'asc') {
        return aValue - bValue;
      } else {
        return bValue - aValue;
      }
    });

    setFilteredMatches(filtered);
  }, [matches, sortBy, sortOrder, selectedCategories, selectedComplexities]);

  const handleGetChecklist = () => {
    if (userResponse) {
      // Store matches for checklist page
      localStorage.setItem('userMatches', JSON.stringify(filteredMatches));
      router.push('/checklist');
    }
  };

  const getUniqueCategories = () => {
    const categories = new Set<string>();
    matches.forEach(match => {
      match.scheme.categories.forEach(cat => categories.add(cat));
    });
    return Array.from(categories);
  };

  const getComplexityLabel = (complexity: string) => {
    switch (complexity) {
      case 'low': return 'Low Paperwork';
      case 'medium': return 'Medium Paperwork';
      case 'high': return 'High Paperwork';
      default: return complexity;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Finding your matches...</p>
        </div>
      </div>
    );
  }

  if (!userResponse || matches.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">No Matches Found</h1>
          <p className="text-gray-600 mb-6">
            We couldn&apos;t find any schemes that match your profile. Try updating your information or check back later.
          </p>
          <button
            onClick={() => router.push('/quiz')}
            className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
          >
            Retake Quiz
          </button>
        </div>
      </div>
    );
  }

  const summary = MatchingEngine.getEligibilitySummary(userResponse, schemes);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Your Matches
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            We found {matches.length} schemes you&apos;re eligible for!
          </p>

          {/* Summary Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto mb-8">
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <div className="text-2xl font-bold text-blue-600 mb-1">{matches.length}</div>
              <div className="text-sm text-gray-600">Schemes Found</div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <div className="text-2xl font-bold text-green-600 mb-1">{summary.highEligibilitySchemes}</div>
              <div className="text-sm text-gray-600">High Match</div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <div className="text-2xl font-bold text-purple-600 mb-1">₹{Math.round(summary.totalPotentialBenefit / 1000)}K+</div>
              <div className="text-sm text-gray-600">Total Benefits</div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <div className="text-2xl font-bold text-orange-600 mb-1">100%</div>
              <div className="text-sm text-gray-600">Free Service</div>
            </div>
          </div>

          {/* CTA Button */}
          <button
            onClick={handleGetChecklist}
            className="inline-flex items-center px-8 py-4 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors text-lg mb-8"
          >
            <MessageCircle className="w-5 h-5 mr-2" />
            Get My Checklist via Message
            <ArrowRight className="ml-2 h-5 w-5" />
          </button>
        </div>

        {/* Filters and Sorting */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="flex flex-wrap gap-4 items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-gray-500" />
                <span className="text-sm font-medium text-gray-700">Filters:</span>
              </div>
              
              {/* Category Filter */}
              <select
                value=""
                onChange={(e) => {
                  if (e.target.value) {
                    setSelectedCategories(prev => [...prev, e.target.value]);
                  }
                }}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value="">Add Category</option>
                {getUniqueCategories().map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>

              {/* Complexity Filter */}
              <select
                value=""
                onChange={(e) => {
                  if (e.target.value) {
                    setSelectedComplexities(prev => [...prev, e.target.value]);
                  }
                }}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value="">Add Complexity</option>
                <option value="low">Low Paperwork</option>
                <option value="medium">Medium Paperwork</option>
                <option value="high">High Paperwork</option>
              </select>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-gray-700">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'score' | 'benefit' | 'complexity')}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value="score">Match Score</option>
                <option value="benefit">Benefit Amount</option>
                <option value="complexity">Complexity</option>
              </select>
              
              <button
                onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
                className="p-2 hover:bg-gray-100 rounded-md transition-colors"
              >
                {sortOrder === 'asc' ? <SortAsc className="w-4 h-4" /> : <SortDesc className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Active Filters */}
          {(selectedCategories.length > 0 || selectedComplexities.length > 0) && (
            <div className="flex flex-wrap gap-2 mt-4">
              {selectedCategories.map(category => (
                <span
                  key={category}
                  className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800"
                >
                  {category}
                  <button
                    onClick={() => setSelectedCategories(prev => prev.filter(c => c !== category))}
                    className="ml-2 hover:bg-blue-200 rounded-full w-4 h-4 flex items-center justify-center"
                  >
                    ×
                  </button>
                </span>
              ))}
              {selectedComplexities.map(complexity => (
                <span
                  key={complexity}
                  className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-green-100 text-green-800"
                >
                  {getComplexityLabel(complexity)}
                  <button
                    onClick={() => setSelectedComplexities(prev => prev.filter(c => c !== complexity))}
                    className="ml-2 hover:bg-green-200 rounded-full w-4 h-4 flex items-center justify-center"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-gray-600">
            Showing {filteredMatches.length} of {matches.length} schemes
          </p>
        </div>

        {/* Scheme Cards */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredMatches.map((match) => (
            <SchemeCard key={match.scheme.id} match={match} />
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="text-center mt-12">
          <p className="text-lg text-gray-600 mb-4">
            Ready to apply? Get your personalized checklist with all the documents and steps you need.
          </p>
          <button
            onClick={handleGetChecklist}
            className="inline-flex items-center px-8 py-4 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors text-lg"
          >
            <MessageCircle className="w-5 h-5 mr-2" />
            Get My Checklist via Message
            <ArrowRight className="ml-2 h-5 w-5" />
          </button>
          
          {/* Link back to score page */}
          <div className="mt-6">
            <button
              onClick={() => router.push('/score')}
              className="text-blue-600 hover:text-blue-700 font-medium transition-colors"
            >
              ← Back to Score Summary
            </button>
          </div>
        </div>
      </div>
      
      {/* Removed SaveProgressPrompt since we now have a dedicated score page */}
    </div>
  );
}
