'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { 
  ArrowLeft, 
  TrendingUp, 
  Target,
  BarChart3,
  CheckCircle
} from 'lucide-react';
import { SavedScheme } from '@/types/auth';
import SchemeProgressTracker from '@/components/SchemeProgressTracker';
import ProgressAnalytics from '@/components/ProgressAnalytics';

export default function ProgressPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const [savedSchemes, setSavedSchemes] = useState<SavedScheme[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);

  const loadUserData = useCallback(async () => {
    try {
      // In a real app, you'd fetch this from Supabase
      // For now, we'll simulate the data structure with more realistic data
      setSavedSchemes([
        {
          id: '1',
          user_id: user?.id || '',
          scheme_id: 'pm_kisan',
          saved_date: new Date().toISOString(),
          application_status: 'in_progress',
          documents_collected: ['Aadhaar', 'Bank Passbook'],
          notes: 'Need to collect income certificate and caste certificate',
          deadline_reminder: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: '2',
          user_id: user?.id || '',
          scheme_id: 'scholarship_undergrad',
          saved_date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
          application_status: 'submitted',
          documents_collected: ['Aadhaar', 'Income Certificate', 'Bank Passbook', 'Caste Certificate', 'Domicile'],
          notes: 'Application submitted successfully, waiting for approval',
          deadline_reminder: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: '3',
          user_id: user?.id || '',
          scheme_id: 'electricity_subsidy',
          saved_date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
          application_status: 'approved',
          documents_collected: ['Aadhaar', 'Income Certificate', 'Bank Passbook', 'Electricity Bill'],
          notes: 'Approved! Received subsidy of ₹500',
          deadline_reminder: null
        },
        {
          id: '4',
          user_id: user?.id || '',
          scheme_id: 'skill_development',
          saved_date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
          application_status: 'not_started',
          documents_collected: [],
          notes: 'Planning to start next week',
          deadline_reminder: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
        }
      ]);

    } catch (error) {
      console.error('Error loading user data:', error);
    } finally {
      setIsLoadingData(false);
    }
  }, [user?.id]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/?error=login_required');
      return;
    }

    if (isAuthenticated && user) {
      loadUserData();
    }
  }, [isAuthenticated, isLoading, user, router, loadUserData]);

  const handleUpdateScheme = (schemeId: string, updates: Partial<SavedScheme>) => {
    setSavedSchemes(prev => 
      prev.map(scheme => 
        scheme.id === schemeId 
          ? { ...scheme, ...updates }
          : scheme
      )
    );
  };

  const handleAddScheme = (schemeId: string) => {
    const newScheme: SavedScheme = {
      id: Date.now().toString(),
      user_id: user?.id || '',
      scheme_id: schemeId,
      saved_date: new Date().toISOString(),
      application_status: 'not_started',
      documents_collected: [],
      notes: '',
      deadline_reminder: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
    };
    
    setSavedSchemes(prev => [newScheme, ...prev]);
  };

  if (isLoading || isLoadingData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your progress...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null; // Will redirect
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <button
              onClick={() => router.push('/dashboard')}
              className="mr-4 p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Progress Tracking</h1>
              <p className="text-lg text-gray-600">
                Monitor your scheme applications and track document collection progress
              </p>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Target className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Schemes</p>
                <p className="text-2xl font-bold text-gray-900">{savedSchemes.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <TrendingUp className="w-6 h-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">In Progress</p>
                <p className="text-2xl font-bold text-gray-900">
                  {savedSchemes.filter(s => s.application_status === 'in_progress').length}
                </p>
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
                <p className="text-2xl font-bold text-gray-900">
                  {savedSchemes.filter(s => s.application_status === 'approved').length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <BarChart3 className="w-6 h-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Success Rate</p>
                <p className="text-2xl font-bold text-gray-900">
                  {savedSchemes.length > 0 
                    ? Math.round((savedSchemes.filter(s => s.application_status === 'approved').length / savedSchemes.length) * 100)
                    : 0}%
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Progress Analytics */}
          <div className="lg:col-span-1">
            <ProgressAnalytics savedSchemes={savedSchemes} />
          </div>

          {/* Right Column - Scheme Progress Tracker */}
          <div className="lg:col-span-1">
            <SchemeProgressTracker
              savedSchemes={savedSchemes}
              onUpdateScheme={handleUpdateScheme}
              onAddScheme={handleAddScheme}
            />
          </div>
        </div>

        {/* Bottom Section - Recent Activity */}
        <div className="mt-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
            <div className="space-y-3">
              {savedSchemes
                .sort((a, b) => new Date(b.saved_date).getTime() - new Date(a.saved_date).getTime())
                .slice(0, 5)
                .map((scheme) => (
                  <div key={scheme.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className={`w-3 h-3 rounded-full ${
                        scheme.application_status === 'approved' ? 'bg-green-500' :
                        scheme.application_status === 'submitted' ? 'bg-blue-500' :
                        scheme.application_status === 'in_progress' ? 'bg-yellow-500' :
                        'bg-gray-500'
                      }`}></div>
                      <div>
                        <p className="font-medium text-gray-900">Scheme ID: {scheme.scheme_id}</p>
                        <p className="text-sm text-gray-600">
                          {scheme.application_status.replace('_', ' ')} • {new Date(scheme.saved_date).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        scheme.application_status === 'approved' ? 'bg-green-100 text-green-800' :
                        scheme.application_status === 'submitted' ? 'bg-blue-100 text-blue-800' :
                        scheme.application_status === 'in_progress' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {scheme.application_status.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
