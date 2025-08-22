# 🚀 Supabase Setup Guide for SchemeMatch

## 📋 **Prerequisites**
- GitHub account (recommended)
- Basic understanding of databases (not required, we'll guide you!)

## 🎯 **Step 1: Create Supabase Account**

1. **Visit [supabase.com](https://supabase.com)**
2. **Click "Start your project"**
3. **Sign up with GitHub** (recommended) or email
4. **Create a new organization** (e.g., "SchemeMatch" or "My Company")

## 🏗️ **Step 2: Create New Project**

1. **Click "New Project"**
2. **Choose your organization**
3. **Fill in project details:**
   - **Name**: `schematch` or `project-sahayak`
   - **Database Password**: Create a strong password (save this!)
   - **Region**: Choose closest to your users
     - **For India**: `Asia Pacific (Mumbai)` or `Asia Pacific (Singapore)`
     - **For US**: `US East (N. Virginia)`
     - **For Europe**: `West Europe (Amsterdam)`
4. **Click "Create new project"**
5. **Wait 2-3 minutes** for setup to complete

## 🔑 **Step 3: Get Your Credentials**

1. **Go to Settings → API** (in your project dashboard)
2. **Copy these values:**
   - **Project URL** (looks like: `https://abcdefghijklmnop.supabase.co`)
   - **Anon public key** (starts with `eyJ...`)

## ⚙️ **Step 4: Configure Environment Variables**

1. **In your project root**, edit `.env.local`:
   ```bash
   # Replace the placeholder values with your actual credentials
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```

2. **Save the file** and restart your development server

## 🗄️ **Step 5: Set Up Database Tables**

1. **In Supabase Dashboard**, go to **SQL Editor**
2. **Click "New Query"**
3. **Copy and paste** the contents of `database-setup.sql`
4. **Click "Run"** to execute the script
5. **Verify tables are created** in **Table Editor**

## 🔐 **Step 6: Configure Authentication**

1. **Go to Authentication → Settings**
2. **Configure Site URL**: `http://localhost:3000` (for development)
3. **Configure Redirect URLs**: 
   - `http://localhost:3000/auth/callback`
   - `http://localhost:3000`
4. **Save changes**

## 📧 **Step 7: Test Email Configuration**

1. **Go to Authentication → Settings → Email Templates**
2. **Customize the "Magic Link" template** if desired
3. **Test with your email** by trying to sign up

## 🧪 **Step 8: Test Your Setup**

1. **Start your development server**: `npm run dev`
2. **Go to your app** and try to sign up
3. **Check your email** for the magic link
4. **Click the link** to complete authentication
5. **Verify** you're logged in and can see your profile

## 🔍 **Troubleshooting Common Issues**

### **"Invalid API key" Error**
- Check your `.env.local` file has correct values
- Restart your development server
- Verify the anon key starts with `eyJ...`

### **"Email not sent" Error**
- Check Supabase email settings
- Verify your email address
- Check spam folder

### **"Database connection failed" Error**
- Verify your project URL is correct
- Check if your project is still active
- Ensure database password is correct

### **"Table doesn't exist" Error**
- Run the SQL script again
- Check Table Editor to verify tables exist
- Ensure you're in the correct project

## 📊 **What Gets Created**

### **Tables:**
- **`profiles`** - User profiles and preferences
- **`quiz_history`** - Quiz responses and matches
- **`saved_schemes`** - User's saved government schemes

### **Security Features:**
- **Row Level Security (RLS)** - Users can only see their own data
- **Automatic profile creation** - New users get profiles automatically
- **Secure authentication** - Magic link login system

### **Indexes:**
- **Performance optimization** for fast queries
- **User data lookup** by email and ID
- **Quiz history** by date and user

## 🎉 **You're Ready!**

Once you complete these steps:
- ✅ **Authentication system** will work
- ✅ **User data** will be saved to database
- ✅ **Guest data migration** will function
- ✅ **Progress tracking** will be enabled
- ✅ **Personalization** will be available

## 🆘 **Need Help?**

- **Supabase Docs**: [supabase.com/docs](https://supabase.com/docs)
- **Discord Community**: [discord.gg/supabase](https://discord.gg/supabase)
- **GitHub Issues**: Check our repository for known issues

---

**Next Steps**: After setup, we'll build the user dashboard and personalization features! 🚀
