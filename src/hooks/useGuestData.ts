'use client';

import { useState, useEffect, useCallback } from 'react';
import { UserResponse, SchemeMatch, ChecklistItem } from '@/types';
import { GuestData } from '@/types/auth';

const GUEST_DATA_KEY = 'schematch_guest_data';
const GUEST_RESPONSES_KEY = 'schematch_user_responses';
const GUEST_MATCHES_KEY = 'schematch_matches';
const GUEST_CHECKLIST_KEY = 'schematch_checklist';

export function useGuestData() {
  const [guestData, setGuestData] = useState<GuestData | null>(null);
  const [hasGuestData, setHasGuestData] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Load guest data from localStorage
  const loadGuestData = useCallback(() => {
    try {
      setIsLoading(true);
      
      // Try to load consolidated guest data first
      const consolidatedData = localStorage.getItem(GUEST_DATA_KEY);
      if (consolidatedData) {
        const data: GuestData = JSON.parse(consolidatedData);
        setGuestData(data);
        setHasGuestData(true);
        return;
      }

      // Fallback: Load from individual keys (legacy support)
      const userResponse = localStorage.getItem(GUEST_RESPONSES_KEY);
      const matches = localStorage.getItem(GUEST_MATCHES_KEY);
      const checklistItems = localStorage.getItem(GUEST_CHECKLIST_KEY);

      if (userResponse || matches || checklistItems) {
        const data: GuestData = {
          userResponse: userResponse ? JSON.parse(userResponse) : undefined,
          matches: matches ? JSON.parse(matches) : undefined,
          checklistItems: checklistItems ? JSON.parse(checklistItems) : undefined,
          lastQuizDate: userResponse ? new Date().toISOString() : undefined
        };
        
        // Consolidate the data
        saveGuestData(data);
        setGuestData(data);
        setHasGuestData(true);
      } else {
        setHasGuestData(false);
        setGuestData(null);
      }
    } catch (error) {
      console.error('Error loading guest data:', error);
      setHasGuestData(false);
      setGuestData(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Save guest data to localStorage
  const saveGuestData = useCallback((data: GuestData) => {
    try {
      localStorage.setItem(GUEST_DATA_KEY, JSON.stringify(data));
      setGuestData(data);
      setHasGuestData(true);
    } catch (error) {
      console.error('Error saving guest data:', error);
    }
  }, []);

  // Update specific parts of guest data
  const updateGuestData = useCallback((updates: Partial<GuestData>) => {
    const currentData = guestData || {};
    const updatedData = { ...currentData, ...updates };
    saveGuestData(updatedData);
  }, [guestData, saveGuestData]);

  // Save quiz results
  const saveQuizResults = useCallback((userResponse: UserResponse, matches: SchemeMatch[]) => {
    updateGuestData({
      userResponse,
      matches,
      lastQuizDate: new Date().toISOString()
    });
  }, [updateGuestData]);

  // Save checklist items
  const saveChecklistItems = useCallback((checklistItems: ChecklistItem[]) => {
    updateGuestData({ checklistItems });
  }, [updateGuestData]);

  // Add saved scheme to guest data
  const addSavedScheme = useCallback((schemeId: string, notes?: string) => {
    const currentData = guestData || {};
    const savedSchemes = currentData.savedSchemes || [];
    
    // Check if scheme is already saved
    if (savedSchemes.some(s => s.scheme_id === schemeId)) {
      return;
    }

    const newSavedScheme = {
      id: Date.now().toString(),
      scheme_id: schemeId,
      saved_date: new Date().toISOString(),
      application_status: 'not_started' as const,
      documents_collected: [],
      notes: notes || ''
    };

    updateGuestData({
      savedSchemes: [...savedSchemes, newSavedScheme]
    });
  }, [guestData, updateGuestData]);

  // Clear all guest data
  const clearGuestData = useCallback(() => {
    try {
      localStorage.removeItem(GUEST_DATA_KEY);
      localStorage.removeItem(GUEST_RESPONSES_KEY);
      localStorage.removeItem(GUEST_MATCHES_KEY);
      localStorage.removeItem(GUEST_CHECKLIST_KEY);
      setGuestData(null);
      setHasGuestData(false);
    } catch (error) {
      console.error('Error clearing guest data:', error);
    }
  }, []);

  // Get guest data summary for display
  const getGuestDataSummary = useCallback(() => {
    if (!guestData) return null;

    const summary = {
      hasQuizData: !!guestData.userResponse,
      matchesCount: guestData.matches?.length || 0,
      checklistItemsCount: guestData.checklistItems?.length || 0,
      savedSchemesCount: guestData.savedSchemes?.length || 0,
      lastQuizDate: guestData.lastQuizDate,
      totalBenefits: guestData.matches?.reduce((sum, match) => {
        const benefit = match.scheme.benefit;
        const amount = parseInt(benefit.replace(/[^\d]/g, ''));
        return sum + (isNaN(amount) ? 0 : amount);
      }, 0) || 0
    };

    return summary;
  }, [guestData]);

  // Check if specific data exists
  const hasQuizData = useCallback(() => {
    return !!(guestData?.userResponse && guestData?.matches);
  }, [guestData]);

  const hasChecklistData = useCallback(() => {
    return !!(guestData?.checklistItems && guestData.checklistItems.length > 0);
  }, [guestData]);

  const hasSavedSchemes = useCallback(() => {
    return !!(guestData?.savedSchemes && guestData.savedSchemes.length > 0);
  }, [guestData]);

  useEffect(() => {
    loadGuestData();
  }, [loadGuestData]);

  return {
    guestData,
    hasGuestData,
    isLoading,
    saveQuizResults,
    saveChecklistItems,
    addSavedScheme,
    clearGuestData,
    getGuestDataSummary,
    hasQuizData,
    hasChecklistData,
    hasSavedSchemes,
    updateGuestData,
    loadGuestData
  };
}

// Enhanced guest data type with saved schemes
export interface EnhancedGuestData extends GuestData {
  savedSchemes?: Array<{
    id: string;
    scheme_id: string;
    saved_date: string;
    application_status: 'not_started' | 'in_progress' | 'submitted' | 'approved' | 'rejected';
    documents_collected: string[];
    notes?: string;
  }>;
}
