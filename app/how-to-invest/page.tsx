'use client';

import React, { useState } from 'react';
import { 
  ChevronLeft, 
  UserPlus, 
  ShieldCheck, 
  Wallet, 
  Briefcase, 
  TrendingUp,
  Menu,
  X,
  Phone,
  Instagram,
  Linkedin,
  Facebook,
  Twitter
} from 'lucide-react';

export default function HowToInvestPage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const steps = [
    {
      step: "Step 1",
      title: "Create an Account",
      description: "Register on the Brickstone Capital platform to access live investment opportunities.",
      icon: <UserPlus className="text-[#dc2626]" size={32} />
    },
    {
      step: "Step 2",
      title: "Complete KYC Verification",
      description: "All investors must complete Know Your Customer (KYC) verification by submitting valid identification and executing required legal documentation.",
      icon: <ShieldCheck className="text-[#dc2626]" size={32} />
    },
    {
      step: "Step 3",
      title: "Fund Your Wallet",
      description: "Investors may fund their account using Bank transfers, Checks, Cryptocurrency (USDC and Bitcoin), or direct coordination with a dedicated Account Officer for high-value transactions.",
      icon: <Wallet className="text-[#dc2626]" size={32} />
    },
    {
      step: "Step 4",
      title: "Select an Investment",
      description: "Browse open opportunities, review deal documentation, financial metrics, and timelines, and invest early to secure higher ROI.",
      icon: <Briefcase className="text-[#dc2626]" size={32} />
    },
    {
      step: "Step 5",
      title: "Track & Earn",
      description: "Monitor investments in real time and receive automated ROI distributions, which may be reinvested or withdrawn to a bank or crypto wallet.",
      icon: <TrendingUp className="text-[#dc2626]" size={32} />
    }
  ];

  return (
    <div className="min-h-screen bg-[#0f172a] text-[#f1f5f9]">
      {/* Navigation Bar */}
      <nav className="fixed top-0 w-full bg-[#0f172a]/80 backdrop-blur-md border-b border-[#334155] z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <a href="/" className="flex items-center gap-1">
              <span className="text-2xl font-bold">
                <span className="text-[#dc2626]">Brickstone</span>
                <span className="text-[#f1f5f9] ml-2">Capital</span>
              </span>
            </a>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-8">
              <a href="/" className="text-[#d1d5db] hover:text-[#f1f5f9] transition-colors text-sm">Home</a>
              <a href="/get-started" className="inline-block bg-[#dc2626] text-white px-6 py-2 rounded-full text-sm font-semibold hover:bg-[#991b1b] transition-all hover:shadow-lg">
                Get Started
              </a>
            </div>

            {/* Mobile Menu Button */}
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="md:hidden p-2 text-[#f1f5f9]">
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>

          {/* Mobile Menu */}
          {isMenuOpen && (
            <div className="md:hidden mt-4 pb-4 border-t border-[#334155] pt-4 animate-in slide-in-from-top duration-200">
              <a href="/" className="block py-2 text-[#d1d5db] hover:text-[#f1f5f9] text-sm">
                Home
              </a>
              <a href="/expertise" className="block py-2 text-[#d1d5db] hover:text-[#f1f5f9] text-sm">
                Discover Our Expertise
              </a>
              <a href="/consultation" className="block py-2 text-[#d1d5db] hover:text-[#f1f5f9] text-sm">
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

      {/* Hero Header */}
      <section className="pt-32 pb-16 px-4 bg-gradient-to-b from-[#1e293b] to-[#0f172a] border-b border-[#334155]">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-[#dc2626]/10 text-[#dc2626] border border-[#dc2626]/20 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest mb-6">
            Investor Guide
          </div>
          <h1 className="text-4xl sm:text-6xl font-bold mb-6">How to Invest with <br/><span className="text-[#dc2626]">Brickstone Capital</span></h1>
          <p className="text-[#9ca3af] text-lg sm:text-xl leading-relaxed max-w-3xl mx-auto">
            Investing with Brickstone Capital offers a seamless, secure, and fully digital experience designed to generate consistent, income-focused returns.
          </p>
        </div>
      </section>

      {/* Introduction */}
      <section className="py-20 px-4 max-w-4xl mx-auto">
        <div className="bg-[#1e293b] p-8 md:p-12 rounded-3xl border border-[#334155] shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#dc2626]/5 rounded-full -mr-16 -mt-16 blur-3xl"></div>
          <p className="text-[#d1d5db] text-lg leading-relaxed mb-0">
            Our carefully selected real estate projects typically span **2 to 5 years**, with the potential for quarterly profit distributions paid throughout the project period, subject to available cash flow. We prioritize transparency and investor security at every phase of the project lifecycle.
          </p>
        </div>
      </section>

      {/* Steps List */}
      <section className="py-12 pb-32 px-4 max-w-5xl mx-auto">
        <div className="space-y-8">
          {steps.map((step, index) => (
            <div key={index} className="flex flex-col md:flex-row gap-8 items-start group">
              <div className="flex-shrink-0 w-16 h-16 bg-[#1e293b] rounded-2xl flex items-center justify-center border border-[#334155] shadow-lg group-hover:border-[#dc2626]/50 transition-all duration-300">
                {step.icon}
              </div>
              <div className="flex-1 pt-1">
                <div className="text-[#dc2626] font-bold text-sm tracking-widest uppercase mb-2">{step.step}</div>
                <h3 className="text-2xl font-bold text-white mb-4">{step.title}</h3>
                <p className="text-[#9ca3af] text-lg leading-relaxed max-w-2xl">{step.description}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Final CTA */}
        <div className="mt-24 text-center">
          <h2 className="text-3xl font-bold text-white mb-8">Ready to secure your future?</h2>
          <a href="/get-started" className="inline-block bg-[#dc2626] text-white px-12 py-4 rounded-full text-xl font-bold hover:bg-[#991b1b] transition-all hover:shadow-2xl active:scale-95">
            Begin Your Journey Today
          </a>
        </div>
      </section>

      {/* Footer (Simplified) */}
      <footer className="bg-[#0a0f1a] border-t border-[#334155] py-20 px-4 text-center">
        <div className="max-w-4xl mx-auto">
          <div className="text-2xl font-bold mb-6">
            <span className="text-[#dc2626]">Brickstone</span>
            <span className="text-[#f1f5f9] ml-2">Capital</span>
          </div>
          <p className="text-[#9ca3af] text-sm mb-12 max-w-md mx-auto">
            +1 (305) 359-6079 | 10800 Biscayne Blvd, 988, Miami, FL 33161 <br/>
            High-performance asset management for the modern investor.
          </p>
          <div className="flex justify-center gap-8 mb-12">
            <a href="tel:+13053596079" className="text-[#9ca3af] hover:text-[#dc2626] transition-colors" title="+1 (305) 359-6079">
              <Phone size={24} />
            </a>
            <a href="https://www.facebook.com/share/1HWTyQjyvW/?mibextid=wwXIfr" target="_blank" rel="noopener noreferrer" className="text-[#9ca3af] hover:text-[#dc2626] transition-colors">
              <Facebook size={24} />
            </a>
            <a href="https://x.com/brickstoneusa?s=21" target="_blank" rel="noopener noreferrer" className="text-[#9ca3af] hover:text-[#dc2626] transition-colors">
              <Twitter size={24} />
            </a>
            <a href="https://www.instagram.com/brickstone.capital?igsh=MTh5aWd2aThmOTV5bA%3D%3D&utm_source=qr" target="_blank" rel="noopener noreferrer" className="text-[#9ca3af] hover:text-[#dc2626] transition-colors">
              <Instagram size={24} />
            </a>
            <a href="https://www.linkedin.com/company/brickstone-capital/" target="_blank" rel="noopener noreferrer" className="text-[#9ca3af] hover:text-[#dc2626] transition-colors">
              <Linkedin size={24} />
            </a>
          </div>
          <p className="text-[#4b5563] text-sm">© 2026 Brickstone Capital. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
