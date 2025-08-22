'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { 
  ArrowLeft, 
  Target, 
  TrendingUp, 
  Clock, 
  Star,
  User,
  Settings,
  Bell
} from 'lucide-react';
import { RecommendationEngine, PersonalizedRecommendation } from '@/services/recommendationEngine';
import { UserProfile, UserPreferences } from '@/types/auth';
import PersonalizedRecommendations from '@/components/recommendations/PersonalizedRecommendations';
import UserProfileEditor from '@/components/profile/UserProfileEditor';

export default function RecommendationsPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const [recommendations, setRecommendations] = useState<PersonalizedRecommendation[]>([]);
  const [isLoadingRecommendations, setIsLoadingRecommendations] = useState(true);
  const [showProfileEditor, setShowProfileEditor] = useState(false);
  const [profileCompletion, setProfileCompletion] = useState(0);

  // Calculate profile completion percentage
  useEffect(() => {
    if (user?.profile) {
      const profileFields = Object.keys(user.profile).length;
      const filledFields = Object.values(user.profile).filter(value => 
        value !== undefined && value !== '' && value !== null
      ).length;
      setProfileCompletion(Math.round((filledFields / profileFields) * 100));
    }
  }, [user]);

  // Generate recommendations when user data changes
  useEffect(() => {
    if (user && isAuthenticated) {
      generateRecommendations();
    }
  }, [user, isAuthenticated]);

  const generateRecommendations = async () => {
    if (!user) return;

    setIsLoadingRecommendations(true);
    
    try {
      // Mock user behavior data (in real app, this would come from analytics)
      const userBehavior = {
        viewedSchemes: ['scheme_001', 'scheme_005'],
        savedSchemes: ['scheme_001'],
        appliedSchemes: [],
        lastActivity: new Date()
      };

      const recs = RecommendationEngine.generateRecommendations(
        user.profile || {},
        user.preferences || {
          categories: [],
          complexity: 'all',
          notifications: {
            email: true,
            sms: false,
            deadlines: true,
            new_schemes: false,
          },
          language: 'en'
        },
        userBehavior
      );

      setRecommendations(recs);
    } catch (error) {
      console.error('Error generating recommendations:', error);
    } finally {
      setIsLoadingRecommendations(false);
    }
  };

  const handleSchemeClick = (schemeId: string) => {
    // Navigate to scheme details page
    router.push(`/schemes/${schemeId}`);
  };

  const handleSaveScheme = (schemeId: string) => {
    // In real app, this would save to user's saved schemes
    console.log('Saving scheme:', schemeId);
  };

  const handleProfileUpdate = (profile: UserProfile, preferences: UserPreferences) => {
    // Regenerate recommendations with updated profile
    setTimeout(() => {
      generateRecommendations();
    }, 1000);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading recommendations...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <Target className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Sign in Required</h2>
          <p className="text-gray-600 mb-6">
            You need to sign in to get personalized scheme recommendations
          </p>
          <button
            onClick={() => router.push('/')}
            className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
          >
            Go to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-6">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.back()}
                className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Personalized Recommendations</h1>
                <p className="text-gray-600">Schemes tailored to your profile and preferences</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setShowProfileEditor(true)}
                className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
              >
                <User className="w-4 h-4" />
                <span>Edit Profile</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Profile Completion Alert */}
        {profileCompletion < 50 && (
          <div className="mb-8 bg-yellow-50 border border-yellow-200 rounded-lg p-6">
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0">
                <Target className="w-6 h-6 text-yellow-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-medium text-yellow-800 mb-2">
                  Complete Your Profile for Better Recommendations
                </h3>
                <p className="text-yellow-700 mb-4">
                  Your profile is only {profileCompletion}% complete. Adding more information will help us provide more accurate and relevant scheme recommendations.
                </p>
                <div className="flex items-center space-x-4">
                  <div className="flex-1">
                    <div className="flex items-center justify-between text-sm text-yellow-700 mb-1">
                      <span>Profile Completion</span>
                      <span>{profileCompletion}%</span>
                    </div>
                    <div className="w-full bg-yellow-200 rounded-full h-2">
                      <div 
                        className="bg-yellow-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${profileCompletion}%` }}
                      ></div>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowProfileEditor(true)}
                    className="px-4 py-2 bg-yellow-600 text-white text-sm font-medium rounded-lg hover:bg-yellow-700 transition-colors"
                  >
                    Complete Profile
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg p-6 border border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Target className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Total Matches</p>
                <p className="text-2xl font-bold text-gray-900">{recommendations.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg p-6 border border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">High Priority</p>
                <p className="text-2xl font-bold text-gray-900">
                  {recommendations.filter(r => r.priority === 'high').length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg p-6 border border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-red-100 rounded-lg">
                <Clock className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Urgent Deadlines</p>
                <p className="text-2xl font-bold text-gray-900">
                  {recommendations.filter(r => r.deadlineUrgency === 'urgent').length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg p-6 border border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Star className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Avg. Match Score</p>
                <p className="text-2xl font-bold text-gray-900">
                  {recommendations.length > 0 
                    ? Math.round(recommendations.reduce((sum, r) => sum + r.matchScore, 0) / recommendations.length)
                    : 0
                  }%
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Recommendations */}
        {isLoadingRecommendations ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Generating personalized recommendations...</p>
          </div>
        ) : (
          <PersonalizedRecommendations
            recommendations={recommendations}
            onSchemeClick={handleSchemeClick}
            onSaveScheme={handleSaveScheme}
          />
        )}

        {/* No Recommendations State */}
        {!isLoadingRecommendations && recommendations.length === 0 && (
          <div className="text-center py-12">
            <Target className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Recommendations Found</h3>
            <p className="text-gray-600 mb-6">
              This usually means your profile needs more information or your preferences are too restrictive.
            </p>
            <div className="flex items-center justify-center space-x-4">
              <button
                onClick={() => setShowProfileEditor(true)}
                className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
              >
                <User className="w-4 h-4" />
                <span>Complete Profile</span>
              </button>
              <button
                onClick={() => router.push('/quiz')}
                className="inline-flex items-center space-x-2 px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors"
              >
                <Target className="w-4 h-4" />
                <span>Take Eligibility Quiz</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Profile Editor Modal */}
      <UserProfileEditor
        isOpen={showProfileEditor}
        onClose={() => setShowProfileEditor(false)}
        onSave={handleProfileUpdate}
      />
    </div>
  );
}
