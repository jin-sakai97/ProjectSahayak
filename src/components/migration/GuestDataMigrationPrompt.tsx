'use client';

import { useState, useEffect } from 'react';
import { 
  Save, 
  Clock, 
  CheckCircle, 
  FileText, 
  Target,
  X,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useGuestData } from '@/hooks/useGuestData';

interface GuestDataMigrationPromptProps {
  trigger?: 'quiz_completion' | 'scheme_save' | 'checklist_view' | 'manual';
  onDismiss?: () => void;
  className?: string;
}

export default function GuestDataMigrationPrompt({ 
  trigger = 'manual', 
  onDismiss,
  className = ''
}: GuestDataMigrationPromptProps) {
  const { isAuthenticated } = useAuth();
  const { hasGuestData, getGuestDataSummary, isLoading } = useGuestData();
  const [isVisible, setIsVisible] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  const summary = getGuestDataSummary();

  useEffect(() => {
    // Don't show if user is already authenticated or no guest data
    if (isAuthenticated || !hasGuestData || isLoading || isDismissed) {
      setIsVisible(false);
      return;
    }

    // Check if this prompt was recently dismissed
    const dismissedKey = `migration_prompt_dismissed_${trigger}`;
    const lastDismissed = localStorage.getItem(dismissedKey);
    const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000;

    if (lastDismissed && parseInt(lastDismissed) > oneDayAgo) {
      return;
    }

    // Show the prompt based on trigger conditions
    const shouldShow = (() => {
      switch (trigger) {
        case 'quiz_completion':
          return summary?.hasQuizData && summary.matchesCount > 0;
        case 'scheme_save':
          return summary?.savedSchemesCount > 0;
        case 'checklist_view':
          return summary?.checklistItemsCount > 0;
        case 'manual':
          return true;
        default:
          return false;
      }
    })();

    setIsVisible(shouldShow);
  }, [isAuthenticated, hasGuestData, isLoading, summary, trigger, isDismissed]);

  const handleDismiss = () => {
    const dismissedKey = `migration_prompt_dismissed_${trigger}`;
    localStorage.setItem(dismissedKey, Date.now().toString());
    setIsDismissed(true);
    setIsVisible(false);
    onDismiss?.();
  };

  const handleSignUp = () => {
    // This will trigger the auth modal to open
    const signInButton = document.querySelector('[data-auth-trigger="true"]') as HTMLButtonElement;
    if (signInButton) {
      signInButton.click();
    }
  };

  const getPromptMessage = () => {
    switch (trigger) {
      case 'quiz_completion':
        return {
          title: 'Great job! You found some amazing schemes!',
          subtitle: `You&apos;re eligible for ${summary?.matchesCount || 0} schemes worth ₹${summary?.totalBenefits?.toLocaleString() || 0}`,
          cta: 'Create account to save your results'
        };
      case 'scheme_save':
        return {
          title: 'Your scheme collection is growing!',
          subtitle: `You&apos;ve saved ${summary?.savedSchemesCount || 0} schemes to track`,
          cta: 'Create account to never lose your progress'
        };
      case 'checklist_view':
        return {
          title: 'Stay organized with your documents!',
          subtitle: `You have ${summary?.checklistItemsCount || 0} documents to track`,
          cta: 'Create account to save your checklist'
        };
      default:
        return {
          title: 'Don&apos;t lose your progress!',
          subtitle: 'You have valuable data that could be lost',
          cta: 'Create account to save everything'
        };
    }
  };

  if (!isVisible || !summary) {
    return null;
  }

  const message = getPromptMessage();

  return (
    <div className={`fixed bottom-4 right-4 max-w-sm bg-white rounded-lg shadow-lg border border-gray-200 p-4 z-50 ${className}`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 bg-blue-100 rounded-full">
            <Sparkles className="w-4 h-4 text-blue-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 text-sm">{message.title}</h3>
            <p className="text-xs text-gray-600">{message.subtitle}</p>
          </div>
        </div>
        <button
          onClick={handleDismiss}
          className="text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-2 mb-3">
        {summary.hasQuizData && (
          <div className="flex items-center space-x-2 text-xs text-gray-600">
            <CheckCircle className="w-3 h-3 text-green-500" />
            <span>Quiz completed</span>
          </div>
        )}
        {summary.matchesCount > 0 && (
          <div className="flex items-center space-x-2 text-xs text-gray-600">
            <Target className="w-3 h-3 text-blue-500" />
            <span>{summary.matchesCount} matches</span>
          </div>
        )}
        {summary.checklistItemsCount > 0 && (
          <div className="flex items-center space-x-2 text-xs text-gray-600">
            <FileText className="w-3 h-3 text-purple-500" />
            <span>{summary.checklistItemsCount} docs</span>
          </div>
        )}
        {summary.savedSchemesCount > 0 && (
          <div className="flex items-center space-x-2 text-xs text-gray-600">
            <Save className="w-3 h-3 text-orange-500" />
            <span>{summary.savedSchemesCount} saved</span>
          </div>
        )}
      </div>

      {/* Expandable Details */}
      {showDetails && (
        <div className="mb-3 p-2 bg-gray-50 rounded-md">
          <h4 className="text-xs font-medium text-gray-900 mb-2">Your data includes:</h4>
          <ul className="text-xs text-gray-600 space-y-1">
            {summary.hasQuizData && <li>• Quiz responses and eligibility data</li>}
            {summary.matchesCount > 0 && <li>• {summary.matchesCount} matched government schemes</li>}
            {summary.checklistItemsCount > 0 && <li>• Document checklist with {summary.checklistItemsCount} items</li>}
            {summary.savedSchemesCount > 0 && <li>• {summary.savedSchemesCount} saved schemes for tracking</li>}
            {summary.totalBenefits > 0 && <li>• Potential benefits worth ₹{summary.totalBenefits.toLocaleString()}</li>}
          </ul>
        </div>
      )}

      {/* Actions */}
      <div className="space-y-2">
        <button
          onClick={handleSignUp}
          className="w-full flex items-center justify-center space-x-2 bg-blue-600 text-white text-sm font-medium py-2 px-3 rounded-md hover:bg-blue-700 transition-colors"
        >
          <span>{message.cta}</span>
          <ArrowRight className="w-3 h-3" />
        </button>
        
        <div className="flex items-center justify-between">
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="text-xs text-blue-600 hover:text-blue-700 transition-colors"
          >
            {showDetails ? 'Hide details' : 'Show details'}
          </button>
          <button
            onClick={handleDismiss}
            className="text-xs text-gray-500 hover:text-gray-700 transition-colors"
          >
            Remind me later
          </button>
        </div>
      </div>

      {/* Progress Indicator */}
      <div className="mt-3 pt-3 border-t border-gray-100">
        <div className="flex items-center space-x-2">
          <Clock className="w-3 h-3 text-gray-400" />
          <span className="text-xs text-gray-500">
            {summary.lastQuizDate 
              ? `Last activity: ${new Date(summary.lastQuizDate).toLocaleDateString()}`
              : 'Data will be lost if browser is cleared'
            }
          </span>
        </div>
      </div>
    </div>
  );
}
