# 🔐 Login Dashboard Issue - Troubleshooting Guide

## **Problem Description**
After entering login details, the dashboard is not opening properly.

## **Root Cause Analysis**
The issue is likely caused by **missing Supabase environment variables** or **authentication configuration problems**.

## **Step-by-Step Solution**

### **1. Create Environment Variables File**

Create a `.env.local` file in your `schematch` directory with the following content:

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your-actual-supabase-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-actual-supabase-anon-key

# Example (replace with your actual values):
# NEXT_PUBLIC_SUPABASE_URL=https://abcdefghijklmnop.supabase.co
# NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### **2. Get Your Supabase Credentials**

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Go to **Settings** → **API**
4. Copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **Anon Public Key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### **3. Restart Development Server**

After creating `.env.local`:

```bash
# Stop the current server (Ctrl+C)
# Then restart:
npm run dev
```

### **4. Check Browser Console**

Open browser console (F12) and look for:

- ✅ **Green checkmarks** = Working
- ❌ **Red X marks** = Errors
- 🔧 **Configuration info** = Environment variables loaded

### **5. Test Authentication Flow**

1. Go to `/login`
2. Enter credentials
3. Watch console for authentication logs
4. Should see: `✅ Supabase login successful`

## **Common Issues & Solutions**

### **Issue: "Supabase environment variables are not properly configured!"**
**Solution**: Create `.env.local` file with correct Supabase credentials

### **Issue: "Invalid login credentials"**
**Solution**: 
1. Check if user exists in Supabase Dashboard → Authentication → Users
2. Verify email/password are correct
3. Check if email confirmation is required

### **Issue: "Network error" or "Connection failed"**
**Solution**:
1. Verify Supabase project is active
2. Check internet connection
3. Verify URL format: `https://project-id.supabase.co`

### **Issue: Dashboard loads but shows "Not authenticated"**
**Solution**: Check RLS policies in Supabase Dashboard → Authentication → Policies

## **Debugging Steps**

### **1. Check Environment Variables**
```bash
# In browser console, you should see:
🔧 Supabase Configuration:
   URL: https://your-project.supabase.co
   Anon Key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   Environment: development
```

### **2. Check Authentication Flow**
```bash
# Should see in console:
🔐 Starting login process for: user@example.com
✅ Supabase login successful, user data: user-id
👤 Fetching user profile for: user-id
✅ User profile found: {profile-data}
✅ Setting authenticated state for user: user-id
```

### **3. Check Database Connection**
```bash
# Test in browser console:
import { checkSupabaseConnection } from '@/lib/supabase';
await checkSupabaseConnection();
# Should return: { success: true }
```

## **Supabase Dashboard Setup**

### **1. Enable Email/Password Authentication**
- Go to **Authentication** → **Providers**
- Under **Email**: Enable "Enable email confirmations" (OFF for development)
- Disable "Enable magic links"

### **2. Check RLS Policies**
- Go to **Authentication** → **Policies**
- Ensure `profiles` table has proper policies
- Run the `database-setup.sql` file in SQL Editor

### **3. Verify User Creation**
- Go to **Authentication** → **Users**
- Check if users are being created
- Verify user profiles in **Table Editor** → `profiles`

## **Quick Test**

1. **Create test user**:
   - Go to `/signup`
   - Create account with simple email/password
   - Should redirect to dashboard

2. **Test login**:
   - Go to `/login`
   - Use test credentials
   - Should redirect to dashboard

3. **Check console logs**:
   - Should see green checkmarks
   - No red error messages

## **Still Having Issues?**

If the problem persists:

1. **Check Supabase project status** - ensure it's not paused
2. **Verify database schema** - run `database-setup.sql`
3. **Check browser storage** - clear localStorage and try again
4. **Test in incognito mode** - to rule out browser extensions
5. **Check network tab** - look for failed API calls

## **Need More Help?**

1. Check the browser console for specific error messages
2. Verify all environment variables are set correctly
3. Ensure Supabase project is properly configured
4. Test with a fresh browser session

---

**Remember**: The most common cause is missing or incorrect Supabase environment variables in `.env.local`!
