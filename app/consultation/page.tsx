'use client';

import React from "react"

import { useState, useRef } from 'react';
import { Menu, X, Calendar, AlertTriangle } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function ConsultationPage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState('2026-03-27');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [modalState, setModalState] = useState<'loading' | 'booked'>('loading');
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setShowStatusModal(true);
    setModalState('loading');
    
    // Simulate availability check
    setTimeout(() => {
      setIsSubmitting(false);
      setModalState('booked');
    }, 2500);
  };

  const handleGoBack = () => {
    router.back();
  };

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-[#0f172a] to-[#1a1f35] text-[#f1f5f9]">
      {/* Navigation Bar */}
      <nav className="fixed top-0 w-full bg-[#0f172a] border-b border-[#334155] z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-1">
              <span className="text-2xl font-bold">
                <span className="text-[#dc2626]">Brickstone</span>
                <span className="text-[#f1f5f9] ml-2">Capital</span>
              </span>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-8">
              <a href="/" className="text-[#d1d5db] hover:text-[#f1f5f9] transition-colors text-sm">
                Home
              </a>
              <a href="/expertise" className="text-[#d1d5db] hover:text-[#f1f5f9] transition-colors text-sm">
                Discover Our Expertise
              </a>
              <a href="/consultation" className="text-[#dc2626] font-semibold transition-colors text-sm">
                Schedule a Consultation
              </a>
              <a href="/about" className="text-[#d1d5db] hover:text-[#f1f5f9] transition-colors text-sm">
                About
              </a>
              <a href="/#contact" className="text-[#d1d5db] hover:text-[#f1f5f9] transition-colors text-sm">
                Contact
              </a>
            </div>

            {/* CTA Button */}
            <div className="hidden md:block">
              <a href="/get-started" className="inline-block bg-[#dc2626] text-white px-6 py-2 rounded-full text-sm font-semibold hover:bg-[#991b1b] transition-all hover:shadow-lg">
                Get Started
              </a>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 text-[#f1f5f9] hover:text-[#d1d5db]"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>

          {/* Mobile Menu */}
          {isMenuOpen && (
            <div className="md:hidden mt-4 pb-4 border-t border-[#334155] pt-4">
              <a href="/" className="block py-2 text-[#d1d5db] hover:text-[#f1f5f9] text-sm">
                Home
              </a>
              <a href="/expertise" className="block py-2 text-[#d1d5db] hover:text-[#f1f5f9] text-sm">
                Discover Our Expertise
              </a>
              <a href="/consultation" className="block py-2 text-[#dc2626] font-semibold text-sm">
                Schedule a Consultation
              </a>
              <a href="/about" className="block py-2 text-[#d1d5db] hover:text-[#f1f5f9] text-sm">
                About
              </a>
              <a href="/#contact" className="block py-2 text-[#d1d5db] hover:text-[#f1f5f9] text-sm">
                Contact
              </a>
              <a href="/get-started" className="block w-full mt-4 bg-[#dc2626] text-white px-6 py-2 rounded-full text-sm font-semibold hover:bg-[#991b1b] transition-all text-center">
                Get Started
              </a>
            </div>
          )}
        </div>
      </nav>

      {/* Main Content - Centered Form */}
      <div className="flex items-center justify-center min-h-screen pt-20 pb-20 px-4">
        <div className="w-full max-w-md">
          {/* Consultation Form Card */}
          <div className="bg-[#1e293b] rounded-2xl shadow-2xl p-8 md:p-10 border border-[#334155]">
            {/* Card Header */}
            <div className="mb-8 text-center">
              <h1 className="text-3xl md:text-4xl font-bold leading-tight mb-2">
                <span className="text-[#dc2626]">Schedule a Private</span>
                <br />
                <span className="text-[#f1f5f9]">Consultation</span>
              </h1>
              <p className="text-[#9ca3af] text-sm md:text-base mt-4 leading-relaxed">
                We'll reach out to confirm the details. Our team is available during standard business hours (EST).
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Email Address */}
              <div>
                <label className="block text-[#f1f5f9] font-medium text-sm mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full bg-[#0f172a] text-[#f1f5f9] placeholder-[#64748b] rounded-lg px-4 py-3 border border-[#334155] focus:outline-none focus:border-[#dc2626] focus:ring-2 focus:ring-[#dc2626] focus:ring-opacity-50 transition-all duration-200"
                />
              </div>

              {/* Phone Number */}
              <div>
                <label className="block text-[#f1f5f9] font-medium text-sm mb-2">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 555-5555"
                  className="w-full bg-[#0f172a] text-[#f1f5f9] placeholder-[#64748b] rounded-lg px-4 py-3 border border-[#334155] focus:outline-none focus:border-[#dc2626] focus:ring-2 focus:ring-[#dc2626] focus:ring-opacity-50 transition-all duration-200"
                />
              </div>

              {/* Proposed Consultation Date */}
              <div>
                <label className="block text-[#f1f5f9] font-medium text-sm mb-2">
                  Proposed Consultation Date
                </label>
                <div className="relative">
                  <input
                    type="date"
                    value={date}
                    min="2026-03-27"
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-[#0f172a] text-[#f1f5f9] placeholder-[#64748b] rounded-lg px-4 py-3 pr-10 border border-[#334155] focus:outline-none focus:border-[#dc2626] focus:ring-2 focus:ring-[#dc2626] focus:ring-opacity-50 transition-all duration-200"
                  />
                  <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[#9ca3af] pointer-events-none" size={20} />
                </div>
                <p className="text-[#64748b] text-xs mt-2">
                  Please select a future date for your consultation.
                </p>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#dc2626] text-white font-semibold py-3 px-4 rounded-lg hover:bg-[#991b1b] transition-all duration-200 transform hover:shadow-lg active:scale-95 disabled:opacity-75 mt-8"
              >
                Confirm Consultation Request
              </button>
            </form>

            {/* Secondary Action */}
            <div className="mt-6 text-center">
              <button
                onClick={handleGoBack}
                className="text-[#dc2626] hover:text-[#f1f5f9] text-sm font-medium transition-colors duration-200"
              >
                Go Back
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Status Modal */}
      {showStatusModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-[#000000]/80 backdrop-blur-sm animate-in fade-in duration-300"
            onClick={() => modalState === 'booked' && setShowStatusModal(false)}
          />
          
          {/* Modal Content */}
          <div className="relative bg-[#1e293b] border border-[#334155] rounded-2xl w-full max-w-md p-8 shadow-2xl animate-in zoom-in-95 duration-300">
            {modalState === 'loading' ? (
              <div className="flex flex-col items-center justify-center py-6">
                <div className="relative w-16 h-16 mb-6">
                  <div className="absolute inset-0 border-4 border-[#334155] rounded-full" />
                  <div className="absolute inset-0 border-4 border-[#dc2626] rounded-full border-t-transparent animate-spin" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Checking Availability</h3>
                <p className="text-[#9ca3af] text-center">Please wait while we cross-reference our global consultation schedules...</p>
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mb-6">
                  <AlertTriangle className="h-8 w-8 text-[#dc2626]" />
                </div>
                <h3 className="text-xl font-bold text-white mb-3 text-center">Scheduling Conflict</h3>
                <div className="bg-[#0f172a]/50 border border-red-900/20 rounded-lg p-4 mb-6">
                  <p className="text-[#d1d5db] text-sm text-center leading-relaxed">
                    Our current consultation slots are <span className="text-white font-bold underline decoration-[#dc2626]">fully booked</span> for the next 2 months due to high institutional demand.
                  </p>
                </div>
                <p className="text-[#9ca3af] text-sm text-center mb-8">
                  For urgent strategic inquiries or priority scheduling, please reach out directly to our principal officers:
                  <br />
                  <a href="mailto:consultation@brickstone.capital" className="text-[#dc2626] font-mono font-bold mt-2 block text-lg">
                    consultation@brickstone.capital
                  </a>
                </p>
                <button
                  onClick={() => setShowStatusModal(false)}
                  className="w-full bg-[#1e293b] text-white border border-[#334155] font-semibold py-3 rounded-lg hover:bg-[#334155] transition-all"
                >
                  Close
                </button>
              </div>
            )}
            
            {/* Close button icon for 'booked' state */}
            {modalState === 'booked' && (
              <button 
                onClick={() => setShowStatusModal(false)}
                className="absolute top-4 right-4 text-[#64748b] hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
