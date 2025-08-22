import { createClient } from '@supabase/supabase-js';

// Environment variables (you'll need to add these to .env.local)
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'your-supabase-url';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'your-supabase-anon-key';

// Debug logging for environment variables
console.log('🔧 Supabase Configuration:');
console.log('   URL:', supabaseUrl);
console.log('   Anon Key:', supabaseAnonKey ? `${supabaseAnonKey.substring(0, 20)}...` : 'NOT SET');
console.log('   Environment:', process.env.NODE_ENV);

// Check if environment variables are properly set
if (supabaseUrl === 'your-supabase-url' || supabaseAnonKey === 'your-supabase-anon-key') {
  console.error('❌ Supabase environment variables are not properly configured!');
  console.error('   Please create a .env.local file with:');
  console.error('   NEXT_PUBLIC_SUPABASE_URL=your-actual-supabase-url');
  console.error('   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-actual-supabase-anon-key');
}

// Client-side Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  db: {
    schema: 'public'
  },
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  },
  global: {
    headers: {
      'x-application-name': 'schematch',
      'x-client-info': 'schematch-web'
    }
  },
  realtime: {
    params: {
      eventsPerSecond: 10
    }
  }
});

// For server-side operations with connection pooling
export const createSupabaseClient = () => {
  return createClient(supabaseUrl, supabaseAnonKey, {
    db: {
      schema: 'public'
    },
    auth: {
      persistSession: false,
      autoRefreshToken: false
    },
    global: {
      headers: {
        'x-application-name': 'schematch-server',
        'x-client-info': 'schematch-server'
      }
    }
  });
};

// Enhanced database types with better structure
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          name: string | null;
          phone: string | null;
          state: string | null;
          created_at: string;
          last_active: string;
          preferences: any;
          profile_data: any;
        };
        Insert: {
          id: string;
          email: string;
          name?: string | null;
          phone?: string | null;
          state?: string | null;
          created_at?: string;
          last_active?: string;
          preferences?: any;
          profile_data?: any;
        };
        Update: {
          id?: string;
          email?: string;
          name?: string | null;
          phone?: string | null;
          state?: string | null;
          created_at?: string;
          last_active?: string;
          preferences?: any;
          profile_data?: any;
        };
      };
      quiz_history: {
        Row: {
          id: string;
          user_id: string;
          quiz_date: string;
          responses: any;
          matches: any;
          completed: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          quiz_date: string;
          responses: any;
          matches: any;
          completed: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          quiz_date?: string;
          responses?: any;
          matches?: any;
          completed?: boolean;
          created_at?: string;
        };
      };
      saved_schemes: {
        Row: {
          id: string;
          user_id: string;
          scheme_id: string;
          saved_date: string;
          application_status: string;
          documents_collected: string[];
          notes: string | null;
          deadline_reminder: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          scheme_id: string;
          saved_date: string;
          application_status?: string;
          documents_collected?: string[];
          notes?: string | null;
          deadline_reminder?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          scheme_id?: string;
          saved_date?: string;
          application_status?: string;
          documents_collected?: string[];
          notes?: string | null;
          deadline_reminder?: string | null;
          created_at?: string;
        };
      };
    };
  };
}

// Connection test function
export const checkSupabaseConnection = async (): Promise<{ success: boolean; error?: string }> => {
  try {
    console.log('🔍 Testing Supabase connection...');
    
    // Test basic connectivity
    const { data, error } = await supabase.from('profiles').select('count').limit(1);
    
    if (error) {
      console.error('❌ Supabase connection test failed:', error);
      return { success: false, error: error.message };
    }
    
    console.log('✅ Supabase connection test successful');
    return { success: true };
  } catch (error) {
    console.error('❌ Supabase connection test error:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
};
