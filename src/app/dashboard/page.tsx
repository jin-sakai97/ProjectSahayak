'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { 
  User, 
  Clock, 
  CheckCircle, 
  FileText, 
  Target,
  Award,
  BarChart3,
  TrendingUp,
  Zap,
  Brain,
  Shield,
  Globe,
  LogOut,
  Edit3,
  RefreshCw
} from 'lucide-react';
import { UserProfile } from '@/types/auth';
import UserProfileEditor from '@/components/profile/UserProfileEditor';
import LogoutConfirmation from '@/components/ui/LogoutConfirmation';
import { ToastContainer } from '@/components/ui/Toast';

export default function DashboardPage() {
  const router = useRouter();
  const { user, logout, refreshProfileFromQuiz, isAuthenticated } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [isProfileEditorOpen, setIsProfileEditorOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Load user data
  useEffect(() => {
    const loadUserData = async () => {
      try {
        console.log('🔄 Loading user data...');
        console.log('👤 User object:', user);
        
        if (user?.profile) {
          console.log('📊 User profile found:', user.profile);
          setProfile(user.profile);
        } else {
          console.log('❌ No user profile found');
        }
      } catch (error) {
        console.error('❌ Error loading user data:', error);
      } finally {
        setIsLoadingData(false);
      }
    };

    if (isAuthenticated && user) {
      loadUserData();
    }
  }, [isAuthenticated, user]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Ctrl+L for logout
      if (event.ctrlKey && event.key === 'l') {
        event.preventDefault();
        setShowLogoutConfirm(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Redirect if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      console.log('❌ User not authenticated, redirecting...');
      router.push('/?error=login_required');
      return;
    }
  }, [isAuthenticated, router]);

  // Loading state
  if (isLoadingData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  // Not authenticated
  if (!isAuthenticated) {
    return null; // Will redirect
  }

  // No user data
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <User className="w-8 h-8 text-red-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">User Data Not Found</h1>
          <p className="text-gray-600 mb-4">Unable to load your user information.</p>
          <button
            onClick={() => router.push('/')}
            className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
          >
            Go to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Welcome back, {user?.name || user?.email?.split('@')[0]}! 👋
              </h1>
              <p className="text-lg text-gray-600">
                Your personalized dashboard with smart insights and recommendations.
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <div className="flex items-center space-x-1 text-sm text-green-600">
                <Zap className="w-4 h-4" />
                <span>Dashboard Active</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Profile & Quick Actions */}
          <div className="lg:col-span-1 space-y-6">
            {/* Profile Card */}
            <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
              <div className="flex items-center mb-6">
                <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full">
                  <User className="w-6 h-6 text-white" />
                </div>
                <div className="ml-3">
                  <h3 className="text-lg font-semibold text-gray-900">Profile Information</h3>
                  <p className="text-sm text-gray-600">Your personal details and preferences</p>
                </div>
              </div>
              
              {profile ? (
                <div className="space-y-4">
                  {/* Profile Completion Indicator */}
                  <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4 border border-blue-200">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-sm font-semibold text-blue-800">Profile Completion</h4>
                      <span className="text-xs text-blue-600 font-medium">
                        {(() => {
                          const fields = ['age', 'gender', 'marital_status', 'is_student', 'education_level', 'occupation', 'income_bracket', 'family_income', 'rural_urban', 'caste_category', 'disability', 'electricity_bill_range', 'kyc_status', 'state'];
                          const completedFields = fields.filter(field => profile[field as keyof UserProfile] !== undefined && profile[field as keyof UserProfile] !== null && profile[field as keyof UserProfile] !== '');
                          const percentage = Math.round((completedFields.length / fields.length) * 100);
                          return `${percentage}% Complete`;
                        })()}
                      </span>
                    </div>
                    <div className="w-full bg-blue-200 rounded-full h-2">
                      <div 
                        className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-300"
                        style={{ 
                          width: `${(() => {
                            const fields = ['age', 'gender', 'marital_status', 'is_student', 'education_level', 'occupation', 'income_bracket', 'family_income', 'rural_urban', 'caste_category', 'disability', 'electricity_bill_range', 'kyc_status', 'state'];
                            const completedFields = fields.filter(field => profile[field as keyof UserProfile] !== undefined && profile[field as keyof UserProfile] !== null && profile[field as keyof UserProfile] !== '');
                            return (completedFields.length / fields.length) * 100;
                          })()}%`
                        }}
                      ></div>
                    </div>
                    <p className="text-xs text-blue-700 mt-2">
                      Complete your profile to get better scheme recommendations
                    </p>
                  </div>

                  {/* Basic Profile Info */}
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Email:</span>
                      <span className="text-sm font-medium">{user.email}</span>
                    </div>
                    {profile.age && (
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Age:</span>
                        <span className="text-sm font-medium">{profile.age} years</span>
                      </div>
                    )}
                    {profile.occupation && (
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Occupation:</span>
                        <span className="text-sm font-medium capitalize">{profile.occupation}</span>
                      </div>
                    )}
                    {profile.state && (
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">State:</span>
                        <span className="text-sm font-medium">{profile.state}</span>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <User className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600 mb-4">No profile information available</p>
                  <p className="text-sm text-gray-500">Complete your profile to get personalized recommendations</p>
                </div>
              )}

              <button
                onClick={() => setIsProfileEditorOpen(true)}
                className="w-full mt-6 px-4 py-3 text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-300 flex items-center justify-center space-x-2 shadow-sm hover:shadow-md"
              >
                <Edit3 className="w-4 h-4" />
                <span>Edit Profile</span>
              </button>

              {/* Refresh Profile from Quiz Data */}
              <button
                onClick={async () => {
                  try {
                    const success = await refreshProfileFromQuiz();
                    if (success) {
                      alert('Profile refreshed successfully from quiz data!');
                      // Reload the page to show updated data
                      window.location.reload();
                    } else {
                      alert('No new quiz data found to refresh profile.');
                    }
                  } catch (error) {
                    console.error('Error refreshing profile:', error);
                    alert('Failed to refresh profile. Please try again.');
                  }
                }}
                className="w-full mt-3 px-4 py-2 text-sm font-medium text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-all duration-300 flex items-center justify-center space-x-2"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Refresh from Quiz Data</span>
              </button>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <button 
                  onClick={() => router.push('/quiz')}
                  className="w-full px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
                >
                  <Zap className="w-4 h-4" />
                  <span>Take Eligibility Quiz</span>
                </button>
                <button 
                  onClick={() => router.push('/matches')}
                  className="w-full px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors flex items-center justify-center space-x-2"
                >
                  <Target className="w-4 h-4" />
                  <span>View Matches</span>
                </button>
                <button 
                  onClick={() => router.push('/checklist')}
                  className="w-full px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors flex items-center justify-center space-x-2"
                >
                  <FileText className="w-4 h-4" />
                  <span>Document Checklist</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Column - Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Welcome Message */}
            <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Brain className="w-8 h-8 text-blue-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome to Your Dashboard!</h2>
                <p className="text-gray-600 mb-4">
                  This is your personalized space to manage government scheme applications and track your progress.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <Target className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                    <h3 className="font-semibold text-gray-900">Find Schemes</h3>
                    <p className="text-sm text-gray-600">Discover benefits you're eligible for</p>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-2" />
                    <h3 className="font-semibold text-gray-900">Track Progress</h3>
                    <p className="text-sm text-gray-600">Monitor your applications</p>
                  </div>
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <FileText className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                    <h3 className="font-semibold text-gray-900">Stay Organized</h3>
                    <p className="text-sm text-gray-600">Keep documents in order</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Getting Started */}
            <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Getting Started</h3>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-sm font-semibold text-blue-600">1</span>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Complete Your Profile</h4>
                    <p className="text-sm text-gray-600">Fill in your details to get personalized scheme recommendations</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-sm font-semibold text-green-600">2</span>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Take the Eligibility Quiz</h4>
                    <p className="text-sm text-gray-600">Answer questions to find schemes that match your profile</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-sm font-semibold text-purple-600">3</span>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Review Your Matches</h4>
                    <p className="text-sm text-gray-600">See which government schemes you're eligible for</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Logout Section */}
      <div className="mt-8 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <User className="w-5 h-5 text-gray-600" />
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Account Management</h3>
                  <p className="text-sm text-gray-600">Manage your account and security settings</p>
                </div>
              </div>
              <button
                onClick={() => setShowLogoutConfirm(true)}
                className="px-6 py-3 bg-red-600 text-white font-medium rounded-xl hover:bg-red-700 transition-all duration-300 flex items-center space-x-2 shadow-sm hover:shadow-md group"
                title="Logout (Ctrl+L)"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
                <span className="text-xs opacity-75 group-hover:opacity-100 transition-opacity">
                  Ctrl+L
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Profile Editor Modal */}
      <UserProfileEditor
        isOpen={isProfileEditorOpen}
        onClose={() => setIsProfileEditorOpen(false)}
        onSave={(updatedProfile, updatedPreferences) => {
          setProfile(updatedProfile);
          setIsProfileEditorOpen(false);
        }}
      />
      
      {/* Logout Confirmation Dialog */}
      <LogoutConfirmation
        isOpen={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        onConfirm={async () => {
          try {
            setIsLoggingOut(true);
            console.log('🔄 Dashboard logout initiated...');
            
            // Show toast notification
            if ((window as any).showToast) {
              (window as any).showToast('info', 'Logging out...');
            }
            
            await logout();
            console.log('✅ Dashboard logout successful, redirecting to home...');
            
            // Show success toast
            if ((window as any).showToast) {
              (window as any).showToast('success', 'Logout successful!');
            }
            
            // Redirect to home page after a short delay
            setTimeout(() => {
              window.location.href = '/';
            }, 1000);
          } catch (error) {
            console.error('❌ Dashboard logout failed:', error);
            setIsLoggingOut(false);
            setShowLogoutConfirm(false);
            
            // Show error toast
            if ((window as any).showToast) {
              (window as any).showToast('error', 'Logout failed. Please try again.');
            }
          }
        }}
        isLoading={isLoggingOut}
      />
      
      {/* Toast Container */}
      <ToastContainer />
    </div>
  );
}
