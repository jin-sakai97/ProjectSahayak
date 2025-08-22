'use client';

import { useMemo } from 'react';
import { 
  TrendingUp, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  Target,
  BarChart3,
  Calendar,
  Award,
  Brain,
  Zap,
  Shield
} from 'lucide-react';
import { SavedScheme } from '@/types/auth';

interface PerformanceMetricsProps {
  savedSchemes: SavedScheme[];
  analyticsData?: any;
}

export default function PerformanceMetrics({ savedSchemes, analyticsData }: PerformanceMetricsProps) {
  const metrics = useMemo(() => {
    const total = savedSchemes.length;
    const notStarted = savedSchemes.filter(s => s.application_status === 'not_started').length;
    const inProgress = savedSchemes.filter(s => s.application_status === 'in_progress').length;
    const submitted = savedSchemes.filter(s => s.application_status === 'submitted').length;
    const approved = savedSchemes.filter(s => s.application_status === 'approved').length;
    const rejected = savedSchemes.filter(s => s.application_status === 'rejected').length;

    // Calculate overall progress
    const totalProgress = total > 0 ? Math.round(((submitted + approved) / total) * 100) : 0;
    
    // Calculate average document collection progress
    const avgDocProgress = total > 0 
      ? Math.round(savedSchemes.reduce((sum, scheme) => {
          const totalDocs = 5; // Mock total docs
          const collectedDocs = scheme.documents_collected.length;
          return sum + (collectedDocs / totalDocs) * 100;
        }, 0) / total)
      : 0;

    // Find schemes with upcoming deadlines
    const upcomingDeadlines = savedSchemes
      .filter(scheme => scheme.deadline_reminder)
      .filter(scheme => {
        const deadline = new Date(scheme.deadline_reminder!);
        const now = new Date();
        const diffTime = deadline.getTime() - now.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays <= 7 && diffDays >= 0;
      })
      .sort((a, b) => new Date(a.deadline_reminder!).getTime() - new Date(b.deadline_reminder!).getTime());

    return {
      total,
      notStarted,
      inProgress,
      submitted,
      approved,
      rejected,
      totalProgress,
      avgDocProgress,
      upcomingDeadlines
    };
  }, [savedSchemes]);

  const getStatusDistribution = () => {
    const { total, notStarted, inProgress, submitted, approved, rejected } = metrics;
    if (total === 0) return [];

    return [
      { label: 'Not Started', value: notStarted, percentage: Math.round((notStarted / total) * 100), color: 'bg-gray-500' },
      { label: 'In Progress', value: inProgress, percentage: Math.round((inProgress / total) * 100), color: 'bg-yellow-500' },
      { label: 'Submitted', value: submitted, percentage: Math.round((submitted / total) * 100), color: 'bg-blue-500' },
      { label: 'Approved', value: approved, percentage: Math.round((approved / total) * 100), color: 'bg-green-500' },
      { label: 'Rejected', value: rejected, percentage: Math.round((rejected / total) * 100), color: 'bg-red-500' }
    ];
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">Performance Analytics</h2>
        <div className="flex items-center space-x-2">
          <Brain className="w-5 h-5 text-purple-600" />
          <span className="text-sm text-purple-600 font-medium">AI Enhanced</span>
        </div>
      </div>
      
      {/* Enhanced Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Target className="w-5 h-5 text-blue-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">Total Schemes</p>
              <p className="text-2xl font-bold text-gray-900">{metrics.total}</p>
              {analyticsData?.keyMetrics?.overallSuccessRate && (
                <p className="text-xs text-green-600">
                  {analyticsData.keyMetrics.overallSuccessRate}% success rate
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">Overall Progress</p>
              <p className="text-2xl font-bold text-gray-900">{metrics.totalProgress}%</p>
              {analyticsData?.recentTrends?.successRate && (
                <p className="text-xs text-blue-600">
                  {analyticsData.recentTrends.successRate}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <BarChart3 className="w-5 h-5 text-purple-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">Doc Progress</p>
              <p className="text-2xl font-bold text-gray-900">{metrics.avgDocProgress}%</p>
              {analyticsData?.keyMetrics?.documentEfficiency && (
                <p className="text-xs text-purple-600">
                  {analyticsData.keyMetrics.documentEfficiency}% efficiency
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Award className="w-5 h-5 text-yellow-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">Success Rate</p>
              <p className="text-2xl font-bold text-gray-900">
                {metrics.total > 0 ? Math.round((metrics.approved / metrics.total) * 100) : 0}%
              </p>
              {analyticsData?.keyMetrics?.peerPercentile && (
                <p className="text-xs text-yellow-600">
                  Top {analyticsData.keyMetrics.peerPercentile}%
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* AI Performance Insights */}
      {analyticsData && (
        <div className="bg-gradient-to-r from-purple-50 to-indigo-50 p-6 rounded-lg border border-purple-200">
          <div className="flex items-center space-x-2 mb-4">
            <Brain className="w-5 h-5 text-purple-600" />
            <h3 className="text-lg font-semibold text-purple-800">AI Performance Insights</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <Zap className="w-4 h-4 text-green-600" />
                <span className="text-sm font-medium text-gray-700">Processing Time</span>
              </div>
              <p className="text-2xl font-bold text-green-600">
                {analyticsData.keyMetrics.averageProcessingTime} days
              </p>
              <p className="text-xs text-gray-500">
                {analyticsData.recentTrends.processingTime} trend
              </p>
            </div>
            
            <div className="bg-white p-4 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <Shield className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-medium text-gray-700">Risk Level</span>
              </div>
              <p className="text-2xl font-bold text-blue-600">
                {analyticsData.keyMetrics.overallRisk || 'Low'}
              </p>
              <p className="text-xs text-gray-500">Based on AI analysis</p>
            </div>
            
            <div className="bg-white p-4 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <TrendingUp className="w-4 h-4 text-purple-600" />
                <span className="text-sm font-medium text-gray-700">ROI</span>
              </div>
              <p className="text-2xl font-bold text-purple-600">
                {analyticsData.keyMetrics.totalROI}%
              </p>
              <p className="text-xs text-gray-500">Return on investment</p>
            </div>
          </div>
        </div>
      )}

      {/* Status Distribution Chart */}
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Application Status Distribution</h3>
        <div className="space-y-3">
          {getStatusDistribution().map((status) => (
            <div key={status.label} className="flex items-center space-x-3">
              <div className="w-24 text-sm font-medium text-gray-700">{status.label}</div>
              <div className="flex-1 bg-gray-200 rounded-full h-3">
                <div 
                  className={`h-3 rounded-full transition-all duration-300 ${status.color}`}
                  style={{ width: `${status.percentage}%` }}
                ></div>
              </div>
              <div className="w-16 text-right text-sm font-medium text-gray-900">
                {status.value} ({status.percentage}%)
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Upcoming Deadlines */}
      {metrics.upcomingDeadlines.length > 0 && (
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Upcoming Deadlines</h3>
          <div className="space-y-3">
            {metrics.upcomingDeadlines.map((scheme) => {
              const deadline = new Date(scheme.deadline_reminder!);
              const now = new Date();
              const diffTime = deadline.getTime() - now.getTime();
              const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
              
              return (
                <div key={scheme.id} className="flex items-center justify-between p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Calendar className="w-5 h-5 text-yellow-600" />
                    <div>
                      <p className="font-medium text-gray-900">Scheme ID: {scheme.scheme_id}</p>
                      <p className="text-sm text-gray-600">
                        Deadline: {deadline.toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      diffDays === 0 ? 'bg-red-100 text-red-800' :
                      diffDays <= 3 ? 'bg-orange-100 text-orange-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {diffDays === 0 ? 'Due Today' :
                       diffDays === 1 ? 'Due Tomorrow' :
                       `Due in ${diffDays} days`}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Progress Insights */}
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Progress Insights</h3>
        <div className="space-y-4">
          {metrics.total === 0 ? (
            <p className="text-gray-600">Start adding schemes to see your progress insights!</p>
          ) : (
            <>
              {metrics.approved > 0 && (
                <div className="flex items-center space-x-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <p className="text-green-800">
                    <span className="font-medium">Congratulations!</span> You&apos;ve successfully completed {metrics.approved} scheme{metrics.approved > 1 ? 's' : ''}.
                  </p>
                </div>
              )}
              
              {metrics.inProgress > 0 && (
                <div className="flex items-center space-x-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <AlertCircle className="w-5 h-5 text-blue-600" />
                  <p className="text-blue-800">
                    <span className="font-medium">Keep going!</span> You have {metrics.inProgress} scheme{metrics.inProgress > 1 ? 's' : ''} in progress.
                  </p>
                </div>
              )}
              
              {metrics.notStarted > 0 && (
                <div className="flex items-center space-x-3 p-3 bg-gray-50 border border-gray-200 rounded-lg">
                  <Clock className="w-5 h-5 text-gray-600" />
                  <p className="text-gray-700">
                    <span className="font-medium">Ready to start?</span> You have {metrics.notStarted} scheme{metrics.notStarted > 1 ? 's' : ''} waiting to begin.
                  </p>
                </div>
              )}
              
              {metrics.avgDocProgress < 50 && (
                <div className="flex items-center space-x-3 p-3 bg-orange-50 border border-orange-200 rounded-lg">
                  <BarChart3 className="w-5 h-5 text-orange-600" />
                  <p className="text-orange-800">
                    <span className="font-medium">Document collection tip:</span> Focus on collecting required documents to speed up your applications.
                  </p>
                </div>
              )}

              {/* AI Recommendations */}
              {analyticsData?.recommendations && (
                <div className="flex items-center space-x-3 p-3 bg-purple-50 border border-purple-200 rounded-lg">
                  <Brain className="w-5 h-5 text-purple-600" />
                  <div>
                    <p className="text-purple-800">
                      <span className="font-medium">AI Recommendation:</span> {analyticsData.recommendations[0]}
                    </p>
                    {analyticsData.recommendations[1] && (
                      <p className="text-purple-700 text-sm mt-1">
                        {analyticsData.recommendations[1]}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
