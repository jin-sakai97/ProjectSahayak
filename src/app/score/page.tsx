'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { 
  ArrowRight, 
  CheckCircle, 
  Star, 
  TrendingUp, 
  Award,
  LogIn,
  UserPlus,
  Save,
  Share2,
  Download,
  Bell
} from 'lucide-react';
import { schemes } from '@/data/schemes';
import { MatchingEngine } from '@/utils/matching-engine';
import { UserResponse, SchemeMatch } from '@/types';
import SchemeCard from '@/components/SchemeCard';

export default function ScorePage() {
  const router = useRouter();
  const { isAuthenticated, hasGuestData } = useAuth();
  const [userResponse, setUserResponse] = useState<UserResponse | null>(null);
  const [matches, setMatches] = useState<SchemeMatch[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [topMatches, setTopMatches] = useState<SchemeMatch[]>([]);

  useEffect(() => {
    // Get user response from localStorage
    const storedResponse = localStorage.getItem('userResponse');
    if (storedResponse) {
      const response = JSON.parse(storedResponse) as UserResponse;
      setUserResponse(response);
      
      // Find matches
      const foundMatches = MatchingEngine.findMatches(response, schemes);
      setMatches(foundMatches);
      
      // Get top 3 matches for display
      const sortedMatches = foundMatches.sort((a, b) => b.score - a.score);
      setTopMatches(sortedMatches.slice(0, 3));
    }
    setIsLoading(false);
  }, []);

  const handleViewAllMatches = () => {
    router.push('/matches');
  };

  const handleGetChecklist = () => {
    if (userResponse) {
      // Store matches for checklist page
      localStorage.setItem('userMatches', JSON.stringify(matches));
      router.push('/checklist');
    }
  };

  const handleLogin = () => {
    router.push('/login');
  };

  const handleSignup = () => {
    router.push('/signup');
  };

  const handleSaveProgress = () => {
    router.push('/signup');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 pt-32 pb-16 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Calculating your matches...</p>
        </div>
      </div>
    );
  }

  if (!userResponse || matches.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 pt-32 pb-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">No Results Found</h1>
          <p className="text-xl text-gray-600 mb-8">We couldn't find any matching schemes for your profile.</p>
          <button
            onClick={() => router.push('/quiz')}
            className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const averageScore = Math.round(matches.reduce((sum, match) => sum + match.score, 0) / matches.length);
  const totalBenefits = matches.reduce((sum, match) => {
    const benefit = match.scheme.benefit;
    const amount = parseInt(benefit.replace(/[^\d]/g, ''));
    return sum + (isNaN(amount) ? 0 : amount);
  }, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 pt-32 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Hero Score Section */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full mb-6">
            <Award className="w-12 h-12 text-white" />
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            🎉 Your Results Are In!
          </h1>
          
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
            Based on your profile, we found <span className="font-semibold text-blue-600">{matches.length} government schemes</span> you're eligible for!
          </p>

          {/* Score Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-2xl mx-auto mb-8">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="text-3xl font-bold text-blue-600 mb-2">{averageScore}%</div>
              <div className="text-sm text-gray-600">Average Match Score</div>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="text-3xl font-bold text-green-600 mb-2">{matches.length}</div>
              <div className="text-sm text-gray-600">Schemes Found</div>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="text-3xl font-bold text-purple-600 mb-2">₹{totalBenefits.toLocaleString()}</div>
              <div className="text-sm text-gray-600">Total Benefits</div>
            </div>
          </div>
        </div>

        {/* Top Matches Preview */}
        <div className="mb-16">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold text-gray-900">Your Top Matches</h2>
            <button
              onClick={handleViewAllMatches}
              className="flex items-center px-6 py-3 text-blue-600 hover:text-blue-700 font-medium transition-colors"
            >
              View All {matches.length} Matches
              <ArrowRight className="w-4 h-4 ml-2" />
            </button>
          </div>
          
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {topMatches.map((match) => (
              <SchemeCard key={match.scheme.id} match={match} />
            ))}
          </div>
        </div>

        {/* Authentication Section - Only show if not authenticated */}
        {!isAuthenticated && (
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 mb-16">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-green-500 to-blue-600 rounded-full mb-4">
                <Save className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Save Your Progress & Get More Benefits!
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Create a free account to save your quiz results, track applications, get deadline reminders, 
                and discover new schemes as they become available.
              </p>
            </div>

            {/* Features Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="text-center p-6">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Track Progress</h3>
                <p className="text-sm text-gray-600">Monitor your application status and deadlines</p>
              </div>
              <div className="text-center p-6">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Bell className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Smart Reminders</h3>
                <p className="text-sm text-gray-600">Get notified about deadlines and new opportunities</p>
              </div>
              <div className="text-center p-6">
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Star className="w-6 h-6 text-purple-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Personalized</h3>
                <p className="text-sm text-gray-600">Discover schemes tailored to your profile</p>
              </div>
            </div>

            {/* Auth Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={handleSignup}
                className="flex items-center justify-center px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-300 shadow-lg hover:shadow-xl"
              >
                <UserPlus className="w-5 h-5 mr-2" />
                Create Free Account
                <ArrowRight className="w-5 h-5 ml-2" />
              </button>
              
              <button
                onClick={handleLogin}
                className="flex items-center justify-center px-8 py-4 border-2 border-gray-300 text-gray-700 font-semibold rounded-xl hover:border-gray-400 hover:bg-gray-50 transition-all duration-300"
              >
                <LogIn className="w-5 h-5 mr-2" />
                Already have an account? Login
              </button>
            </div>

            {/* Trust Indicators */}
            <div className="flex items-center justify-center space-x-8 mt-8 pt-8 border-t border-gray-200">
              <div className="flex items-center text-sm text-gray-500">
                <CheckCircle className="w-4 h-4 mr-2 text-green-500" />
                Free Forever
              </div>
              <div className="flex items-center text-sm text-gray-500">
                <CheckCircle className="w-4 h-4 mr-2 text-green-500" />
                No Credit Card Required
              </div>
              <div className="flex items-center text-sm text-gray-500">
                <CheckCircle className="w-4 h-4 mr-2 text-green-500" />
                Secure & Private
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="text-center space-y-4">
          <button
            onClick={handleGetChecklist}
            className="inline-flex items-center px-8 py-4 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 transition-all duration-300 text-lg shadow-lg hover:shadow-xl"
          >
            <Download className="w-5 h-5 mr-2" />
            Get My Personalized Checklist
            <ArrowRight className="ml-2 h-5 w-5" />
          </button>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => router.push('/')}
              className="px-6 py-3 text-gray-600 hover:text-gray-700 font-medium transition-colors"
            >
              ← Back to Home
            </button>
            
            <button
              onClick={() => router.push('/quiz')}
              className="px-6 py-3 text-blue-600 hover:text-blue-700 font-medium transition-colors"
            >
              Take Quiz Again
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
