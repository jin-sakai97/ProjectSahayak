'use client';

import { useEffect, useState, useCallback, Suspense, lazy } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { 
  User, 
  Clock, 
  CheckCircle, 
  FileText, 
  Bookmark,
  Target,
  Award,
  BarChart3,
  TrendingUp,
  AlertTriangle,
  Zap,
  Brain,
  Shield,
  Globe
} from 'lucide-react';
import { UserProfile, UserQuizHistory, SavedScheme } from '@/types/auth';
import { EnhancedRecommendationEngine } from '@/services/enhanced-recommendation-engine';
import { AdvancedAnalytics } from '@/services/advanced-analytics';
import { OptimizedMatchingEngine } from '@/utils/optimized-matching-engine';
import { cacheService } from '@/lib/redis';
import UserProfileEditor from '@/components/profile/UserProfileEditor';

// Lazy load components for better performance
const AnalyticsChart = lazy(() => import('@/components/AnalyticsChart'));
const PerformanceMetrics = lazy(() => import('@/components/PerformanceMetrics'));

export default function DashboardPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [quizHistory, setQuizHistory] = useState<UserQuizHistory[]>([]);
  const [savedSchemes, setSavedSchemes] = useState<SavedScheme[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [isProfileEditorOpen, setIsProfileEditorOpen] = useState(false);
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [performanceMetrics, setPerformanceMetrics] = useState<any>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [recommendations, setRecommendations] = useState([]);

  // Initialize optimized matching engine
  const initializeOptimizedEngine = useCallback(async () => {
    try {
      // Import schemes data
      const { schemes } = await import('@/data/schemes');
      
      // Preprocess schemes for optimized matching
      await OptimizedMatchingEngine.preprocessSchemes(schemes);
      
      // Cache schemes for better performance
      await cacheService.cacheSchemes(schemes);
      
      console.log('Optimized matching engine initialized successfully');
    } catch (error) {
      console.error('Error initializing optimized engine:', error);
    }
  }, []);

  const loadUserData = useCallback(async () => {
    try {
      // Use actual profile from authenticated user
      setProfile(user?.profile ?? null);

      // Mock quiz history with enhanced data
      setQuizHistory([
        {
          id: '1',
          user_id: user?.id || '',
          quiz_date: new Date().toISOString(),
          responses: {
            age: 25,
            income_bracket: '2.5L-5L',
            occupation: 'student',
            education_level: 'undergraduate',
            rural_urban: 'urban',
            family_income: 400000,
            gender: 'female',
            marital_status: 'single',
            is_student: true,
            caste_category: 'general',
            disability: false,
            electricity_bill_range: '1000-2000',
            kyc_status: true,
            state: 'Maharashtra'
          },
          matches: [
            {
              scheme: {
                id: 'pm_kisan',
                name: 'PM Kisan Samman Nidhi',
                jurisdiction: 'central',
                categories: ['farmer', 'low-income'],
                benefit: '₹6,000 per year',
                deadline: 'rolling',
                complexity: 'low',
                eligibility_rules: [],
                docs: ['Aadhaar', 'Bank Passbook'],
                apply_url: 'https://pmkisan.gov.in',
                priority_weight: 1
              },
              score: 95,
              matched_rules: 8,
              total_rules: 8,
              eligibility_percentage: 95
            }
          ],
          completed: true
        }
      ]);

      // Mock saved schemes with enhanced tracking
      setSavedSchemes([
        {
          id: '1',
          user_id: user?.id || '',
          scheme_id: 'pm_kisan',
          saved_date: new Date().toISOString(),
          application_status: 'in_progress',
          documents_collected: ['Aadhaar', 'Bank Passbook'],
          notes: 'Need to collect income certificate',
          deadline_reminder: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
        }
      ]);

      // Load advanced analytics if user has data
      if (user?.id) {
        try {
          const analytics = await AdvancedAnalytics.getAnalyticsSummary(user.id);
          setAnalyticsData(analytics);
        } catch (error) {
          console.error('Error loading analytics:', error);
        }
      }

    } catch (error) {
      console.error('Error loading user data:', error);
    } finally {
      setIsLoadingData(false);
    }
  }, [user?.id, user?.profile]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/?error=login_required');
      return;
    }

    if (isAuthenticated && user) {
      // Initialize optimized engine first
      initializeOptimizedEngine().then(() => {
        setIsInitializing(false);
        loadUserData();
      });
    }
  }, [isAuthenticated, isLoading, user, router, loadUserData, initializeOptimizedEngine]);

  // Load recommendations when profile changes
  useEffect(() => {
    const loadRecommendations = async () => {
      if (!profile) return;
      
      try {
        const userBehavior = {
          viewedSchemes: [],
          savedSchemes: savedSchemes.map(s => s.scheme_id),
          appliedSchemes: [],
          lastActivity: new Date(),
          successRate: 0.75,
          averageProcessingTime: 18
        };

        const recs = await EnhancedRecommendationEngine.generateEnhancedRecommendations(
          profile,
          {
            categories: [],
            complexity: 'all',
            notifications: { email: true, sms: false, deadlines: true, new_schemes: false },
            language: 'en'
          },
          userBehavior
        );
        setRecommendations(recs.slice(0, 3));
      } catch (error) {
        console.error('Error loading recommendations:', error);
        setRecommendations([]);
      }
    };
    
    loadRecommendations();
  }, [profile, savedSchemes]);

  if (isLoading || isLoadingData || isInitializing) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">
            {isInitializing ? 'Initializing optimized engine...' : 'Loading your dashboard...'}
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null; // Will redirect
  }

  const totalSchemes = savedSchemes.length;
  const completedSchemes = savedSchemes.filter(s => s.application_status === 'submitted').length;
  const inProgressSchemes = savedSchemes.filter(s => s.application_status === 'in_progress').length;
  const totalBenefits = quizHistory.reduce((sum, quiz) => {
    return sum + quiz.matches.reduce((quizSum, match) => {
      const benefit = match.scheme.benefit;
      const amount = parseInt(benefit.replace(/[^\d]/g, ''));
      return quizSum + (isNaN(amount) ? 0 : amount);
    }, 0);
  }, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Enhanced Header with Performance Status */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Welcome back, {user?.name || user?.email?.split('@')[0]}! 👋
              </h1>
              <p className="text-lg text-gray-600">
                Your AI-powered dashboard with smart insights and optimized recommendations.
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <div className="flex items-center space-x-1 text-sm text-green-600">
                <Zap className="w-4 h-4" />
                <span>Optimized Engine Active</span>
              </div>
              <div className="flex items-center space-x-1 text-sm text-blue-600">
                <Brain className="w-4 h-4" />
                <span>AI Enhanced</span>
              </div>
            </div>
          </div>
          
          {/* Performance Metrics Bar */}
          {performanceMetrics && (
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <TrendingUp className="w-4 h-4 text-green-600" />
                    <span className="text-sm text-gray-600">Engine Performance:</span>
                    <span className="text-sm font-medium text-green-600">
                      {performanceMetrics.indexedSchemes} schemes indexed
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Shield className="w-4 h-4 text-blue-600" />
                    <span className="text-sm text-gray-600">Cache Status:</span>
                    <span className="text-sm font-medium text-blue-600">
                      {performanceMetrics.cacheStatus}
                    </span>
                  </div>
                </div>
                <button 
                  onClick={() => OptimizedMatchingEngine.clearCache()}
                  className="text-xs text-gray-500 hover:text-gray-700"
                >
                  Clear Cache
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Enhanced Stats Cards with Analytics Integration */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Target className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Schemes</p>
                <p className="text-2xl font-bold text-gray-900">{totalSchemes}</p>
                {analyticsData?.keyMetrics?.overallSuccessRate && (
                  <p className="text-xs text-green-600">
                    {analyticsData.keyMetrics.overallSuccessRate}% success rate
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Completed</p>
                <p className="text-2xl font-bold text-gray-900">{completedSchemes}</p>
                {analyticsData?.keyMetrics?.documentEfficiency && (
                  <p className="text-xs text-blue-600">
                    {analyticsData.keyMetrics.documentEfficiency}% doc efficiency
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <Clock className="w-6 h-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">In Progress</p>
                <p className="text-2xl font-bold text-gray-900">{inProgressSchemes}</p>
                {analyticsData?.keyMetrics?.averageProcessingTime && (
                  <p className="text-xs text-orange-600">
                    Avg: {analyticsData.keyMetrics.averageProcessingTime} days
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Award className="w-6 h-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Benefits</p>
                <p className="text-2xl font-bold text-gray-900">₹{totalBenefits.toLocaleString()}</p>
                {analyticsData?.keyMetrics?.totalROI && (
                  <p className="text-xs text-purple-600">
                    {analyticsData.keyMetrics.totalROI}% ROI
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Profile & Quick Actions */}
          <div className="lg:col-span-1 space-y-6">
            {/* Enhanced Profile Card */}
            <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
              <div className="flex items-center mb-4">
                <div className="p-3 bg-blue-100 rounded-full">
                  <User className="w-6 h-6 text-blue-600" />
                </div>
                <div className="ml-3">
                  <h3 className="text-lg font-semibold text-gray-900">Profile</h3>
                  <p className="text-sm text-gray-600">AI-enhanced insights</p>
                </div>
              </div>
              
              {profile && (
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Age:</span>
                    <span className="text-sm font-medium">{profile.age} years</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Occupation:</span>
                    <span className="text-sm font-medium capitalize">{profile.occupation}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Education:</span>
                    <span className="text-sm font-medium capitalize">{profile.education_level}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Income:</span>
                    <span className="text-sm font-medium">₹{profile.family_income?.toLocaleString()}</span>
                  </div>
                  
                  {/* AI Insights */}
                  {analyticsData?.recommendations && (
                    <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                      <div className="flex items-center space-x-2 mb-2">
                        <Brain className="w-4 h-4 text-blue-600" />
                        <span className="text-sm font-medium text-blue-800">AI Insights</span>
                      </div>
                      <p className="text-xs text-blue-700">
                        {analyticsData.recommendations[0]}
                      </p>
                    </div>
                  )}
                </div>
              )}

              <button
                onClick={() => setIsProfileEditorOpen(true)}
                className="w-full mt-4 px-4 py-2 text-sm font-medium text-blue-600 border border-blue-600 rounded-md hover:bg-blue-50 transition-colors"
              >
                Edit Profile
              </button>
            </div>

            {/* Enhanced Quick Actions */}
            <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Smart Actions</h3>
              <div className="space-y-3">
                <button 
                  onClick={() => router.push('/quiz')}
                  className="w-full px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
                >
                  <Zap className="w-4 h-4" />
                  <span>Take AI Quiz</span>
                </button>
                <button 
                  onClick={() => router.push('/progress')}
                  className="w-full px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 transition-colors flex items-center justify-center space-x-2"
                >
                  <BarChart3 className="w-4 h-4" />
                  <span>Advanced Analytics</span>
                </button>
                <button 
                  onClick={() => router.push('/matches')}
                  className="w-full px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors flex items-center justify-center space-x-2"
                >
                  <Target className="w-4 h-4" />
                  <span>Smart Matches</span>
                </button>
                <button 
                  onClick={() => router.push('/checklist')}
                  className="w-full px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors flex items-center justify-center space-x-2"
                >
                  <FileText className="w-4 h-4" />
                  <span>Document Tracker</span>
                </button>
              </div>
            </div>

            {/* Performance Status */}
            <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">System Status</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Matching Engine:</span>
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Optimized
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">AI Recommendations:</span>
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    Active
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Cache Status:</span>
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                    Cached
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* AI-Enhanced Recommendations */}
            <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <Brain className="w-5 h-5 text-purple-600" />
                  <h3 className="text-lg font-semibold text-gray-900">AI-Powered Recommendations</h3>
                </div>
                <button 
                  onClick={() => router.push('/recommendations')}
                  className="text-sm text-blue-600 hover:text-blue-700"
                >
                  View All
                </button>
              </div>
              
              {recommendations && recommendations.length > 0 ? (
                  <div className="space-y-4">
                    {recommendations.map((rec) => (
                      <div key={rec.scheme.id} className="p-4 bg-gradient-to-r from-purple-50 to-indigo-50 rounded-lg border border-purple-200">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-2">
                              <h4 className="font-medium text-gray-900">{rec.scheme.name}</h4>
                              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                rec.priority === 'high' ? 'bg-red-100 text-red-800' :
                                rec.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-green-100 text-green-800'
                              }`}>
                                {rec.priority.toUpperCase()}
                              </span>
                            </div>
                            <p className="text-sm text-gray-600 mb-2">{rec.scheme.description}</p>
                            <div className="grid grid-cols-2 gap-4 text-xs text-gray-500">
                              <div>
                                <span className="font-medium">AI Score:</span> {rec.matchScore}%
                              </div>
                              <div>
                                <span className="font-medium">Success Rate:</span> {Math.round(rec.successProbability * 100)}%
                              </div>
                              <div>
                                <span className="font-medium">Benefit:</span> ₹{rec.estimatedBenefit.toLocaleString()}
                              </div>
                              <div>
                                <span className="font-medium">Risk:</span> {rec.riskAssessment.split(' - ')[0]}
                              </div>
                            </div>
                          </div>
                          <button
                            onClick={() => router.push(`/recommendations`)}
                            className="ml-4 p-2 text-purple-600 hover:text-purple-700 transition-colors"
                          >
                            <Brain className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
              ) : (
                <div className="text-center py-8">
                  <Brain className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600">AI analyzing your profile...</p>
                  <p className="text-sm text-gray-500">Complete your profile to get smart suggestions</p>
                </div>
              )}
            </div>

            {/* Recent Quiz Results with Enhanced Data */}
            <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Recent AI Quiz Results</h3>
                <button className="text-sm text-blue-600 hover:text-blue-700">View All</button>
              </div>
              
              {quizHistory.length > 0 ? (
                <div className="space-y-4">
                  {quizHistory.slice(0, 3).map((quiz, index) => (
                    <div key={quiz.id} className="flex items-center justify-between p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg border border-green-200">
                      <div className="flex items-center">
                        <div className="p-2 bg-green-100 rounded-full mr-3">
                          <CheckCircle className="w-4 h-4 text-green-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">
                            AI Quiz #{quizHistory.length - index}
                          </p>
                          <p className="text-sm text-gray-600">
                            {new Date(quiz.quiz_date).toLocaleDateString()} • {quiz.matches.length} schemes matched
                          </p>
                          <p className="text-xs text-blue-600">
                            Optimized matching engine used
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-green-600">
                          {quiz.matches[0]?.score || 0}%
                        </p>
                        <p className="text-sm text-gray-600">AI Match Score</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Brain className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600">No AI quiz results yet</p>
                  <button 
                    onClick={() => router.push('/quiz')}
                    className="mt-2 text-blue-600 hover:text-blue-700 font-medium"
                  >
                    Take your first AI-powered quiz
                  </button>
                </div>
              )}
            </div>

            {/* Enhanced Progress Analytics */}
            <Suspense fallback={<div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">Loading analytics...</div>}>
              <PerformanceMetrics 
                savedSchemes={savedSchemes}
                analyticsData={analyticsData}
              />
            </Suspense>

            {/* AI Insights Panel */}
            {analyticsData && (
              <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-2">
                    <Brain className="w-5 h-5 text-indigo-600" />
                    <h3 className="text-lg font-semibold text-gray-900">AI Insights & Trends</h3>
                  </div>
                  <Globe className="w-5 h-5 text-gray-400" />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-indigo-50 rounded-lg">
                    <h4 className="font-medium text-indigo-800 mb-2">Performance Trends</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Success Rate:</span>
                        <span className={`font-medium ${
                          analyticsData.recentTrends.successRate === 'Improving' ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {analyticsData.recentTrends.successRate}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Processing Time:</span>
                        <span className={`font-medium ${
                          analyticsData.recentTrends.processingTime === 'Improving' ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {analyticsData.recentTrends.processingTime}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-4 bg-green-50 rounded-lg">
                    <h4 className="font-medium text-green-800 mb-2">Quick Actions</h4>
                    <div className="space-y-2 text-sm">
                      {analyticsData.recommendations?.slice(0, 2).map((rec: string, index: number) => (
                        <div key={index} className="flex items-start space-x-2">
                          <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                          <span className="text-green-700">{rec}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Profile Editor Modal */}
      <UserProfileEditor
        isOpen={isProfileEditorOpen}
        onClose={() => setIsProfileEditorOpen(false)}
        onSave={(updatedProfile, updatedPreferences) => {
          setProfile(updatedProfile);
        }}
      />
    </div>
  );
}
