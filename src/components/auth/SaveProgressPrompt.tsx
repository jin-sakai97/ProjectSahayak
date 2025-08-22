'use client';

import React, { useState, useEffect } from 'react';
import { Save, X, Star, Shield, Bell } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';

interface SaveProgressPromptProps {
  trigger: 'quiz_complete' | 'checklist_view' | 'manual';
  onDismiss?: () => void;
}

export default function SaveProgressPrompt({ trigger, onDismiss }: SaveProgressPromptProps) {
  const [isVisible, setIsVisible] = useState(false);
  const router = useRouter();
  const [isDismissed, setIsDismissed] = useState(false);
  
  const { isAuthenticated, hasGuestData, migrateGuestData } = useAuth();

  useEffect(() => {
    // Don't show if already authenticated or no guest data
    if (isAuthenticated || !hasGuestData) {
      return;
    }

    // Check if user has previously dismissed this prompt
    const dismissedKey = `save_progress_dismissed_${trigger}`;
    const wasDismissed = localStorage.getItem(dismissedKey) === 'true';
    
    if (wasDismissed) {
      return;
    }

    // Show prompt based on trigger
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, trigger === 'quiz_complete' ? 2000 : 5000);

    return () => clearTimeout(timer);
  }, [isAuthenticated, hasGuestData, trigger]);

  const handleSaveProgress = () => {
    router.push('/signup');
  };

  const handleDismiss = () => {
    setIsVisible(false);
    setIsDismissed(true);
    
    // Remember dismissal
    const dismissedKey = `save_progress_dismissed_${trigger}`;
    localStorage.setItem(dismissedKey, 'true');
    
    onDismiss?.();
  };



  if (!isVisible || isAuthenticated || !hasGuestData || isDismissed) {
    return null;
  }

  const getPromptContent = () => {
    switch (trigger) {
      case 'quiz_complete':
        return {
          title: '🎉 Great! You found your matches!',
          subtitle: 'Save your progress to access these benefits anytime',
          features: [
            'Keep track of your applications',
            'Get deadline reminders',
            'Discover new matching schemes'
          ]
        };
      case 'checklist_view':
        return {
          title: '📋 Your checklist is ready!',
          subtitle: 'Create an account to save your progress and get reminders',
          features: [
            'Track document collection',
            'Get application reminders',
            'Save multiple checklists'
          ]
        };
      default:
        return {
          title: '💫 Save your progress',
          subtitle: 'Create a free account to keep track of your benefits',
          features: [
            'Never lose your data',
            'Get personalized recommendations',
            'Track your applications'
          ]
        };
    }
  };

  const content = getPromptContent();

  return (
    <>
      {/* Floating Prompt */}
      <div className="fixed bottom-4 right-4 max-w-sm bg-white border border-gray-200 rounded-lg shadow-xl p-6 z-40">
        {/* Close Button */}
        <button
          onClick={handleDismiss}
          className="absolute top-2 right-2 p-1 hover:bg-gray-100 rounded-full transition-colors"
        >
          <X className="w-4 h-4 text-gray-400" />
        </button>

        {/* Content */}
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {content.title}
          </h3>
          <p className="text-sm text-gray-600 mb-3">
            {content.subtitle}
          </p>

          {/* Features */}
          <div className="space-y-2 mb-4">
            {content.features.map((feature, index) => (
              <div key={index} className="flex items-center text-sm text-gray-600">
                <div className="w-4 h-4 bg-green-100 rounded-full flex items-center justify-center mr-2 flex-shrink-0">
                  <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                </div>
                {feature}
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-2">
          <button
            onClick={handleSaveProgress}
            className="w-full flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
          >
            <Save className="w-4 h-4 mr-2" />
            Save Progress (Free)
          </button>
          
          <button
            onClick={handleDismiss}
            className="w-full px-4 py-2 text-gray-600 hover:text-gray-700 transition-colors text-sm"
          >
            Maybe later
          </button>
        </div>

        {/* Trust Indicators */}
        <div className="flex items-center justify-center space-x-4 mt-3 pt-3 border-t border-gray-100">
          <div className="flex items-center text-xs text-gray-500">
            <Shield className="w-3 h-3 mr-1" />
            Secure
          </div>
          <div className="flex items-center text-xs text-gray-500">
            <Star className="w-3 h-3 mr-1" />
            Free
          </div>
          <div className="flex items-center text-xs text-gray-500">
            <Bell className="w-3 h-3 mr-1" />
            No spam
          </div>
        </div>
      </div>

      {/* Auth Modal */}

    </>
  );
}
