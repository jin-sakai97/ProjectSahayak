'use client';

import { useState } from 'react';
import { 
  Bookmark, 
  CheckCircle, 
  Clock, 
  FileText, 
  AlertCircle, 
  Edit3,
  X,
  Plus
} from 'lucide-react';
import { SavedScheme } from '@/types/auth';

interface SchemeProgressTrackerProps {
  savedSchemes: SavedScheme[];
  onUpdateScheme: (schemeId: string, updates: Partial<SavedScheme>) => void;
  onAddScheme: (schemeId: string) => void;
}

export default function SchemeProgressTracker({ 
  savedSchemes, 
  onUpdateScheme, 
  onAddScheme 
}: SchemeProgressTrackerProps) {
  const [editingScheme, setEditingScheme] = useState<string | null>(null);
  const [newSchemeId, setNewSchemeId] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'not_started':
        return 'bg-gray-100 text-gray-800';
      case 'in_progress':
        return 'bg-yellow-100 text-yellow-800';
      case 'submitted':
        return 'bg-blue-100 text-blue-800';
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'not_started':
        return <Clock className="w-4 h-4" />;
      case 'in_progress':
        return <AlertCircle className="w-4 h-4" />;
      case 'submitted':
        return <FileText className="w-4 h-4" />;
      case 'approved':
        return <CheckCircle className="w-4 h-4" />;
      case 'rejected':
        return <X className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const handleStatusUpdate = (schemeId: string, newStatus: string) => {
    onUpdateScheme(schemeId, { application_status: newStatus as 'not_started' | 'in_progress' | 'submitted' | 'approved' | 'rejected' });
    setEditingScheme(null);
  };

  const handleDocumentToggle = (schemeId: string, document: string) => {
    const scheme = savedSchemes.find(s => s.id === schemeId);
    if (!scheme) return;

    const updatedDocs = scheme.documents_collected.includes(document)
      ? scheme.documents_collected.filter(d => d !== document)
      : [...scheme.documents_collected, document];

    onUpdateScheme(schemeId, { documents_collected: updatedDocs });
  };

  const handleAddScheme = () => {
    if (newSchemeId.trim()) {
      onAddScheme(newSchemeId.trim());
      setNewSchemeId('');
      setShowAddForm(false);
    }
  };

  const calculateProgress = (scheme: SavedScheme) => {
    // Mock total documents - in real app, this would come from the scheme
    const totalDocs = 5; // Aadhaar, Income Certificate, Bank Passbook, Caste Certificate, Domicile
    const collectedDocs = scheme.documents_collected.length;
    return Math.round((collectedDocs / totalDocs) * 100);
  };

  return (
    <div className="space-y-6">
      {/* Header with Add Button */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">My Schemes Progress</h2>
        <button
          onClick={() => setShowAddForm(true)}
          className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Scheme
        </button>
      </div>

      {/* Add Scheme Form */}
      {showAddForm && (
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center space-x-3">
            <input
              type="text"
              placeholder="Enter scheme ID or name"
              value={newSchemeId}
              onChange={(e) => setNewSchemeId(e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={handleAddScheme}
              className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-md hover:bg-green-700 transition-colors"
            >
              Add
            </button>
            <button
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 bg-gray-600 text-white text-sm font-medium rounded-md hover:bg-gray-700 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Schemes List */}
      <div className="space-y-4">
        {savedSchemes.length === 0 ? (
          <div className="text-center py-8 bg-gray-50 rounded-lg">
            <Bookmark className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600">No schemes saved yet</p>
            <p className="text-sm text-gray-500">Add schemes to track your application progress</p>
          </div>
        ) : (
          savedSchemes.map((scheme) => (
            <div key={scheme.id} className="bg-white rounded-lg border border-gray-200 p-6">
              {/* Scheme Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <Bookmark className="w-5 h-5 text-blue-600" />
                  <div>
                    <h3 className="font-medium text-gray-900">Scheme ID: {scheme.scheme_id}</h3>
                    <p className="text-sm text-gray-600">
                      Saved on {new Date(scheme.saved_date).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                
                {/* Status Display/Edit */}
                <div className="flex items-center space-x-2">
                  {editingScheme === scheme.id ? (
                    <select
                      value={scheme.application_status}
                      onChange={(e) => handleStatusUpdate(scheme.id, e.target.value)}
                      className="px-3 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="not_started">Not Started</option>
                      <option value="in_progress">In Progress</option>
                      <option value="submitted">Submitted</option>
                      <option value="approved">Approved</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  ) : (
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(scheme.application_status)}`}>
                      {getStatusIcon(scheme.application_status)}
                      <span className="ml-1">{scheme.application_status.replace('_', ' ')}</span>
                    </span>
                  )}
                  
                  <button
                    onClick={() => setEditingScheme(editingScheme === scheme.id ? null : scheme.id)}
                    className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600">Document Collection Progress</span>
                  <span className="text-sm font-medium text-gray-900">
                    {calculateProgress(scheme)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${calculateProgress(scheme)}%` }}
                  ></div>
                </div>
              </div>

              {/* Documents Checklist */}
              <div className="mb-4">
                <h4 className="text-sm font-medium text-gray-900 mb-3">Required Documents</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {['Aadhaar', 'Income Certificate', 'Bank Passbook', 'Caste Certificate', 'Domicile'].map((doc) => (
                    <label key={doc} className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={scheme.documents_collected.includes(doc)}
                        onChange={() => handleDocumentToggle(scheme.id, doc)}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700">{doc}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Notes Section */}
              <div className="border-t border-gray-200 pt-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-medium text-gray-900">Notes</h4>
                  {editingScheme === scheme.id ? (
                    <button
                      onClick={() => setEditingScheme(null)}
                      className="text-sm text-blue-600 hover:text-blue-700"
                    >
                      Save
                    </button>
                  ) : (
                    <button
                      onClick={() => setEditingScheme(scheme.id)}
                      className="text-sm text-gray-600 hover:text-gray-700"
                    >
                      Edit
                    </button>
                  )}
                </div>
                {editingScheme === scheme.id ? (
                  <textarea
                    value={scheme.notes || ''}
                    onChange={(e) => onUpdateScheme(scheme.id, { notes: e.target.value })}
                    placeholder="Add notes about this scheme..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows={2}
                  />
                ) : (
                  <p className="text-sm text-gray-600">
                    {scheme.notes || 'No notes added yet'}
                  </p>
                )}
              </div>

              {/* Deadline Reminder */}
              {scheme.deadline_reminder && (
                <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                  <div className="flex items-center space-x-2">
                    <Clock className="w-4 h-4 text-yellow-600" />
                    <span className="text-sm text-yellow-800">
                      Deadline: {new Date(scheme.deadline_reminder).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
