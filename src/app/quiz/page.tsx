'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import QuizForm from '@/components/QuizForm';
import { UserResponse } from '@/types';

export default function QuizPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const handleQuizComplete = async (userResponse: UserResponse) => {
    setIsLoading(true);
    
    // Store user response in localStorage for now (in production, you'd use a database)
    localStorage.setItem('userResponse', JSON.stringify(userResponse));
    
    // Redirect to score page instead of matches
    router.push('/score');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 pt-32 pb-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Eligibility Quiz
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Answer a few questions to discover government schemes you&apos;re eligible for. 
            This will take about 45 seconds.
          </p>
        </div>

        <QuizForm onComplete={handleQuizComplete} isLoading={isLoading} />
      </div>
    </div>
  );
}
