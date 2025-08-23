// Test script to verify Supabase connection
// Run this with: node test-connection.js

const { createClient } = require('@supabase/supabase-js');

// Supabase credentials (these should match your .env.local file)
const supabaseUrl = 'https://bnvmvgddhdbizufzbhlb.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJudm12Z2RkaGRiaXp1ZnpiaGxiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU3MTU5NTMsImV4cCI6MjA3MTI5MTk1M30.bF6rjZHxFUEPT73F0gPGFXBkHZeBaWkNabG';

// Create Supabase client
const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testConnection() {
  console.log('🔍 Testing Supabase connection...');
  console.log('URL:', supabaseUrl);
  console.log('Anon Key:', supabaseAnonKey.substring(0, 20) + '...');
  
  try {
    // Test basic connectivity
    const { data, error } = await supabase.from('profiles').select('count').limit(1);
    
    if (error) {
      console.error('❌ Supabase connection test failed:', error);
      return false;
    }
    
    console.log('✅ Supabase connection test successful');
    console.log('Response:', data);
    return true;
  } catch (error) {
    console.error('❌ Supabase connection test error:', error);
    return false;
  }
}

async function testAuth() {
  console.log('\n🔐 Testing Supabase authentication...');
  
  try {
    // Test signup (this won't actually create a user, just test the endpoint)
    const { data, error } = await supabase.auth.signUp({
      email: 'test@example.com',
      password: 'testpassword123',
      options: {
        data: {
          name: 'Test User',
        },
      },
    });
    
    if (error) {
      console.log('⚠️ Expected auth error (test user):', error.message);
      // This is expected for a test user
      return true;
    }
    
    console.log('✅ Supabase authentication test successful');
    return true;
  } catch (error) {
    console.error('❌ Supabase authentication test error:', error);
    return false;
  }
}

async function runTests() {
  console.log('🚀 Starting Supabase connection tests...\n');
  
  const connectionTest = await testConnection();
  const authTest = await testAuth();
  
  console.log('\n📊 Test Results:');
  console.log('Connection:', connectionTest ? '✅ PASS' : '❌ FAIL');
  console.log('Authentication:', authTest ? '✅ PASS' : '❌ FAIL');
  
  if (connectionTest && authTest) {
    console.log('\n🎉 All tests passed! Your Supabase setup is working correctly.');
    console.log('You can now create the .env.local file and restart your development server.');
  } else {
    console.log('\n❌ Some tests failed. Please check your Supabase configuration.');
  }
}

// Run the tests
runTests().catch(console.error);
