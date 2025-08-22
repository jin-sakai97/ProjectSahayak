'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { 
  Plus, 
  Search, 
  Eye, 
  Edit, 
  Trash2, 
  MoreHorizontal,
  FileText,
  Calendar,
  Building2,
  Clock
} from 'lucide-react';
import Link from 'next/link';

interface Scheme {
  id: string;
  name: string;
  description: string;
  provider: string;
  jurisdiction: string;
  status: 'draft' | 'review' | 'published' | 'archived';
  complexity: 'low' | 'medium' | 'high';
  deadline?: string;
  categories: string[];
  created_at: string;
}

const mockSchemes: Scheme[] = [
  {
    id: 'pm_kisan',
    name: 'PM Kisan Samman Nidhi',
    description: 'Direct income support of ₹6,000 per year to eligible farmer families',
    provider: 'Ministry of Agriculture',
    jurisdiction: 'National',
    status: 'published',
    complexity: 'low',
    deadline: '2024-12-31',
    categories: ['agriculture', 'income_support', 'farmers'],
    created_at: '2024-01-15'
  },
  {
    id: 'ayushman_bharat',
    name: 'Ayushman Bharat Yojana',
    description: 'Health insurance coverage up to ₹5 lakhs per family per year',
    provider: 'Ministry of Health',
    jurisdiction: 'National',
    status: 'published',
    complexity: 'medium',
    categories: ['healthcare', 'insurance', 'family'],
    created_at: '2024-01-10'
  },
  {
    id: 'ujjwala',
    name: 'Pradhan Mantri Ujjwala Yojana',
    description: 'Free LPG connections to women from BPL households',
    provider: 'Ministry of Petroleum',
    jurisdiction: 'National',
    status: 'draft',
    complexity: 'low',
    categories: ['energy', 'women', 'bpl'],
    created_at: '2024-01-20'
  }
];

export default function SchemesPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const [schemes, setSchemes] = useState<Scheme[]>(mockSchemes);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [complexityFilter, setComplexityFilter] = useState<string>('all');

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated || (user?.role !== 'admin' && user?.role !== 'official')) {
        router.push('/login?next=/admin/schemes');
        return;
      }
    }
  }, [isLoading, isAuthenticated, user, router]);

  const filteredSchemes = schemes.filter(scheme => {
    const matchesSearch = scheme.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         scheme.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         scheme.provider.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || scheme.status === statusFilter;
    const matchesComplexity = complexityFilter === 'all' || scheme.complexity === complexityFilter;
    
    return matchesSearch && matchesStatus && matchesComplexity;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published': return 'bg-green-100 text-green-800';
      case 'review': return 'bg-yellow-100 text-yellow-800';
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'archived': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getComplexityColor = (complexity: string) => {
    switch (complexity) {
      case 'low': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'high': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleDeleteScheme = (schemeId: string) => {
    if (confirm('Are you sure you want to delete this scheme?')) {
      setSchemes(schemes.filter(scheme => scheme.id !== schemeId));
    }
  };

  if (isLoading || !isAuthenticated || (user?.role !== 'admin' && user?.role !== 'official')) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading schemes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Scheme Management</h1>
          <p className="text-lg text-gray-600 mt-2">
            Manage government schemes, eligibility rules, and application processes.
          </p>
        </div>
        <Link
          href="/admin/schemes/new"
          className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add New Scheme
        </Link>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search schemes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Status</option>
              <option value="draft">Draft</option>
              <option value="review">Review</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Complexity</label>
            <select
              value={complexityFilter}
              onChange={(e) => setComplexityFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Complexity</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
        </div>
      </div>

      {/* Schemes Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">
              Schemes ({filteredSchemes.length})
            </h3>
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              <FileText className="w-4 h-4" />
              <span>Total: {schemes.length}</span>
            </div>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Scheme Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Provider & Jurisdiction
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status & Complexity
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Categories
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredSchemes.map((scheme) => (
                <tr key={scheme.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{scheme.name}</div>
                      <div className="text-sm text-gray-500 mt-1 line-clamp-2">
                        {scheme.description}
                      </div>
                      <div className="flex items-center mt-2 text-xs text-gray-400">
                        <Calendar className="w-3 h-3 mr-1" />
                        Created: {new Date(scheme.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  </td>
                  
                  <td className="px-6 py-4">
                    <div className="flex items-center text-sm text-gray-900">
                      <Building2 className="w-4 h-4 mr-2 text-gray-400" />
                      {scheme.provider}
                    </div>
                    <div className="text-sm text-gray-500 mt-1">{scheme.jurisdiction}</div>
                  </td>
                  
                  <td className="px-6 py-4">
                    <div className="space-y-2">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(scheme.status)}`}>
                        {scheme.status.charAt(0).toUpperCase() + scheme.status.slice(1)}
                      </span>
                      <div>
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getComplexityColor(scheme.complexity)}`}>
                          {scheme.complexity.charAt(0).toUpperCase() + scheme.complexity.slice(1)}
                        </span>
                      </div>
                      {scheme.deadline && (
                        <div className="flex items-center text-xs text-gray-500">
                          <Clock className="w-3 h-3 mr-1" />
                          Deadline: {new Date(scheme.deadline).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                  </td>
                  
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {scheme.categories.slice(0, 3).map((category, index) => (
                        <span
                          key={index}
                          className="inline-flex px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full"
                        >
                          {category.replace('_', ' ')}
                        </span>
                      ))}
                      {scheme.categories.length > 3 && (
                        <span className="inline-flex px-2 py-1 text-xs font-medium bg-gray-100 text-gray-800 rounded-full">
                          +{scheme.categories.length - 3}
                        </span>
                      )}
                    </div>
                  </td>
                  
                  <td className="px-6 py-4 text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <Link
                        href={`/admin/schemes/${scheme.id}`}
                        className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                      <Link
                        href={`/admin/schemes/${scheme.id}/edit`}
                        className="text-green-600 hover:text-green-900 p-1 rounded hover:bg-green-50"
                        title="Edit Scheme"
                      >
                        <Edit className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => handleDeleteScheme(scheme.id)}
                        className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50"
                        title="Delete Scheme"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <button className="text-gray-400 hover:text-gray-600 p-1 rounded hover:bg-gray-50">
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {filteredSchemes.length === 0 && (
          <div className="text-center py-12">
            <FileText className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No schemes found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm || statusFilter !== 'all' || complexityFilter !== 'all' 
                ? 'Try adjusting your filters or search terms.'
                : 'Get started by creating a new scheme.'
              }
            </p>
            {!searchTerm && statusFilter === 'all' && complexityFilter === 'all' && (
              <div className="mt-6">
                <Link
                  href="/admin/schemes/new"
                  className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add New Scheme
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
