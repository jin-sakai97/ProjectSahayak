'use client';

import { useState } from 'react';
import { ExternalLink, Calendar, FileText, Award, MapPin, Building } from 'lucide-react';
import { SchemeMatch } from '@/types';

interface SchemeCardProps {
  match: SchemeMatch;
  index: number;
}

export default function SchemeCard({ match, index }: SchemeCardProps) {
  const [showDetails, setShowDetails] = useState(false);

  const getComplexityColor = (complexity: string) => {
    switch (complexity) {
      case 'low': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'high': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getComplexityLabel = (complexity: string) => {
    switch (complexity) {
      case 'low': return 'Low Paperwork';
      case 'medium': return 'Medium Paperwork';
      case 'high': return 'High Paperwork';
      default: return complexity;
    }
  };

  const getJurisdictionIcon = (jurisdiction: string) => {
    switch (jurisdiction) {
      case 'central': return <Building className="w-4 h-4" />;
      case 'state': return <MapPin className="w-4 h-4" />;
      case 'municipal': return <MapPin className="w-4 h-4" />;
      case 'ngo': return <Award className="w-4 h-4" />;
      default: return <Building className="w-4 h-4" />;
    }
  };

  const getJurisdictionLabel = (jurisdiction: string) => {
    switch (jurisdiction) {
      case 'central': return 'Central Govt';
      case 'state': return 'State Govt';
      case 'municipal': return 'Municipal';
      case 'ngo': return 'NGO';
      default: return jurisdiction;
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'bg-green-100 text-green-800';
    if (score >= 60) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return 'Excellent Match';
    if (score >= 60) return 'Good Match';
    return 'Fair Match';
  };

  return (
    <div className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 overflow-hidden">
      {/* Header with Match Score */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-4 text-white">
        <div className="flex justify-between items-start mb-2">
          <div className="flex items-center gap-2">
            {getJurisdictionIcon(match.scheme.jurisdiction)}
            <span className="text-sm font-medium">
              {getJurisdictionLabel(match.scheme.jurisdiction)}
            </span>
            {match.scheme.state && (
              <span className="text-xs bg-white/20 px-2 py-1 rounded-full">
                {match.scheme.state}
              </span>
            )}
          </div>
          <div className="text-right">
            <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getScoreColor(match.score)}`}>
              {Math.round(match.score)}%
            </div>
          </div>
        </div>
        <h3 className="text-lg font-semibold leading-tight">{match.scheme.name}</h3>
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Match Score */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Match Score</span>
            <span className={`text-sm font-medium ${getScoreColor(match.score)}`}>
              {getScoreLabel(match.score)}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${match.score}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>{match.matched_rules}/{match.total_rules} rules matched</span>
            <span>{Math.round(match.eligibility_percentage)}% eligible</span>
          </div>
        </div>

        {/* Benefit */}
        <div className="mb-4">
          <div className="flex items-center gap-2 text-green-600 font-semibold">
            <Award className="w-4 h-4" />
            <span className="text-lg">{match.scheme.benefit}</span>
          </div>
        </div>

        {/* Description */}
        {match.scheme.description && (
          <p className="text-gray-600 text-sm mb-4 line-clamp-2">
            {match.scheme.description}
          </p>
        )}

        {/* Badges */}
        <div className="flex flex-wrap gap-2 mb-4">
          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getComplexityColor(match.scheme.complexity)}`}>
            {getComplexityLabel(match.scheme.complexity)}
          </span>
          {match.scheme.deadline !== 'rolling' && (
            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
              <Calendar className="w-3 h-3 mr-1" />
              {match.scheme.deadline}
            </span>
          )}
          {match.scheme.categories.slice(0, 2).map(category => (
            <span
              key={category}
              className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
            >
              {category}
            </span>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="flex-1 px-4 py-2 text-sm font-medium text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
          >
            {showDetails ? 'Hide Details' : 'View Details'}
          </button>
          <a
            href={match.scheme.apply_url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 px-4 py-2 text-sm font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
          >
            Apply
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        {/* Expandable Details */}
        {showDetails && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="space-y-3">
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">Required Documents:</h4>
                <div className="flex flex-wrap gap-1">
                  {match.scheme.docs.map((doc, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center px-2 py-1 rounded text-xs bg-gray-100 text-gray-700"
                    >
                      <FileText className="w-3 h-3 mr-1" />
                      {doc}
                    </span>
                  ))}
                </div>
              </div>
              
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">Categories:</h4>
                <div className="flex flex-wrap gap-1">
                  {match.scheme.categories.map((category, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center px-2 py-1 rounded text-xs bg-blue-100 text-blue-700"
                    >
                      {category}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
