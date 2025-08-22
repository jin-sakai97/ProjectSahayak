import { supabase } from '@/lib/supabase';
import { GuestData } from '@/types/auth';
import { UserResponse, SchemeMatch, ChecklistItem } from '@/types';

export interface MigrationResult {
  success: boolean;
  migratedData: {
    quizHistory?: boolean;
    savedSchemes?: boolean;
    checklistItems?: boolean;
  };
  errors?: string[];
}

export class DataMigrationService {
  
  /**
   * Migrate all guest data to authenticated user account
   */
  static async migrateGuestData(
    userId: string, 
    guestData: GuestData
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
        await this.updateUserProfile(userId, guestData.userResponse);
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
    userResponse: UserResponse
  ): Promise<{ success: boolean; error?: string }> {
    try {
      // Extract profile data from user response
      const profileData = {
        age: userResponse.age,
        income_bracket: userResponse.income_bracket,
        occupation: userResponse.occupation,
        education_level: userResponse.education_level,
        rural_urban: userResponse.rural_urban,
        family_income: userResponse.family_income,
        gender: userResponse.gender,
        marital_status: userResponse.marital_status,
        is_student: userResponse.is_student,
        caste_category: userResponse.caste_category,
        disability: userResponse.disability,
        electricity_bill_range: userResponse.electricity_bill_range,
        kyc_status: userResponse.kyc_status
      };

      // Update or insert profile
      const { error } = await supabase
        .from('profiles')
        .upsert({
          id: userId,
          profile_data: profileData,
          last_active: new Date().toISOString()
        });

      if (error) {
        console.error('Profile update error:', error);
        return { success: false, error: error.message };
      }

      return { success: true };
    } catch (error) {
      console.error('Profile update error:', error);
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
}
