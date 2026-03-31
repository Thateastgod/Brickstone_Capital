'use client';

import React, { useState } from 'react';
import { Mail, Home } from 'lucide-react';

export default function PostSignup() {
  const [selectedOption, setSelectedOption] = useState<'email' | 'home'>('email');

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4" style={{
      background: 'linear-gradient(135deg, #0f172a 0%, #1a1f3a 100%)'
    }}>
      <div className="w-full max-w-md">
        {/* Card */}
        <div className="bg-[#1e293b] rounded-xl shadow-2xl p-8 md:p-10">
          {/* Success Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-[#22c55e] mb-3">
              Account Created Successfully!
            </h1>
            <p className="text-[#9ca3af] text-sm md:text-base">
              One last step. How would you like to receive your legal documents for review and signing?
            </p>
          </div>

          {/* Delivery Options */}
          <div className="space-y-4 mb-8">
            {/* Email Delivery Option */}
            <button
              onClick={() => setSelectedOption('email')}
              className={`w-full flex items-start gap-4 p-4 rounded-lg border-2 transition-all duration-200 ${
                selectedOption === 'email'
                  ? 'border-[#22c55e] bg-[#0f172a] bg-opacity-50'
                  : 'border-[#6b7280] hover:border-[#9ca3af] hover:bg-[#0f172a] hover:bg-opacity-30'
              }`}
            >
              <div className={`flex-shrink-0 mt-1 ${
                selectedOption === 'email' ? 'text-[#22c55e]' : 'text-[#9ca3af]'
              } transition-colors duration-200`}>
                <Mail size={24} />
              </div>
              <div className="text-left flex-1">
                <h3 className="text-white font-semibold text-base mb-1">
                  Email Delivery
                </h3>
                <p className="text-[#9ca3af] text-sm">
                  Documents will be sent to your registered email for e-signing.
                </p>
              </div>
            </button>

            {/* Home Delivery Option */}
            <button
              onClick={() => setSelectedOption('home')}
              className={`w-full flex items-start gap-4 p-4 rounded-lg border-2 transition-all duration-200 ${
                selectedOption === 'home'
                  ? 'border-[#22c55e] bg-[#0f172a] bg-opacity-50'
                  : 'border-[#6b7280] hover:border-[#9ca3af] hover:bg-[#0f172a] hover:bg-opacity-30'
              }`}
            >
              <div className={`flex-shrink-0 mt-1 ${
                selectedOption === 'home' ? 'text-[#22c55e]' : 'text-[#9ca3af]'
              } transition-colors duration-200`}>
                <Home size={24} />
              </div>
              <div className="text-left flex-1">
                <h3 className="text-white font-semibold text-base mb-1">
                  Home Delivery
                </h3>
                <p className="text-[#9ca3af] text-sm">
                  Physical copies will be dispatched to your address on file.
                </p>
              </div>
            </button>
          </div>

          {/* Primary Action Button */}
          <a href="/dashboard" className="block w-full bg-[#22c55e] hover:bg-[#16a34a] active:scale-95 text-white font-bold py-3 px-4 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl text-center">
            Proceed to Dashboard
          </a>
        </div>
      </div>
    </div>
  );
}
