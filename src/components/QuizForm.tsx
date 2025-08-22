'use client';

import { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle } from 'lucide-react';
import { quizQuestions } from '@/data/quiz-questions';
import { UserResponse, QuizQuestion } from '@/types';

interface QuizFormProps {
  onComplete: (userResponse: UserResponse) => void;
  isLoading: boolean;
}

export default function QuizForm({ onComplete, isLoading }: QuizFormProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [userResponse, setUserResponse] = useState<Partial<UserResponse>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  const totalSteps = quizQuestions.length;
  const progress = ((currentStep + 1) / totalSteps) * 100;

  const currentQuestion = quizQuestions[currentStep];

  const validateCurrentStep = (): boolean => {
    const currentErrors: Record<string, string> = {};
    
    // Required validation must allow boolean false. Only undefined/empty should block.
    if (
      currentQuestion.required &&
      (userResponse[currentQuestion.field] === undefined || userResponse[currentQuestion.field] === '')
    ) {
      currentErrors[currentQuestion.field] = 'This field is required';
    }

    if (currentQuestion.validation) {
      const value = userResponse[currentQuestion.field];
      
      if (currentQuestion.validation.min !== undefined && Number(value) < currentQuestion.validation.min) {
        currentErrors[currentQuestion.field] = `Minimum value is ${currentQuestion.validation.min}`;
      }
      
      if (currentQuestion.validation.max !== undefined && Number(value) > currentQuestion.validation.max) {
        currentErrors[currentQuestion.field] = `Maximum value is ${currentQuestion.validation.max}`;
      }
    }

    setErrors(currentErrors);
    return Object.keys(currentErrors).length === 0;
  };

  const handleInputChange = (field: keyof UserResponse, value: string | number | boolean | undefined) => {
    setUserResponse(prev => ({ ...prev, [field]: value }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleNext = () => {
    if (validateCurrentStep()) {
      if (currentStep < totalSteps - 1) {
        setCurrentStep(currentStep + 1);
      } else {
        // Quiz completed
        const completeResponse = userResponse as UserResponse;
        onComplete(completeResponse);
      }
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSkip = () => {
    if (currentStep < totalSteps - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const renderQuestionInput = (question: QuizQuestion) => {
    const value = userResponse[question.field];
    const error = errors[question.field];

    switch (question.type) {
      case 'number':
        return (
          <input
            type="number"
            value={typeof value === 'number' ? value : ''}
            onChange={(e) => handleInputChange(question.field, e.target.value ? Number(e.target.value) : undefined)}
            placeholder={question.placeholder}
            min={question.validation?.min}
            max={question.validation?.max}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              error ? 'border-red-500' : 'border-gray-300'
            }`}
          />
        );

      case 'select':
        return (
          <select
            value={typeof value === 'string' ? value : ''}
            onChange={(e) => handleInputChange(question.field, e.target.value)}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              error ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            <option value="">Select an option</option>
            {question.options?.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        );

      case 'boolean':
        return (
          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => handleInputChange(question.field, true)}
              className={`px-6 py-3 rounded-lg border-2 transition-colors ${
                value === true
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-gray-300 hover:border-blue-400'
              }`}
            >
              Yes
            </button>
            <button
              type="button"
              onClick={() => handleInputChange(question.field, false)}
              className={`px-6 py-3 rounded-lg border-2 transition-colors ${
                value === false
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-gray-300 hover:border-blue-400'
              }`}
            >
              No
            </button>
          </div>
        );

      case 'radio':
        return (
          <div className="space-y-3">
            {question.options?.map((option) => (
              <label key={option} className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="radio"
                  name={question.field}
                  value={option}
                  checked={value === option}
                  onChange={(e) => handleInputChange(question.field, e.target.value)}
                  className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                />
                <span className="text-gray-700">{option}</span>
              </label>
            ))}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl p-10">
      {/* Progress Bar */}
      <div className="mb-10">
        <div className="flex justify-between items-center mb-3">
          <span className="text-sm font-medium text-gray-700">
            Question {currentStep + 1} of {totalSteps}
          </span>
          <span className="text-sm font-medium text-gray-700">
            {Math.round(progress)}%
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className="bg-gradient-to-r from-blue-600 to-purple-600 h-3 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Question */}
      <div className="mb-10">
        <h2 className="text-2xl font-semibold text-gray-900 mb-8">
          {currentQuestion.question}
        </h2>
        
        {renderQuestionInput(currentQuestion)}
        
        {errors[currentQuestion.field] && (
          <p className="text-red-500 text-sm mt-3">{errors[currentQuestion.field]}</p>
        )}
      </div>

      {/* Navigation */}
      <div className="flex justify-between items-center mb-8">
        <button
          type="button"
          onClick={handlePrevious}
          disabled={currentStep === 0}
          className={`flex items-center px-6 py-3 rounded-xl border-2 transition-all duration-300 ${
            currentStep === 0
              ? 'border-gray-200 text-gray-400 cursor-not-allowed'
              : 'border-gray-300 text-gray-700 hover:border-blue-400 hover:text-blue-600 hover:shadow-md'
          }`}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Previous
        </button>

        <div className="flex gap-4">
          {!currentQuestion.required && (
            <button
              type="button"
              onClick={handleSkip}
              className="px-6 py-3 text-gray-600 hover:text-gray-800 transition-colors font-medium"
            >
              Skip
            </button>
          )}
          
          <button
            type="button"
            onClick={handleNext}
            disabled={isLoading}
            className="flex items-center px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
          >
            {currentStep === totalSteps - 1 ? (
              <>
                {isLoading ? 'Processing...' : 'Get Results 🔗'}
                {!isLoading && <CheckCircle className="w-4 h-4 ml-2" />}
              </>
            ) : (
              <>
                Next
                <ArrowRight className="w-4 h-4 ml-2" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Skip Info */}
      {!currentQuestion.required && (
        <p className="text-sm text-gray-500 text-center mt-8">
          This question is optional. You can skip it if you prefer not to answer.
        </p>
      )}
    </div>
  );
}
