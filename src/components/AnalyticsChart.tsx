'use client';

import { useState } from 'react';
import { BarChart3, TrendingUp, TrendingDown, Activity } from 'lucide-react';

interface AnalyticsChartProps {
  data?: any;
}

export default function AnalyticsChart({ data }: AnalyticsChartProps) {
  const [timeRange, setTimeRange] = useState('7d');

  // Mock data for demonstration
  const mockData = {
    '7d': [
      { date: 'Mon', applications: 12, approvals: 8, rejections: 4 },
      { date: 'Tue', applications: 15, approvals: 10, rejections: 5 },
      { date: 'Wed', applications: 8, approvals: 6, rejections: 2 },
      { date: 'Thu', applications: 20, approvals: 14, rejections: 6 },
      { date: 'Fri', applications: 18, approvals: 12, rejections: 6 },
      { date: 'Sat', applications: 10, approvals: 7, rejections: 3 },
      { date: 'Sun', applications: 14, approvals: 9, rejections: 5 },
    ],
    '30d': [
      { date: 'Week 1', applications: 85, approvals: 58, rejections: 27 },
      { date: 'Week 2', applications: 92, approvals: 64, rejections: 28 },
      { date: 'Week 3', applications: 78, approvals: 52, rejections: 26 },
      { date: 'Week 4', applications: 95, approvals: 68, rejections: 27 },
    ],
    '90d': [
      { date: 'Month 1', applications: 320, approvals: 225, rejections: 95 },
      { date: 'Month 2', applications: 345, approvals: 242, rejections: 103 },
      { date: 'Month 3', applications: 298, approvals: 208, rejections: 90 },
    ],
  };

  const currentData = mockData[timeRange as keyof typeof mockData] || mockData['7d'];

  const totalApplications = currentData.reduce((sum, item) => sum + item.applications, 0);
  const totalApprovals = currentData.reduce((sum, item) => sum + item.approvals, 0);
  const approvalRate = totalApplications > 0 ? (totalApprovals / totalApplications * 100).toFixed(1) : '0';

  return (
    <div className="bg-white rounded-lg p-6 border border-gray-200">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Application Analytics</h3>
          <p className="text-sm text-gray-600">Track your application performance over time</p>
        </div>
        <div className="flex items-center space-x-2">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="text-sm border border-gray-300 rounded-md px-3 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-blue-50 rounded-lg p-4">
          <div className="flex items-center">
            <BarChart3 className="w-5 h-5 text-blue-600 mr-2" />
            <div>
              <p className="text-sm text-blue-600 font-medium">Total Applications</p>
              <p className="text-2xl font-bold text-blue-900">{totalApplications}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-green-50 rounded-lg p-4">
          <div className="flex items-center">
            <TrendingUp className="w-5 h-5 text-green-600 mr-2" />
            <div>
              <p className="text-sm text-green-600 font-medium">Approval Rate</p>
              <p className="text-2xl font-bold text-green-900">{approvalRate}%</p>
            </div>
          </div>
        </div>
        
        <div className="bg-orange-50 rounded-lg p-4">
          <div className="flex items-center">
            <Activity className="w-5 h-5 text-orange-600 mr-2" />
            <div>
              <p className="text-sm text-orange-600 font-medium">Active Applications</p>
              <p className="text-2xl font-bold text-orange-900">{totalApplications - totalApprovals}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Chart Placeholder */}
      <div className="bg-gray-50 rounded-lg p-8 text-center">
        <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-600">Interactive chart visualization</p>
        <p className="text-sm text-gray-500">Chart component will be implemented here</p>
      </div>

      {/* Data Table */}
      <div className="mt-6">
        <h4 className="text-sm font-medium text-gray-900 mb-3">Detailed Breakdown</h4>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-2 font-medium text-gray-700">Date</th>
                <th className="text-right py-2 font-medium text-gray-700">Applications</th>
                <th className="text-right py-2 font-medium text-gray-700">Approvals</th>
                <th className="text-right py-2 font-medium text-gray-700">Rejections</th>
                <th className="text-right py-2 font-medium text-gray-700">Rate</th>
              </tr>
            </thead>
            <tbody>
              {currentData.map((item, index) => (
                <tr key={index} className="border-b border-gray-100">
                  <td className="py-2 text-gray-900">{item.date}</td>
                  <td className="py-2 text-right text-gray-900">{item.applications}</td>
                  <td className="py-2 text-right text-green-600">{item.approvals}</td>
                  <td className="py-2 text-right text-red-600">{item.rejections}</td>
                  <td className="py-2 text-right text-gray-900">
                    {item.applications > 0 ? (item.approvals / item.applications * 100).toFixed(1) : '0'}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}


