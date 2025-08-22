# 🔐 Supabase Authentication Update Guide

## **What We Changed**

We've updated the authentication system from **Magic Links** to **Email/Password** authentication to fix the login loop issue.

## **Required Supabase Dashboard Updates**

### **1. Enable Email/Password Authentication**

1. Go to your [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Navigate to **Authentication** → **Providers**
4. Under **Email**, make sure these settings are enabled:
   - ✅ **Enable email confirmations** (OFF - for development)
   - ✅ **Enable secure email change**
   - ✅ **Enable double confirm changes**

### **2. Disable Magic Link Authentication**

1. In **Authentication** → **Providers**
2. Under **Email**, disable:
   - ❌ **Enable magic links** (Turn this OFF)

### **3. Update Email Templates (Optional)**

1. Go to **Authentication** → **Email Templates**
2. Update the **Confirm signup** template if needed
3. You can customize the welcome message

### **4. Database Schema Update**

Run the updated `database-setup.sql` in your Supabase SQL Editor:

```sql
-- The updated handle_new_user function will now work with email/password registration
-- No other changes needed in the SQL file
```

### **5. Environment Variables Check**

Make sure your `.env.local` has the correct values:

```bash
NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

## **Testing the New Authentication**

### **1. Test Signup**
- Go to `/signup`
- Create a new account with email/password
- Should redirect to dashboard on success

### **2. Test Login**
- Go to `/login`
- Sign in with your credentials
- Should work without any loops

### **3. Test Logout**
- Click logout
- Should redirect to home page

## **Common Issues & Solutions**

### **Issue: "Email not confirmed" error**
**Solution**: In Supabase Dashboard → Authentication → Providers → Email → Turn OFF "Enable email confirmations"

### **Issue: "Invalid login credentials"**
**Solution**: Check if the user exists in Supabase Dashboard → Authentication → Users

### **Issue: RLS Policy errors**
**Solution**: Make sure you've run the `database-setup.sql` file in your Supabase SQL Editor

## **Security Considerations**

- **Email confirmations**: Keep OFF for development, enable for production
- **Password requirements**: Currently set to minimum 6 characters
- **Rate limiting**: Supabase handles this automatically
- **Session management**: Supabase manages refresh tokens automatically

## **Next Steps**

1. ✅ Update Supabase Dashboard settings
2. ✅ Run the database setup SQL
3. ✅ Test signup/login flow
4. ✅ Verify user data is created in profiles table

## **Need Help?**

If you encounter any issues:
1. Check the browser console for errors
2. Verify Supabase Dashboard settings
3. Check the Authentication → Users section for user creation
4. Ensure all environment variables are correct
