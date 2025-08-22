'use client';

import { useState, useMemo } from 'react';
import { 
  Target, 
  TrendingUp, 
  Clock, 
  Star, 
  Filter, 
  X,
  CheckCircle,
  AlertCircle,
  Info,
  ArrowRight,
  Bookmark,
  Eye
} from 'lucide-react';
import { PersonalizedRecommendation, RecommendationReason } from '@/services/recommendationEngine';
import { useAuth } from '@/contexts/AuthContext';

interface PersonalizedRecommendationsProps {
  recommendations: PersonalizedRecommendation[];
  onSchemeClick?: (schemeId: string) => void;
  onSaveScheme?: (schemeId: string) => void;
  className?: string;
}

export default function PersonalizedRecommendations({
  recommendations,
  onSchemeClick,
  onSaveScheme,
  className = ''
}: PersonalizedRecommendationsProps) {
  const { user } = useAuth();
  const [activeFilter, setActiveFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all');
  const [showReasons, setShowReasons] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'score' | 'benefit' | 'deadline' | 'complexity'>('score');

  // Filter and sort recommendations
  const filteredRecommendations = useMemo(() => {
    let filtered = recommendations;
    
    // Apply priority filter
    if (activeFilter !== 'all') {
      filtered = filtered.filter(rec => rec.priority === activeFilter);
    }
    
    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'score':
          return b.matchScore - a.matchScore;
        case 'benefit':
          return b.estimatedBenefit - a.estimatedBenefit;
        case 'deadline':
          const urgencyOrder = { urgent: 3, soon: 2, flexible: 1 };
          return urgencyOrder[b.deadlineUrgency] - urgencyOrder[a.deadlineUrgency];
        case 'complexity':
          const complexityOrder = { easy: 3, medium: 2, hard: 1 };
          return complexityOrder[b.applicationDifficulty] - complexityOrder[a.applicationDifficulty];
        default:
          return 0;
      }
    });
    
    return filtered;
  }, [recommendations, activeFilter, sortBy]);

  // Get priority counts
  const priorityCounts = useMemo(() => {
    const counts = { all: recommendations.length, high: 0, medium: 0, low: 0 };
    recommendations.forEach(rec => {
      counts[rec.priority]++;
    });
    return counts;
  }, [recommendations]);

  // Get urgency counts
  const urgencyCounts = useMemo(() => {
    const counts = { urgent: 0, soon: 0, flexible: 0 };
    recommendations.forEach(rec => {
      counts[rec.deadlineUrgency]++;
    });
    return counts;
  }, [recommendations]);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'urgent': return 'bg-red-100 text-red-800';
      case 'soon': return 'bg-orange-100 text-orange-800';
      case 'flexible': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'hard': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getReasonIcon = (type: string) => {
    switch (type) {
      case 'profile_match': return <Target className="w-4 h-4" />;
      case 'preference_match': return <Star className="w-4 h-4" />;
      case 'behavioral': return <Eye className="w-4 h-4" />;
      case 'trending': return <TrendingUp className="w-4 h-4" />;
      case 'deadline': return <Clock className="w-4 h-4" />;
      case 'complexity': return <Info className="w-4 h-4" />;
      default: return <Info className="w-4 h-4" />;
    }
  };

  const getReasonColor = (type: string) => {
    switch (type) {
      case 'profile_match': return 'text-blue-600 bg-blue-50';
      case 'preference_match': return 'text-purple-600 bg-purple-50';
      case 'behavioral': return 'text-green-600 bg-green-50';
      case 'trending': return 'text-orange-600 bg-orange-50';
      case 'deadline': return 'text-red-600 bg-red-50';
      case 'complexity': return 'text-gray-600 bg-gray-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  if (recommendations.length === 0) {
    return (
      <div className={`text-center py-12 ${className}`}>
        <Target className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Recommendations Yet</h3>
        <p className="text-gray-600">
          Complete your profile and preferences to get personalized scheme recommendations
        </p>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Personalized Recommendations</h2>
          <p className="text-gray-600">
            {filteredRecommendations.length} schemes tailored to your profile
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-500">Sort by:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'score' | 'benefit' | 'deadline' | 'complexity')}
            className="px-3 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="score">Match Score</option>
            <option value="benefit">Benefit Amount</option>
            <option value="deadline">Deadline</option>
            <option value="complexity">Complexity</option>
          </select>
        </div>
      </div>

      {/* Priority Filter Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8">
          {(['all', 'high', 'medium', 'low'] as const).map((priority) => (
            <button
              key={priority}
              onClick={() => setActiveFilter(priority)}
              className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeFilter === priority
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <span className="capitalize">{priority}</span>
              <span className={`px-2 py-1 text-xs rounded-full ${getPriorityColor(priority)}`}>
                {priorityCounts[priority]}
              </span>
            </button>
          ))}
        </nav>
      </div>

      {/* Urgency Summary */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <AlertCircle className="w-5 h-5 text-red-600" />
            <span className="text-sm font-medium text-red-800">Urgent Deadlines</span>
          </div>
          <p className="text-2xl font-bold text-red-900">{urgencyCounts.urgent}</p>
          <p className="text-xs text-red-700">Apply within 7 days</p>
        </div>
        
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <Clock className="w-5 h-5 text-orange-600" />
            <span className="text-sm font-medium text-orange-800">Coming Soon</span>
          </div>
          <p className="text-2xl font-bold text-orange-900">{urgencyCounts.soon}</p>
          <p className="text-xs text-orange-700">Apply within 30 days</p>
        </div>
        
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <span className="text-sm font-medium text-green-800">Flexible</span>
          </div>
          <p className="text-2xl font-bold text-green-900">{urgencyCounts.flexible}</p>
          <p className="text-xs text-green-700">No rush to apply</p>
        </div>
      </div>

      {/* Recommendations List */}
      <div className="space-y-4">
        {filteredRecommendations.map((recommendation) => (
          <div
            key={recommendation.scheme.id}
            className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
          >
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {recommendation.scheme.name}
                  </h3>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(recommendation.priority)}`}>
                    {recommendation.priority.toUpperCase()} PRIORITY
                  </span>
                </div>
                
                <p className="text-gray-600 mb-3">{recommendation.scheme.description}</p>
                
                {/* Quick Stats */}
                <div className="flex items-center space-x-6 text-sm">
                  <div className="flex items-center space-x-2">
                    <Target className="w-4 h-4 text-blue-600" />
                    <span className="text-gray-700">
                      {recommendation.matchScore}% match
                    </span>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <TrendingUp className="w-4 h-4 text-green-600" />
                    <span className="text-gray-700">
                      ₹{recommendation.estimatedBenefit.toLocaleString()}
                    </span>
                  </div>
                  
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getUrgencyColor(recommendation.deadlineUrgency)}`}>
                    {recommendation.deadlineUrgency.toUpperCase()}
                  </span>
                  
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(recommendation.applicationDifficulty)}`}>
                    {recommendation.applicationDifficulty.toUpperCase()}
                  </span>
                </div>
              </div>
              
              <div className="flex items-center space-x-2 ml-4">
                <button
                  onClick={() => onSaveScheme?.(recommendation.scheme.id)}
                  className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                  title="Save scheme"
                >
                  <Bookmark className="w-5 h-5" />
                </button>
                
                <button
                  onClick={() => setShowReasons(showReasons === recommendation.scheme.id ? null : recommendation.scheme.id)}
                  className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                  title="Show match reasons"
                >
                  <Info className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Match Reasons */}
            {showReasons === recommendation.scheme.id && (
              <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h4 className="text-sm font-medium text-blue-900 mb-3">Why this matches your profile:</h4>
                <div className="space-y-2">
                  {recommendation.reasons.slice(0, 3).map((reason, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <div className={`p-1 rounded ${getReasonColor(reason.type)}`}>
                        {getReasonIcon(reason.type)}
                      </div>
                      <span className="text-sm text-blue-800">{reason.description}</span>
                      <span className="text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded">
                        +{reason.score} pts
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Scheme Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <h5 className="text-sm font-medium text-gray-900 mb-2">Required Documents</h5>
                <div className="flex flex-wrap gap-2">
                  {recommendation.scheme.docs?.slice(0, 4).map((doc, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-md"
                    >
                      {doc}
                    </span>
                  ))}
                  {recommendation.scheme.docs && recommendation.scheme.docs.length > 4 && (
                    <span className="inline-flex items-center px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-md">
                      +{recommendation.scheme.docs.length - 4} more
                    </span>
                  )}
                </div>
              </div>
              
              <div>
                <h5 className="text-sm font-medium text-gray-900 mb-2">Key Information</h5>
                <div className="space-y-1 text-sm text-gray-600">
                  <p>Jurisdiction: {recommendation.scheme.jurisdiction}</p>
                  <p>Categories: {recommendation.scheme.categories?.join(', ')}</p>
                  {recommendation.scheme.deadline && (
                    <p>Deadline: {recommendation.scheme.deadline === 'rolling' ? 'Rolling' : new Date(recommendation.scheme.deadline).toLocaleDateString()}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-gray-200">
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => onSchemeClick?.(recommendation.scheme.id)}
                  className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <span>View Details</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                
                {recommendation.scheme.apply_url && (
                  <a
                    href={recommendation.scheme.apply_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-2 px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <span>Apply Now</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                )}
              </div>
              
              <div className="text-right">
                <p className="text-sm text-gray-500">Match Score</p>
                <p className="text-2xl font-bold text-blue-600">{recommendation.matchScore}%</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State for Filtered Results */}
      {filteredRecommendations.length === 0 && (
        <div className="text-center py-12">
          <Filter className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No {activeFilter} priority schemes</h3>
          <p className="text-gray-600">
            Try adjusting your filters or complete more of your profile
          </p>
          <button
            onClick={() => setActiveFilter('all')}
            className="mt-4 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
          >
            Show All Recommendations
          </button>
        </div>
      )}
    </div>
  );
}
