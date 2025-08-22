'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { MessageCircle, FileText, CheckCircle, ArrowLeft } from 'lucide-react';
import { UserResponse, SchemeMatch, ChecklistItem } from '@/types';
import SaveProgressPrompt from '@/components/auth/SaveProgressPrompt';

export default function ChecklistPage() {
  const router = useRouter();
  const [userResponse, setUserResponse] = useState<UserResponse | null>(null);
  const [matches, setMatches] = useState<SchemeMatch[]>([]);
  const [checklistItems, setChecklistItems] = useState<ChecklistItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');

  useEffect(() => {
    // Get user response and matches from localStorage
    const storedResponse = localStorage.getItem('userResponse');
    const storedMatches = localStorage.getItem('userMatches');
    
    if (storedResponse && storedMatches) {
      const response = JSON.parse(storedResponse) as UserResponse;
      const userMatches = JSON.parse(storedMatches) as SchemeMatch[];
      
      setUserResponse(response);
      setMatches(userMatches);
      
      // Generate checklist items
      const items = generateChecklistItems(userMatches);
      setChecklistItems(items);
    }
    setIsLoading(false);
  }, []);

  const generateChecklistItems = (userMatches: SchemeMatch[]): ChecklistItem[] => {
    const items: ChecklistItem[] = [];
    const seenDocs = new Set<string>();

    userMatches.forEach(match => {
      match.scheme.docs.forEach(doc => {
        if (!seenDocs.has(doc)) {
          seenDocs.add(doc);
          items.push({
            id: doc.toLowerCase().replace(/\s+/g, '-'),
            document: doc,
            description: getDocumentDescription(doc),
            how_to_get: getHowToGetDoc(doc),
            is_required: true,
            status: 'pending'
          });
        }
      });
    });

    return items;
  };

  const getDocumentDescription = (doc: string): string => {
    const descriptions: Record<string, string> = {
      'Aadhaar': '12-digit unique identification number issued by UIDAI',
      'PAN Card': 'Permanent Account Number for tax identification',
      'Income Certificate': 'Certificate showing your family income from local authority',
      'Caste Certificate': 'Certificate proving your caste category from competent authority',
      'BPL Card': 'Below Poverty Line card for low-income families',
      'Land Records': 'Documents proving land ownership or tenancy',
      'Bank Account': 'Active bank account with passbook or statement',
      'Student ID': 'Current student identification card',
      'Bonafide Certificate': 'Certificate from educational institution confirming student status',
      'Educational Certificates': 'Mark sheets and certificates of completed education',
      'Address Proof': 'Utility bill, rental agreement, or address certificate',
      'Passport Photos': 'Recent passport-size photographs',
      'Birth Certificate': 'Official birth certificate from municipal authority',
      'Disability Certificate': 'Medical certificate confirming disability from authorized doctor',
      'Vendor ID Card': 'Street vendor identification card',
      'Business Plan': 'Detailed business proposal and financial projections',
      'Project Report': 'Comprehensive project documentation',
      'Organization Registration': 'Legal registration documents for organizations',
      'Crop Details': 'Information about crops grown and area under cultivation',
      'Loan Documents': 'Existing loan agreements and statements'
    };

    return descriptions[doc] || 'Required document for application';
  };

  const getHowToGetDoc = (doc: string): string => {
    const instructions: Record<string, string> = {
      'Aadhaar': 'Visit uidai.gov.in or nearest Aadhaar center with ID proof and address proof',
      'PAN Card': 'Apply online at tin-nsdl.com or visit nearest PAN center with ID and address proof',
      'Income Certificate': 'Visit your local Tehsildar office with salary slips, bank statements, and affidavit',
      'Caste Certificate': 'Visit your local Tehsildar office with family documents and community proof',
      'BPL Card': 'Apply at your local Gram Panchayat or municipal office with income proof',
      'Land Records': 'Visit local revenue office or check online at state land records website',
      'Bank Account': 'Visit any bank branch with Aadhaar, PAN, and address proof',
      'Student ID': 'Obtain from your educational institution\'s administration office',
      'Bonafide Certificate': 'Request from your college/school administration with student ID',
      'Educational Certificates': 'Collect from your previous educational institutions',
      'Address Proof': 'Use utility bills, rental agreements, or get address certificate from local authority',
      'Passport Photos': 'Get from any photo studio or passport photo booth',
      'Birth Certificate': 'Apply at local municipal office or online at state portal',
      'Disability Certificate': 'Visit authorized government hospital for medical examination and certificate',
      'Vendor ID Card': 'Apply at local municipal corporation or street vendor board',
      'Business Plan': 'Prepare detailed business proposal with financial projections and market analysis',
      'Project Report': 'Create comprehensive project documentation with timelines and budget',
      'Organization Registration': 'Register under relevant laws (Society, Trust, Company) with legal help',
      'Crop Details': 'Maintain records of crops grown, area, and yield for verification',
      'Loan Documents': 'Collect from your bank or financial institution'
    };

    return instructions[doc] || 'Contact relevant government office for guidance';
  };

  const handleMessageShare = () => {
    if (!phoneNumber) return;

    const message = generateMessageText();
    const messageUrl = `https://wa.me/${phoneNumber.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
    
    window.open(messageUrl, '_blank');
    setShowMessageModal(false);
  };

  const generateMessageText = (): string => {
    let message = `🚀 *Your Government Benefits Checklist*\n\n`;
    message += `Hi! Here's your personalized checklist for ${matches.length} government schemes:\n\n`;
    
    checklistItems.forEach((item, index) => {
      message += `${index + 1}. *${item.document}*\n`;
      message += `   ${item.description}\n\n`;
    });
    
    message += `📋 *Total Documents Required: ${checklistItems.length}*\n`;
    message += `💰 *Potential Benefits: ₹${Math.round(matches.reduce((sum, m) => {
      const benefit = m.scheme.benefit.match(/₹([\d,]+)/);
      return sum + (benefit ? parseInt(benefit[1].replace(/,/g, '')) : 0);
    }, 0) / 1000)}K+*\n\n`;
    
    message += `Need help with any document? Reply with your question!\n`;
    message += `Generated by SchemeMatch - Making government benefits accessible to everyone.`;
    
    return message;
  };

  const updateItemStatus = (itemId: string, status: 'pending' | 'collected' | 'not_needed') => {
    setChecklistItems(prev => 
      prev.map(item => 
        item.id === itemId ? { ...item, status } : item
      )
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Generating your checklist...</p>
        </div>
      </div>
    );
  }

  if (!userResponse || !matches.length) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">No Checklist Available</h1>
          <p className="text-gray-600 mb-6">
            Please complete the eligibility quiz first to generate your personalized checklist.
          </p>
          <button
            onClick={() => router.push('/quiz')}
            className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
          >
            Take Quiz
          </button>
        </div>
      </div>
    );
  }

  const collectedCount = checklistItems.filter(item => item.status === 'collected').length;
  const totalCount = checklistItems.length;
  const progress = (collectedCount / totalCount) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.push('/matches')}
            className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Matches
          </button>
          
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Your Personalized Checklist
          </h1>
          <p className="text-xl text-gray-600 mb-6">
            Track your progress and get step-by-step guidance for each document
          </p>

          {/* Progress Summary */}
          <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Document Collection Progress</h2>
              <span className="text-sm font-medium text-gray-600">
                {collectedCount} of {totalCount} collected
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-green-600 h-3 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="flex justify-between text-sm text-gray-500 mt-2">
              <span>0%</span>
              <span>50%</span>
              <span>100%</span>
            </div>
          </div>

          {/* Message CTA */}
          <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-8">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                                    <MessageCircle className="w-6 h-6 text-green-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Get Your Checklist via Message
                </h3>
                <p className="text-gray-600 mb-4">
                  Receive your personalized checklist with reminders and updates directly via message
                </p>
                <button
                  onClick={() => setShowMessageModal(true)}
                  className="inline-flex items-center px-6 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors"
                >
                                      <MessageCircle className="w-4 h-4 mr-2" />
                  Send via Message
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Checklist Items */}
        <div className="space-y-4">
          {checklistItems.map((item) => (
            <div key={item.id} className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                      <FileText className="w-4 h-4 text-blue-600" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900">{item.document}</h3>
                    {item.status === 'collected' && (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    )}
                  </div>
                  
                  <p className="text-gray-600 mb-3">{item.description}</p>
                  
                  {item.how_to_get && (
                    <div className="bg-blue-50 border-l-4 border-blue-400 p-4 mb-4">
                      <h4 className="text-sm font-medium text-blue-800 mb-2">How to get this document:</h4>
                      <p className="text-sm text-blue-700">{item.how_to_get}</p>
                    </div>
                  )}
                </div>

                <div className="ml-4">
                  <select
                    value={item.status}
                    onChange={(e) => updateItemStatus(item.id, e.target.value as 'pending' | 'collected' | 'not_needed')}
                    className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="pending">Pending</option>
                    <option value="collected">Collected</option>
                    <option value="not_needed">Not Needed</option>
                  </select>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="text-center mt-12">
          <p className="text-lg text-gray-600 mb-4">
            Ready to apply? Make sure you have all the required documents ready.
          </p>
          <button
            onClick={() => setShowMessageModal(true)}
            className="inline-flex items-center px-8 py-4 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors text-lg"
          >
                                <MessageCircle className="w-5 h-5 mr-2" />
                            Get Checklist via Message
          </button>
        </div>
      </div>

              {/* Message Modal */}
              {showMessageModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
                              Send Checklist via Message
            </h3>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Enter your phone number:
              </label>
              <input
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowMessageModal(false)}
                className="flex-1 px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleMessageShare}
                disabled={!phoneNumber}
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Send
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Save Progress Prompt */}
      <SaveProgressPrompt trigger="checklist_view" />
    </div>
  );
}
