'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { User as SupabaseUser } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import { User, AuthContextType, AuthState, GuestData, UserProfile, UserPreferences } from '@/types/auth';
import { DataMigrationService, MigrationResult } from '@/services/dataMigrationService';
import { useGuestData } from '@/hooks/useGuestData';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isLoading: true,
    isAuthenticated: false,
    hasGuestData: false,
  });
  
  const [migrationResult, setMigrationResult] = useState<MigrationResult | null>(null);
  const [showMigrationSuccess, setShowMigrationSuccess] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Check for guest data in localStorage
  const checkGuestData = (): boolean => {
    const userResponse = localStorage.getItem('userResponse');
    const matches = localStorage.getItem('userMatches');
    const checklistItems = localStorage.getItem('checklistItems');
    
    return !!(userResponse || matches || checklistItems);
  };

  // Get guest data from localStorage
  const getGuestData = (): GuestData => {
    const userResponse = localStorage.getItem('userResponse');
    const matches = localStorage.getItem('userMatches');
    const checklistItems = localStorage.getItem('checklistItems');
    const lastQuizDate = localStorage.getItem('lastQuizDate');

    return {
      userResponse: userResponse ? JSON.parse(userResponse) : undefined,
      matches: matches ? JSON.parse(matches) : undefined,
      checklistItems: checklistItems ? JSON.parse(checklistItems) : undefined,
      lastQuizDate: lastQuizDate || undefined,
    };
  };

  // Enhanced migration with the new service
  const migrateGuestData = async (): Promise<MigrationResult | null> => {
    if (!authState.user) return null;

    const guestData = getGuestData();
    
    try {
      // Use the enhanced migration service
      const result = await DataMigrationService.migrateGuestData(
        authState.user.id, 
        guestData, 
        authState.user.email
      );
      
      if (result.success) {
        // Clear localStorage after successful migration
        localStorage.removeItem('userResponse');
        localStorage.removeItem('userMatches');
        localStorage.removeItem('checklistItems');
        localStorage.removeItem('lastQuizDate');
        localStorage.removeItem('schematch_guest_data');

        setAuthState(prev => ({ ...prev, hasGuestData: false }));
        setMigrationResult(result);
        setShowMigrationSuccess(true);
      }
      
      return result;
    } catch (error) {
      console.error('Error migrating guest data:', error);
      return {
        success: false,
        migratedData: {},
        errors: [error instanceof Error ? error.message : 'Unknown migration error']
      };
    }
  };

  // Auto-migrate on successful authentication
  const autoMigrateGuestData = async (userId: string, userEmail: string): Promise<void> => {
    const hasGuest = checkGuestData();
    if (!hasGuest) return;

    try {
      const guestData = getGuestData();
      const existingData = await DataMigrationService.checkExistingData(userId);
      
      // Only migrate if user doesn't already have data (to avoid duplicates)
      if (!existingData.hasQuizHistory && !existingData.hasSavedSchemes) {
        const result = await DataMigrationService.migrateGuestData(
          userId, 
          guestData, 
          userEmail
        );
        
        if (result.success) {
          // Clear guest data
          localStorage.removeItem('userResponse');
          localStorage.removeItem('userMatches');
          localStorage.removeItem('checklistItems');
          localStorage.removeItem('lastQuizDate');
          localStorage.removeItem('schematch_guest_data');
          
          setMigrationResult(result);
          setShowMigrationSuccess(true);
        }
      }
    } catch (error) {
      console.error('Auto-migration error:', error);
    }
  };

  // Fetch user profile from database
  const fetchUserProfile = async (userId: string, shouldMigrateQuizData: boolean = true): Promise<User | null> => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        console.error('Error fetching profile:', error);
        return null;
      }

      // Only migrate quiz data if explicitly requested and not during logout
      if (shouldMigrateQuizData) {
        try {
          const quizMigrationResult = await DataMigrationService.migrateQuizDataToProfile(
            userId, 
            data.email
          );

          if (quizMigrationResult.profileUpdated) {
            console.log('🔄 Profile updated with quiz data, fetching updated profile...');
            // Fetch the updated profile
            const { data: updatedData, error: updateError } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', userId)
              .single();

            if (updateError) {
              console.error('Error fetching updated profile:', updateError);
            } else {
              data.profile_data = updatedData.profile_data;
              data.state = updatedData.state;
            }
          }
        } catch (migrationError) {
          console.warn('⚠️ Quiz data migration failed during profile fetch:', migrationError);
          // Continue without migration - don't fail the entire profile fetch
        }
      }

      return {
        id: data.id,
        email: data.email,
        name: data.name,
        phone: data.phone,
        state: data.state,
        role: data.role || 'user',
        created_at: data.created_at,
        last_active: data.last_active,
        preferences: data.preferences || {
          categories: [],
          complexity: 'all',
          notifications: {
            email: true,
            sms: false,
            deadlines: true,
            new_schemes: false,
          },
          language: 'en',
        },
        profile: data.profile_data || {},
      };
    } catch (error) {
      console.error('Error fetching user profile:', error);
      return null;
    }
  };

  // Create user profile in database
  const createUserProfile = async (supabaseUser: SupabaseUser): Promise<User | null> => {
    try {
      const newProfile = {
        id: supabaseUser.id,
        email: supabaseUser.email!,
        name: supabaseUser.user_metadata?.name || null,
        phone: supabaseUser.phone || null,
        state: null, // Will be populated when quiz data is migrated
        role: 'user',
        created_at: new Date().toISOString(),
        last_active: new Date().toISOString(),
        preferences: {
          categories: [],
          complexity: 'all',
          notifications: {
            email: true,
            sms: false,
            deadlines: true,
            new_schemes: false,
          },
          language: 'en',
        },
        profile_data: {},
      };

      const { data, error } = await supabase
        .from('profiles')
        .insert(newProfile)
        .select()
        .single();

      if (error) {
        console.error('Error creating profile:', error);
        return null;
      }

      return {
        id: data.id,
        email: data.email,
        name: data.name,
        phone: data.phone,
        state: data.state,
        role: data.role || 'user',
        created_at: data.created_at,
        last_active: data.last_active,
        preferences: data.preferences,
        profile: data.profile_data,
      };
    } catch (error) {
      console.error('Error creating user profile:', error);
      return null;
    }
  };

  // Authentication functions
  const login = async (email: string, password: string): Promise<void> => {
    try {
      console.log('🔐 Starting login process for:', email);
      setAuthState(prev => ({ ...prev, isLoading: true }));

      // Email/password login
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('❌ Supabase login error:', error);
        throw error;
      }

      console.log('✅ Supabase login successful, user data:', data.user?.id);

      // Wait for the auth state to be fully updated
      if (data.user) {
        console.log('👤 Fetching user profile for:', data.user.id);
        
        // Fetch user profile immediately - allow quiz data migration during login
        const userProfile = await fetchUserProfile(data.user.id, true);
        
        if (userProfile) {
          console.log('✅ User profile found:', userProfile);
          setAuthState({
            user: userProfile,
            isLoading: false,
            isAuthenticated: true,
            hasGuestData: checkGuestData(),
          });
        } else {
          console.log('🆕 Creating new user profile for:', data.user.id);
          // Create profile if it doesn't exist
          const newProfile = await createUserProfile(data.user);
          if (newProfile) {
            console.log('✅ New user profile created:', newProfile);
            setAuthState({
              user: newProfile,
              isLoading: false,
              isAuthenticated: true,
              hasGuestData: checkGuestData(),
            });
          }
        }
      } else {
        console.warn('⚠️ No user data returned from Supabase');
      }
    } catch (error) {
      console.error('❌ Login error:', error);
      setAuthState(prev => ({ ...prev, isLoading: false }));
      throw error;
    }
  };

  const register = async (email: string, password: string, name?: string): Promise<void> => {
    try {
      console.log('🔐 Starting registration process for:', email);
      setAuthState(prev => ({ ...prev, isLoading: true }));

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name: name || '',
          },
        },
      });

      if (error) {
        console.error('❌ Supabase registration error:', error);
        throw error;
      }

      if (data.user) {
        console.log('✅ Supabase registration successful, user data:', data.user.id);
        
        // Create user profile immediately
        const userProfile = await createUserProfile(data.user);
        if (userProfile) {
          console.log('✅ User profile created:', userProfile);
          setAuthState({
            user: userProfile,
            isLoading: false,
            isAuthenticated: true,
            hasGuestData: checkGuestData(),
          });
        } else {
          console.error('❌ Failed to create user profile');
          throw new Error('Failed to create user profile');
        }
      } else {
        console.warn('⚠️ No user data returned from Supabase registration');
        throw new Error('No user data returned from registration');
      }
    } catch (error) {
      console.error('❌ Registration error:', error);
      setAuthState(prev => ({ ...prev, isLoading: false }));
      throw error;
    }
  };

  const logout = async (): Promise<void> => {
    try {
      console.log('🔄 Starting logout process...');
      
      // Set logout flag to prevent auth state change listener from running
      setIsLoggingOut(true);
      
      // Clear local auth state first to prevent any further operations
      setAuthState({
        user: null,
        isLoading: false,
        isAuthenticated: false,
        hasGuestData: checkGuestData(),
      });
      
      console.log('✅ Local auth state cleared');
      
      // Sign out from Supabase
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error('❌ Supabase logout error:', error);
        // Don't throw error - we've already cleared local state
        console.warn('⚠️ Supabase logout failed, but local state cleared');
        return;
      }
      
      console.log('✅ Supabase logout successful');
      
      // Clear any stored user data
      localStorage.removeItem('supabase.auth.token');
      
      console.log('✅ Logout process completed successfully');
    } catch (error) {
      console.error('❌ Logout error:', error);
      // Ensure local state is cleared even if there's an error
      setAuthState({
        user: null,
        isLoading: false,
        isAuthenticated: false,
        hasGuestData: checkGuestData(),
      });
      // Don't throw error - we want logout to succeed even if there are issues
      console.warn('⚠️ Logout completed with warnings, but user is logged out');
    }
  };

  const updateProfile = async (profile: Partial<UserProfile>): Promise<void> => {
    if (!authState.user) return;

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          profile_data: { ...authState.user.profile, ...profile },
          last_active: new Date().toISOString(),
        })
        .eq('id', authState.user.id);

      if (error) throw error;

      // Update local state
      setAuthState(prev => ({
        ...prev,
        user: prev.user ? {
          ...prev.user,
          profile: { ...prev.user.profile, ...profile },
        } : null,
      }));
    } catch (error) {
      console.error('Error updating profile:', error);
      throw error;
    }
  };

  const updatePreferences = async (preferences: Partial<UserPreferences>): Promise<void> => {
    if (!authState.user) return;

    try {
      const updatedPreferences = { ...authState.user.preferences, ...preferences };

      const { error } = await supabase
        .from('profiles')
        .update({
          preferences: updatedPreferences,
          last_active: new Date().toISOString(),
        })
        .eq('id', authState.user.id);

      if (error) throw error;

      // Update local state
      setAuthState(prev => ({
        ...prev,
        user: prev.user ? {
          ...prev.user,
          preferences: updatedPreferences,
        } : null,
      }));
    } catch (error) {
      console.error('Error updating preferences:', error);
      throw error;
    }
  };

  // Refresh profile from quiz data
  const refreshProfileFromQuiz = async (): Promise<boolean> => {
    if (!authState.user) return false;

    try {
      console.log('🔄 Refreshing profile from quiz data...');
      
      const result = await DataMigrationService.migrateQuizDataToProfile(
        authState.user.id,
        authState.user.email
      );

      if (result.success && result.profileUpdated) {
        // Refresh the user profile - allow quiz data migration
        const updatedProfile = await fetchUserProfile(authState.user.id, true);
        if (updatedProfile) {
          setAuthState(prev => ({
            ...prev,
            user: updatedProfile,
          }));
          console.log('✅ Profile refreshed from quiz data');
          return true;
        }
      }

      return false;
    } catch (error) {
      console.error('Error refreshing profile from quiz data:', error);
      return false;
    }
  };

  // Listen for auth changes
  useEffect(() => {
    console.log('🔄 Setting up auth state change listener');
    
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        // Skip auth state changes during logout to prevent quiz data migration
        if (isLoggingOut) {
          console.log('🔄 Skipping auth state change during logout');
          return;
        }
        
        console.log('🔄 Auth state change event:', event, 'Session user:', session?.user?.id);
        
        try {
          if (session?.user) {
            console.log('✅ User session found, fetching profile for:', session.user.id);
            // User is logged in - allow quiz data migration
            let userProfile = await fetchUserProfile(session.user.id, true);
            const isNewUser = !userProfile;

            // Create profile if it doesn't exist
            if (!userProfile) {
              console.log('🆕 Creating user profile for new user:', session.user.id);
              userProfile = await createUserProfile(session.user);
            }

            console.log('✅ Setting authenticated state for user:', userProfile?.id);
            setAuthState({
              user: userProfile,
              isLoading: false,
              isAuthenticated: true,
              hasGuestData: checkGuestData(),
            });

            // Auto-migrate guest data for new users or those without existing data
            if (userProfile && (isNewUser || event === 'SIGNED_IN')) {
              console.log('🔄 Auto-migrating guest data for user:', userProfile.id);
              await autoMigrateGuestData(userProfile.id, userProfile.email);
            }
            
            // Reset logout flag when user logs in
            setIsLoggingOut(false);
          } else {
            console.log('❌ No user session, setting unauthenticated state');
            // User is logged out - don't migrate quiz data during logout
            setAuthState({
              user: null,
              isLoading: false,
              isAuthenticated: false,
              hasGuestData: checkGuestData(),
            });
            
            // Reset logout flag when user is logged out
            setIsLoggingOut(false);
          }
        } catch (error) {
          console.error('❌ Auth state change error:', error);
          setAuthState({
            user: null,
            isLoading: false,
            isAuthenticated: false,
            hasGuestData: checkGuestData(),
          });
        }
      }
    );

    // Initial check for guest data
    setAuthState(prev => ({
      ...prev,
      hasGuestData: checkGuestData(),
      isLoading: false,
    }));

    return () => {
      console.log('🔄 Cleaning up auth state change listener');
      subscription.unsubscribe();
      // Reset logout flag on cleanup
      setIsLoggingOut(false);
    };
  }, [isLoggingOut]);

  const contextValue: AuthContextType = {
    ...authState,
    login,
    logout,
    register,
    updateProfile,
    updatePreferences,
    migrateGuestData,
    checkGuestData,
    migrationResult,
    showMigrationSuccess,
    setShowMigrationSuccess,
    refreshProfileFromQuiz,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};
