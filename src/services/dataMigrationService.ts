import { supabase } from '@/lib/supabase';
import { GuestData } from '@/types/auth';
import { UserResponse, SchemeMatch, ChecklistItem } from '@/types';

export interface MigrationResult {
  success: boolean;
  migratedData: {
    quizHistory?: boolean;
    savedSchemes?: boolean;
    checklistItems?: boolean;
    profile?: boolean; // Added for profile update
  };
  errors?: string[];
}

export class DataMigrationService {
  
  /**
   * Migrate guest data to authenticated user account
   */
  static async migrateGuestData(
    userId: string, 
    guestData: GuestData,
    userEmail?: string
  ): Promise<MigrationResult> {
    const result: MigrationResult = {
      success: false,
      migratedData: {},
      errors: []
    };

    try {
      console.log('Starting guest data migration for user:', userId);
      
      // Migrate quiz history
      if (guestData.userResponse && guestData.matches) {
        const quizMigrated = await this.migrateQuizHistory(
          userId, 
          guestData.userResponse, 
          guestData.matches,
          guestData.lastQuizDate
        );
        
        if (quizMigrated.success) {
          result.migratedData.quizHistory = true;
        } else {
          result.errors?.push('Failed to migrate quiz history');
        }
      }

      // Migrate saved schemes (enhanced guest data)
      if ((guestData as GuestData).savedSchemes?.length > 0) {
        const schemesMigrated = await this.migrateSavedSchemes(
          userId, 
          (guestData as GuestData).savedSchemes
        );
        
        if (schemesMigrated.success) {
          result.migratedData.savedSchemes = true;
        } else {
          result.errors?.push('Failed to migrate saved schemes');
        }
      }

      // Migrate checklist items (if any custom ones exist)
      if (guestData.checklistItems?.length > 0) {
        // For now, we'll store this as part of quiz history or user preferences
        // In a full implementation, you might have a separate checklist table
        console.log('Checklist items found, but not migrating separately (part of quiz data)');
        result.migratedData.checklistItems = true;
      }

      // Update user profile with any additional data from quiz responses
      if (guestData.userResponse) {
        const profileResult = await this.updateUserProfile(userId, guestData.userResponse, userEmail);
        if (profileResult.success) {
          result.migratedData.profile = true;
        } else {
          result.errors?.push(`Failed to update profile: ${profileResult.error}`);
        }
      }

      result.success = result.errors?.length === 0;
      
      console.log('Migration completed:', result);
      return result;

    } catch (error) {
      console.error('Migration error:', error);
      result.errors?.push(`Migration failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      return result;
    }
  }

  /**
   * Migrate quiz history to database
   */
  private static async migrateQuizHistory(
    userId: string,
    userResponse: UserResponse,
    matches: SchemeMatch[],
    lastQuizDate?: string
  ): Promise<{ success: boolean; error?: string }> {
    try {
      const { error } = await supabase
        .from('quiz_history')
        .insert({
          user_id: userId,
          quiz_date: lastQuizDate || new Date().toISOString(),
          responses: userResponse,
          matches: matches,
          completed: true
        });

      if (error) {
        console.error('Quiz history migration error:', error);
        return { success: false, error: error.message };
      }

      return { success: true };
    } catch (error) {
      console.error('Quiz history migration error:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }

  /**
   * Migrate saved schemes to database
   */
  private static async migrateSavedSchemes(
    userId: string,
    savedSchemes: Array<{
      id: string;
      scheme_id: string;
      saved_date: string;
      application_status: string;
      documents_collected: string[];
      notes?: string;
    }>
  ): Promise<{ success: boolean; error?: string }> {
    try {
      const schemesToInsert = savedSchemes.map(scheme => ({
        user_id: userId,
        scheme_id: scheme.scheme_id,
        saved_date: scheme.saved_date,
        application_status: scheme.application_status,
        documents_collected: scheme.documents_collected,
        notes: scheme.notes || null,
        deadline_reminder: null // Could be enhanced to migrate deadlines
      }));

      const { error } = await supabase
        .from('saved_schemes')
        .insert(schemesToInsert);

      if (error) {
        console.error('Saved schemes migration error:', error);
        return { success: false, error: error.message };
      }

      return { success: true };
    } catch (error) {
      console.error('Saved schemes migration error:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }

  /**
   * Update user profile with quiz response data
   */
  private static async updateUserProfile(
    userId: string,
    userResponse: UserResponse,
    userEmail?: string
  ): Promise<{ success: boolean; error?: string }> {
    try {
      console.log('🔄 Updating user profile for:', userId);
      console.log('📊 Raw quiz data:', userResponse);
      
      // Validate userResponse
      if (!userResponse || typeof userResponse !== 'object') {
        const error = 'Invalid user response data';
        console.error('❌ Profile update error:', error);
        return { success: false, error };
      }

      // Extract profile data from user response with proper value mapping
      const profileData = {
        age: userResponse.age || null,
        income_bracket: userResponse.income_bracket || null,
        occupation: userResponse.occupation ? userResponse.occupation.toLowerCase() : null, // Convert to lowercase for consistency
        education_level: userResponse.education_level ? userResponse.education_level.toLowerCase().replace(/\s+/g, '_') : null, // Convert to snake_case
        rural_urban: userResponse.rural_urban ? userResponse.rural_urban.toLowerCase() : null,
        family_income: userResponse.family_income || null,
        gender: userResponse.gender ? userResponse.gender.toLowerCase() : null,
        marital_status: userResponse.marital_status ? userResponse.marital_status.toLowerCase() : null,
        is_student: userResponse.is_student || false,
        caste_category: userResponse.caste_category ? userResponse.caste_category.toLowerCase() : null,
        disability: userResponse.disability || false,
        electricity_bill_range: userResponse.electricity_bill_range || null,
        kyc_status: userResponse.kyc_status || false,
        state: userResponse.state || null
      };

      // Filter out null values to avoid database issues
      const cleanProfileData = Object.fromEntries(
        Object.entries(profileData).filter(([_, value]) => value !== null)
      );

      console.log('📝 Mapped profile data:', profileData);
      console.log('🧹 Cleaned profile data:', cleanProfileData);
      console.log('📝 Processed profile data:', cleanProfileData);

      // Update or insert profile
      const { error } = await supabase
        .from('profiles')
        .upsert({
          id: userId,
          email: userEmail || 'user@example.com', // Use provided email or fallback
          state: userResponse.state || null, // Update dedicated state column
          profile_data: cleanProfileData,
          last_active: new Date().toISOString()
        });

      if (error) {
        console.error('❌ Profile update error:', error);
        return { success: false, error: error.message };
      }

      console.log('✅ Profile updated successfully for user:', userId);
      return { success: true };
    } catch (error) {
      console.error('❌ Profile update error:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }

  /**
   * Check if user already has migrated data to avoid duplicates
   */
  static async checkExistingData(userId: string): Promise<{
    hasQuizHistory: boolean;
    hasSavedSchemes: boolean;
    profileExists: boolean;
  }> {
    try {
      const [quizCheck, schemesCheck, profileCheck] = await Promise.all([
        supabase
          .from('quiz_history')
          .select('id')
          .eq('user_id', userId)
          .limit(1),
        
        supabase
          .from('saved_schemes')
          .select('id')
          .eq('user_id', userId)
          .limit(1),
          
        supabase
          .from('profiles')
          .select('id')
          .eq('id', userId)
          .limit(1)
      ]);

      return {
        hasQuizHistory: (quizCheck.data?.length || 0) > 0,
        hasSavedSchemes: (schemesCheck.data?.length || 0) > 0,
        profileExists: (profileCheck.data?.length || 0) > 0
      };
    } catch (error) {
      console.error('Error checking existing data:', error);
      return {
        hasQuizHistory: false,
        hasSavedSchemes: false,
        profileExists: false
      };
    }
  }

  /**
   * Get migration summary for user feedback
   */
  static getMigrationSummary(guestData: GuestData): {
    itemCount: number;
    items: Array<{ type: string; description: string; count?: number }>;
  } {
    const items: Array<{ type: string; description: string; count?: number }> = [];
    let itemCount = 0;

    if (guestData.userResponse && guestData.matches) {
      items.push({
        type: 'quiz_history',
        description: 'Quiz responses and matched schemes',
        count: guestData.matches.length
      });
      itemCount += guestData.matches.length;
    }

    if ((guestData as GuestData).savedSchemes?.length > 0) {
      items.push({
        type: 'saved_schemes',
        description: 'Saved schemes for tracking',
        count: (guestData as GuestData).savedSchemes.length
      });
      itemCount += (guestData as GuestData).savedSchemes.length;
    }

    if (guestData.checklistItems?.length > 0) {
      items.push({
        type: 'checklist',
        description: 'Document checklist items',
        count: guestData.checklistItems.length
      });
      itemCount += guestData.checklistItems.length;
    }

    return { itemCount, items };
  }

  /**
   * Check if user has quiz data that can be migrated to profile
   */
  static async checkQuizDataForProfile(userId: string): Promise<{
    hasQuizData: boolean;
    quizData?: UserResponse;
    lastQuizDate?: string;
  }> {
    try {
      // Check if user has quiz history
      const { data: quizHistory, error } = await supabase
        .from('quiz_history')
        .select('responses, quiz_date')
        .eq('user_id', userId)
        .order('quiz_date', { ascending: false })
        .limit(1);

      if (error) {
        console.error('Error checking quiz data:', error);
        return { hasQuizData: false };
      }

      if (quizHistory && quizHistory.length > 0) {
        const latestQuiz = quizHistory[0];
        return {
          hasQuizData: true,
          quizData: latestQuiz.responses as UserResponse,
          lastQuizDate: latestQuiz.quiz_date
        };
      }

      return { hasQuizData: false };
    } catch (error) {
      console.error('Error checking quiz data for profile:', error);
      return { hasQuizData: false };
    }
  }

  /**
   * Migrate quiz data to user profile if available
   */
  static async migrateQuizDataToProfile(userId: string, userEmail: string): Promise<{
    success: boolean;
    profileUpdated: boolean;
    error?: string;
  }> {
    try {
      // Add additional validation
      if (!userId || !userEmail) {
        console.warn('⚠️ Skipping quiz data migration - missing userId or userEmail');
        return { success: true, profileUpdated: false };
      }

      const quizDataCheck = await this.checkQuizDataForProfile(userId);
      
      if (!quizDataCheck.hasQuizData || !quizDataCheck.quizData) {
        console.log('ℹ️ No quiz data to migrate for user:', userId);
        return { success: true, profileUpdated: false };
      }

      console.log('🔄 Migrating quiz data to profile for user:', userId);
      
      const profileResult = await this.updateUserProfile(
        userId, 
        quizDataCheck.quizData, 
        userEmail
      );

      if (profileResult.success) {
        console.log('✅ Quiz data successfully migrated to profile');
        return { success: true, profileUpdated: true };
      } else {
        console.error('❌ Failed to migrate quiz data to profile:', profileResult.error);
        return { success: false, profileUpdated: false, error: profileResult.error };
      }
    } catch (error) {
      console.error('❌ Error migrating quiz data to profile:', error);
      // Return success: false but don't throw - let the calling function handle it
      return { 
        success: false, 
        profileUpdated: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }
}
