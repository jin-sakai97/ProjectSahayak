'use client';

import { useState, useEffect } from 'react';
import { 
  CheckCircle, 
  X, 
  Sparkles, 
  Target, 
  FileText, 
  Save,
  TrendingUp,
  ArrowRight
} from 'lucide-react';
import { MigrationResult } from '@/services/dataMigrationService';

interface MigrationSuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  migrationResult: MigrationResult | null;
  guestDataSummary?: {
    matchesCount: number;
    savedSchemesCount: number;
    checklistItemsCount: number;
    totalBenefits: number;
  } | null;
}

export default function MigrationSuccessModal({
  isOpen,
  onClose,
  migrationResult,
  guestDataSummary
}: MigrationSuccessModalProps) {
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen || !migrationResult) return null;

  const getMigratedItems = () => {
    const items = [];
    
    if (migrationResult.migratedData.quizHistory) {
      items.push({
        icon: Target,
        title: 'Quiz Results',
        description: `${guestDataSummary?.matchesCount || 0} matched schemes worth ₹${guestDataSummary?.totalBenefits?.toLocaleString() || 0}`,
        color: 'text-blue-600',
        bgColor: 'bg-blue-100'
      });
    }

    if (migrationResult.migratedData.savedSchemes) {
      items.push({
        icon: Save,
        title: 'Saved Schemes',
        description: `${guestDataSummary?.savedSchemesCount || 0} schemes ready for tracking`,
        color: 'text-green-600',
        bgColor: 'bg-green-100'
      });
    }

    if (migrationResult.migratedData.checklistItems) {
      items.push({
        icon: FileText,
        title: 'Document Checklist',
        description: `${guestDataSummary?.checklistItemsCount || 0} documents organized`,
        color: 'text-purple-600',
        bgColor: 'bg-purple-100'
      });
    }

    return items;
  };

  const migratedItems = getMigratedItems();

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        {/* Background overlay */}
        <div 
          className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
          onClick={onClose}
        />

        {/* Modal */}
        <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-green-100 rounded-full">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Welcome to SchemeMatch!
                </h3>
                <p className="text-sm text-gray-600">
                  Your data has been successfully saved
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Success message */}
          <div className="mb-6">
            <div className="flex items-center space-x-2 mb-2">
              <Sparkles className="w-5 h-5 text-yellow-500" />
              <span className="font-medium text-gray-900">
                {migrationResult.success ? 'Migration completed successfully!' : 'Partial migration completed'}
              </span>
            </div>
            <p className="text-sm text-gray-600">
              {migrationResult.success 
                ? 'All your progress has been safely transferred to your account.'
                : 'Some data was transferred, but there were issues with other items.'
              }
            </p>
          </div>

          {/* Migrated items */}
          <div className="space-y-3 mb-6">
            <h4 className="text-sm font-medium text-gray-900">What was saved:</h4>
            {migratedItems.length > 0 ? (
              migratedItems.map((item, index) => (
                <div key={index} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                  <div className={`p-2 ${item.bgColor} rounded-lg`}>
                    <item.icon className={`w-4 h-4 ${item.color}`} />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{item.title}</p>
                    <p className="text-xs text-gray-600">{item.description}</p>
                  </div>
                  <CheckCircle className="w-4 h-4 text-green-500" />
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500 italic">No data was available to migrate.</p>
            )}
          </div>

          {/* Errors (if any) */}
          {migrationResult.errors && migrationResult.errors.length > 0 && (
            <div className="mb-6">
              <button
                onClick={() => setShowDetails(!showDetails)}
                className="text-sm text-red-600 hover:text-red-700 transition-colors"
              >
                {showDetails ? 'Hide' : 'Show'} migration issues ({migrationResult.errors.length})
              </button>
              
              {showDetails && (
                <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <ul className="text-sm text-red-700 space-y-1">
                    {migrationResult.errors.map((error, index) => (
                      <li key={index}>• {error}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Success stats */}
          {migrationResult.success && guestDataSummary && (
            <div className="bg-gradient-to-r from-blue-50 to-green-50 p-4 rounded-lg mb-6">
              <div className="flex items-center space-x-2 mb-2">
                <TrendingUp className="w-5 h-5 text-blue-600" />
                <span className="font-medium text-gray-900">Your SchemeMatch Journey</span>
              </div>
              <div className="grid grid-cols-2 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-blue-600">
                    {guestDataSummary.matchesCount}
                  </p>
                  <p className="text-xs text-gray-600">Schemes Found</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-green-600">
                    ₹{guestDataSummary.totalBenefits.toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-600">Potential Benefits</p>
                </div>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex space-x-3">
            <button
              onClick={() => {
                onClose();
                window.location.href = '/dashboard';
              }}
              className="flex-1 flex items-center justify-center space-x-2 bg-blue-600 text-white text-sm font-medium py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
            >
              <span>Go to Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Close
            </button>
          </div>

          {/* Footer tip */}
          <div className="mt-4 pt-4 border-t border-gray-200">
            <p className="text-xs text-gray-500 text-center">
              💡 Tip: Your data is now synced across all devices when you sign in
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
