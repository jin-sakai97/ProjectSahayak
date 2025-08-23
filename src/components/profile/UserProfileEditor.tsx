'use client';

import { useState, useEffect } from 'react';
import { 
  User, 
  Settings, 
  Bell, 
  Globe, 
  Target, 
  Save, 
  Edit3, 
  X,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { UserProfile, UserPreferences } from '@/types/auth';

interface UserProfileEditorProps {
  isOpen: boolean;
  onClose: () => void;
  onSave?: (profile: UserProfile, preferences: UserPreferences) => void;
}

export default function UserProfileEditor({
  isOpen,
  onClose,
  onSave
}: UserProfileEditorProps) {
  const { user, updateProfile, updatePreferences } = useAuth();
  const [activeTab, setActiveTab] = useState<'profile' | 'preferences' | 'notifications'>('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Profile form state
  const [profile, setProfile] = useState<UserProfile>({
    age: undefined,
    income_bracket: undefined,
    occupation: undefined,
    education_level: undefined,
    rural_urban: undefined,
    family_income: undefined,
    gender: undefined,
    marital_status: undefined,
    is_student: undefined,
    caste_category: undefined,
    disability: undefined,
    electricity_bill_range: undefined,
    kyc_status: undefined,
    state: undefined
  });

  // Preferences form state
  const [preferences, setPreferences] = useState<UserPreferences>({
    categories: [],
    complexity: 'all',
    notifications: {
      email: true,
      sms: false,
      deadlines: true,
      new_schemes: false,
    },
    language: 'en'
  });

  // Load user data
  useEffect(() => {
    if (user) {
      setProfile(user.profile || {});
      setPreferences(user.preferences || {
        categories: [],
        complexity: 'all',
        notifications: {
          email: true,
          sms: false,
          deadlines: true,
          new_schemes: false,
        },
        language: 'en'
      });
    }
  }, [user]);

  // Handle profile changes
  const handleProfileChange = (field: keyof UserProfile, value: string | number | boolean | undefined) => {
    setProfile(prev => ({ ...prev, [field]: value }));
  };

  // Handle preferences changes
  const handlePreferenceChange = (field: keyof UserPreferences, value: string | boolean | { email?: boolean; sms?: boolean; deadlines?: boolean; new_schemes?: boolean }) => {
    if (field === 'notifications') {
      setPreferences(prev => ({ ...prev, notifications: { ...prev.notifications, ...value } }));
    } else {
      setPreferences(prev => ({ ...prev, [field]: value }));
    }
  };

  // Handle category toggle
  const handleCategoryToggle = (category: string) => {
    setPreferences(prev => ({
      ...prev,
      categories: prev.categories.includes(category)
        ? prev.categories.filter(c => c !== category)
        : [...prev.categories, category]
    }));
  };

  // Save changes
  const handleSave = async () => {
    if (!user) return;

    setIsSaving(true);
    setSaveMessage(null);

    try {
      // Update profile
      await updateProfile(profile);
      
      // Update preferences
      await updatePreferences(preferences);

      setSaveMessage({ type: 'success', message: 'Profile updated successfully!' });
      setIsEditing(false);
      
      // Call parent save handler if provided
      onSave?.(profile, preferences);

      // Clear success message after 3 seconds
      setTimeout(() => setSaveMessage(null), 3000);
    } catch (error) {
      setSaveMessage({ 
        type: 'error', 
        message: error instanceof Error ? error.message : 'Failed to update profile' 
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Calculate profile completion percentage
  const getProfileCompletion = () => {
    const profileFields = Object.keys(profile).length;
    const filledFields = Object.values(profile).filter(value => value !== undefined && value !== '').length;
    return Math.round((filledFields / profileFields) * 100);
  };

  if (!isOpen) return null;

  const tabs = [
    { id: 'profile', label: 'Personal Info', icon: User },
    { id: 'preferences', label: 'Preferences', icon: Settings },
    { id: 'notifications', label: 'Notifications', icon: Bell }
  ];

  const categories = [
    'Education', 'Healthcare', 'Housing', 'Agriculture', 'Employment',
    'Women Empowerment', 'Disability Support', 'Senior Citizens', 'Youth'
  ];

  const complexityLevels = [
    { value: 'low', label: 'Low (Simple forms, few documents)' },
    { value: 'medium', label: 'Medium (Standard process)' },
    { value: 'high', label: 'High (Complex requirements)' },
    { value: 'all', label: 'All levels' }
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        {/* Background overlay */}
        <div 
          className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
          onClick={onClose}
        />

        {/* Modal */}
        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full">
          {/* Header */}
          <div className="bg-white px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <User className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Edit Profile & Preferences</h3>
                  <p className="text-sm text-gray-600">Customize your SchemeMatch experience</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                {/* Profile completion indicator */}
                <div className="flex items-center space-x-2">
                  <div className="w-16 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${getProfileCompletion()}%` }}
                    ></div>
                  </div>
                  <span className="text-xs text-gray-600">{getProfileCompletion()}% complete</span>
                </div>
                
                <button
                  onClick={onClose}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as 'profile' | 'preferences' | 'notifications')}
                    className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                      activeTab === tab.id
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Content */}
          <div className="px-6 py-6 max-h-96 overflow-y-auto">
            {/* Success/Error Messages */}
            {saveMessage && (
              <div className={`mb-4 p-3 rounded-lg flex items-center space-x-2 ${
                saveMessage.type === 'success' 
                  ? 'bg-green-50 border border-green-200 text-green-800'
                  : 'bg-red-50 border border-red-200 text-red-800'
              }`}>
                {saveMessage.type === 'success' ? (
                  <CheckCircle className="w-4 h-4" />
                ) : (
                  <AlertCircle className="w-4 h-4" />
                )}
                <span className="text-sm">{saveMessage.message}</span>
              </div>
            )}

            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Basic Information */}
                  <div className="space-y-4">
                    <h4 className="text-sm font-medium text-gray-900">Basic Information</h4>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Age</label>
                      <input
                        type="number"
                        value={profile.age || ''}
                        onChange={(e) => handleProfileChange('age', e.target.value ? parseInt(e.target.value) : undefined)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter your age"
                        disabled={!isEditing}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                      <select
                        value={profile.gender || ''}
                        onChange={(e) => handleProfileChange('gender', e.target.value || undefined)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        disabled={!isEditing}
                      >
                        <option value="">Select gender</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Marital Status</label>
                      <select
                        value={profile.marital_status || ''}
                        onChange={(e) => handleProfileChange('marital_status', e.target.value || undefined)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        disabled={!isEditing}
                      >
                        <option value="">Select status</option>
                        <option value="single">Single</option>
                        <option value="married">Married</option>
                        <option value="divorced">Divorced</option>
                        <option value="widowed">Widowed</option>
                      </select>
                    </div>
                  </div>

                  {/* Education & Occupation */}
                  <div className="space-y-4">
                    <h4 className="text-sm font-medium text-gray-900">Education & Work</h4>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Education Level</label>
                      <select
                        value={profile.education_level || ''}
                        onChange={(e) => handleProfileChange('education_level', e.target.value || undefined)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        disabled={!isEditing}
                      >
                        <option value="">Select education</option>
                        <option value="primary">Primary School</option>
                        <option value="secondary">Secondary School</option>
                        <option value="higher_secondary">Higher Secondary</option>
                        <option value="bachelor">Bachelor&apos;s Degree</option>
                        <option value="master">Master&apos;s Degree</option>
                        <option value="phd">PhD</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Occupation</label>
                      <input
                        type="text"
                        value={profile.occupation || ''}
                        onChange={(e) => handleProfileChange('occupation', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter your occupation"
                        disabled={!isEditing}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Student Status</label>
                      <select
                        value={profile.is_student?.toString() || ''}
                        onChange={(e) => handleProfileChange('is_student', e.target.value === 'true')}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        disabled={!isEditing}
                      >
                        <option value="">Select status</option>
                        <option value="true">Yes, I am a student</option>
                        <option value="false">No, I am not a student</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Financial Information */}
                <div className="space-y-4">
                  <h4 className="text-sm font-medium text-gray-900">Financial Information</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Income Bracket</label>
                      <select
                        value={profile.income_bracket || ''}
                        onChange={(e) => handleProfileChange('income_bracket', e.target.value || undefined)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        disabled={!isEditing}
                      >
                        <option value="">Select income bracket</option>
                        <option value="<2.5L">Less than ₹2.5 Lakhs</option>
                        <option value="2.5L-5L">₹2.5 Lakhs - ₹5 Lakhs</option>
                        <option value="5L-10L">₹5 Lakhs - ₹10 Lakhs</option>
                        <option value="10L-25L">₹10 Lakhs - ₹25 Lakhs</option>
                        <option value=">25L">More than ₹25 Lakhs</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Family Income</label>
                      <input
                        type="number"
                        value={profile.family_income || ''}
                        onChange={(e) => handleProfileChange('family_income', e.target.value ? parseInt(e.target.value) : undefined)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Annual family income in ₹"
                        disabled={!isEditing}
                      />
                    </div>
                  </div>
                </div>

                {/* Additional Information */}
                <div className="space-y-4">
                  <h4 className="text-sm font-medium text-gray-900">Additional Information</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
                      <select
                        value={profile.state || ''}
                        onChange={(e) => handleProfileChange('state', e.target.value || undefined)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        disabled={!isEditing}
                      >
                        <option value="">Select state</option>
                        <option value="Andhra Pradesh">Andhra Pradesh</option>
                        <option value="Arunachal Pradesh">Arunachal Pradesh</option>
                        <option value="Assam">Assam</option>
                        <option value="Bihar">Bihar</option>
                        <option value="Chhattisgarh">Chhattisgarh</option>
                        <option value="Goa">Goa</option>
                        <option value="Gujarat">Gujarat</option>
                        <option value="Haryana">Haryana</option>
                        <option value="Himachal Pradesh">Himachal Pradesh</option>
                        <option value="Jharkhand">Jharkhand</option>
                        <option value="Karnataka">Karnataka</option>
                        <option value="Kerala">Kerala</option>
                        <option value="Madhya Pradesh">Madhya Pradesh</option>
                        <option value="Maharashtra">Maharashtra</option>
                        <option value="Manipur">Manipur</option>
                        <option value="Meghalaya">Meghalaya</option>
                        <option value="Mizoram">Mizoram</option>
                        <option value="Nagaland">Nagaland</option>
                        <option value="Odisha">Odisha</option>
                        <option value="Punjab">Punjab</option>
                        <option value="Rajasthan">Rajasthan</option>
                        <option value="Sikkim">Sikkim</option>
                        <option value="Tamil Nadu">Tamil Nadu</option>
                        <option value="Telangana">Telangana</option>
                        <option value="Tripura">Tripura</option>
                        <option value="Uttar Pradesh">Uttar Pradesh</option>
                        <option value="Uttarakhand">Uttarakhand</option>
                        <option value="West Bengal">West Bengal</option>
                        <option value="Delhi">Delhi</option>
                        <option value="Jammu and Kashmir">Jammu and Kashmir</option>
                        <option value="Ladakh">Ladakh</option>
                        <option value="Chandigarh">Chandigarh</option>
                        <option value="Dadra and Nagar Haveli">Dadra and Nagar Haveli</option>
                        <option value="Daman and Diu">Daman and Diu</option>
                        <option value="Lakshadweep">Lakshadweep</option>
                        <option value="Puducherry">Puducherry</option>
                        <option value="Andaman and Nicobar Islands">Andaman and Nicobar Islands</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Location Type</label>
                      <select
                        value={profile.rural_urban || ''}
                        onChange={(e) => handleProfileChange('rural_urban', e.target.value || undefined)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        disabled={!isEditing}
                      >
                        <option value="">Select location type</option>
                        <option value="rural">Rural</option>
                        <option value="urban">Urban</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Caste Category</label>
                      <select
                        value={profile.caste_category || ''}
                        onChange={(e) => handleProfileChange('caste_category', e.target.value || undefined)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        disabled={!isEditing}
                      >
                        <option value="">Select category</option>
                        <option value="general">General</option>
                        <option value="obc">OBC</option>
                        <option value="sc">SC</option>
                        <option value="st">ST</option>
                        <option value="ews">EWS</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Disability Status</label>
                      <select
                        value={profile.disability?.toString() || ''}
                        onChange={(e) => handleProfileChange('disability', e.target.value === 'true')}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        disabled={!isEditing}
                      >
                        <option value="">Select status</option>
                        <option value="true">Yes, I have a disability</option>
                        <option value="false">No, I don&apos;t have a disability</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Electricity Bill Range</label>
                      <select
                        value={profile.electricity_bill_range || ''}
                        onChange={(e) => handleProfileChange('electricity_bill_range', e.target.value || undefined)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        disabled={!isEditing}
                      >
                        <option value="">Select range</option>
                        <option value="<500">Less than ₹500</option>
                        <option value="500-1000">₹500 - ₹1000</option>
                        <option value="1000-2000">₹1000 - ₹2000</option>
                        <option value=">2000">More than ₹2000</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Preferences Tab */}
            {activeTab === 'preferences' && (
              <div className="space-y-6">
                {/* Scheme Categories */}
                <div className="space-y-4">
                  <h4 className="text-sm font-medium text-gray-900">Scheme Categories</h4>
                  <p className="text-sm text-gray-600">Select the types of schemes you&apos;re most interested in</p>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {categories.map((category) => (
                      <label key={category} className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={preferences.categories.includes(category)}
                          onChange={() => handleCategoryToggle(category)}
                          className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                          disabled={!isEditing}
                        />
                        <span className="text-sm text-gray-700">{category}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Complexity Preference */}
                <div className="space-y-4">
                  <h4 className="text-sm font-medium text-gray-900">Application Complexity</h4>
                  <p className="text-sm text-gray-600">Choose your preferred level of scheme complexity</p>
                  <div className="space-y-2">
                    {complexityLevels.map((level) => (
                      <label key={level.value} className="flex items-start space-x-3 cursor-pointer">
                        <input
                          type="radio"
                          name="complexity"
                          value={level.value}
                          checked={preferences.complexity === level.value}
                          onChange={(e) => handlePreferenceChange('complexity', e.target.value)}
                          className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500 mt-0.5"
                          disabled={!isEditing}
                        />
                        <div>
                          <span className="text-sm font-medium text-gray-900">{level.label}</span>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Language Preference */}
                <div className="space-y-4">
                  <h4 className="text-sm font-medium text-gray-900">Language Preference</h4>
                  <div className="flex items-center space-x-4">
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="radio"
                        name="language"
                        value="en"
                        checked={preferences.language === 'en'}
                        onChange={(e) => handlePreferenceChange('language', e.target.value)}
                        className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                        disabled={!isEditing}
                      />
                      <span className="text-sm text-gray-700">English</span>
                    </label>
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="radio"
                        name="language"
                        value="hi"
                        checked={preferences.language === 'hi'}
                        onChange={(e) => handlePreferenceChange('language', e.target.value)}
                        className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                        disabled={!isEditing}
                      />
                      <span className="text-sm text-gray-700">Hindi</span>
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* Notifications Tab */}
            {activeTab === 'notifications' && (
              <div className="space-y-6">
                <div className="space-y-4">
                  <h4 className="text-sm font-medium text-gray-900">Notification Preferences</h4>
                  <p className="text-sm text-gray-600">Choose how you want to be notified about schemes and updates</p>
                  
                  <div className="space-y-4">
                    <label className="flex items-center justify-between cursor-pointer">
                      <div className="flex items-center space-x-3">
                        <Bell className="w-5 h-5 text-blue-600" />
                        <div>
                          <span className="text-sm font-medium text-gray-900">Email Notifications</span>
                          <p className="text-xs text-gray-600">Receive scheme updates via email</p>
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={preferences.notifications.email}
                        onChange={(e) => handlePreferenceChange('notifications', { email: e.target.checked })}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                        disabled={!isEditing}
                      />
                    </label>

                    <label className="flex items-center justify-between cursor-pointer">
                      <div className="flex items-center space-x-3">
                        <Bell className="w-5 h-5 text-green-600" />
                        <div>
                          <span className="text-sm font-medium text-gray-900">SMS Notifications</span>
                          <p className="text-xs text-gray-600">Receive urgent updates via SMS</p>
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={preferences.notifications.sms}
                        onChange={(e) => handlePreferenceChange('notifications', { sms: e.target.checked })}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                        disabled={!isEditing}
                      />
                    </label>

                    <label className="flex items-center justify-between cursor-pointer">
                      <div className="flex items-center space-x-3">
                        <Target className="w-5 h-5 text-purple-600" />
                        <div>
                          <span className="text-sm font-medium text-gray-900">Deadline Reminders</span>
                          <p className="text-xs text-gray-600">Get notified about upcoming deadlines</p>
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={preferences.notifications.deadlines}
                        onChange={(e) => handlePreferenceChange('notifications', { deadlines: e.target.checked })}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                        disabled={!isEditing}
                      />
                    </label>

                    <label className="flex items-center justify-between cursor-pointer">
                      <div className="flex items-center space-x-3">
                        <Globe className="w-5 h-5 text-orange-600" />
                        <div>
                          <span className="text-sm font-medium text-gray-900">New Scheme Alerts</span>
                          <p className="text-xs text-gray-600">Be notified about new schemes matching your profile</p>
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={preferences.notifications.new_schemes}
                        onChange={(e) => handlePreferenceChange('notifications', { new_schemes: e.target.checked })}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                        disabled={!isEditing}
                      />
                    </label>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-600">
                {isEditing ? 'Make changes to your profile and preferences' : 'Your profile is currently view-only'}
              </div>
              <div className="flex items-center space-x-3">
                {isEditing ? (
                  <>
                    <button
                      onClick={() => setIsEditing(false)}
                      className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSave}
                      disabled={isSaving}
                      className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isSaving ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          <span>Saving...</span>
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4" />
                          <span>Save Changes</span>
                        </>
                      )}
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <Edit3 className="w-4 h-4" />
                    <span>Edit Profile</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
