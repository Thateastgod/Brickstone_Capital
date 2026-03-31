'use client';

import { ArrowRight, Menu, X, Phone, Mail, Instagram, Linkedin } from 'lucide-react';
import { useState } from 'react';

export default function ExpertisePage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <div className="w-full bg-[#0f172a] text-[#f1f5f9]">
      {/* Navigation Bar */}
      <nav className="fixed top-0 w-full bg-[#0f172a] border-b border-[#334155] z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <a href="/" className="flex items-center gap-1 hover:opacity-80 transition-opacity">
              <span className="text-2xl font-bold">
                <span className="text-[#dc2626]">Brickstone</span>
                <span className="text-[#f1f5f9] ml-2">Capital</span>
              </span>
            </a>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-8">
              <a href="/" className="text-[#d1d5db] hover:text-[#f1f5f9] transition-colors text-sm">
                Home
              </a>
              <a href="/expertise" className="text-[#f1f5f9] font-semibold text-sm">
                Discover Our Expertise
              </a>
              <a href="/consultation" className="text-[#d1d5db] hover:text-[#f1f5f9] transition-colors text-sm">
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
              <button className="bg-[#dc2626] text-white px-6 py-2 rounded-full text-sm font-semibold hover:bg-[#991b1b] transition-all hover:shadow-lg">
                Get Started
              </button>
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
              <a href="/expertise" className="block py-2 text-[#f1f5f9] font-semibold text-sm">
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
              <button className="w-full mt-4 bg-[#dc2626] text-white px-6 py-2 rounded-full text-sm font-semibold hover:bg-[#991b1b] transition-all">
                Get Started
              </button>
            </div>
          )}
        </div>
      </nav>

      {/* Hero / Page Introduction */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-[#0f172a] to-[#1e293b]">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6">
            Expertise That Builds Wealth,
            <br />
            <span className="text-[#dc2626]">Brick by Brick.</span>
          </h1>
          <p className="text-lg sm:text-xl text-[#9ca3af] max-w-2xl mx-auto">
            Brickstone Capital helps individuals and institutions grow wealth through expert management, strategic investments, and innovative financial solutions.
          </p>
        </div>
      </section>

      {/* Core Expertise Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[#0f172a]">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-center text-3xl sm:text-4xl font-bold mb-16 text-[#f1f5f9]">
            Our Core Expertise
          </h2>

          <div className="grid md:grid-cols-4 gap-8">
            {/* Asset Management */}
            <div className="bg-[#1e293b] p-8 rounded-lg shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all border-l-4 border-[#dc2626]">
              <div className="w-12 h-12 bg-[#dc2626] rounded-lg flex items-center justify-center mb-6">
                <span className="text-white text-xl">💼</span>
              </div>
              <h3 className="text-xl font-semibold text-[#f1f5f9] mb-3">Asset Management</h3>
              <p className="text-[#9ca3af] mb-4">Expert management of diverse investment portfolios tailored to your objectives and risk profile.</p>
              <ul className="space-y-2 text-[#9ca3af] text-sm">
                <li className="flex items-start gap-2">
                  <span className="text-[#dc2626] mt-1">•</span>
                  <span>Portfolio diversification</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#dc2626] mt-1">•</span>
                  <span>Risk-adjusted returns</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#dc2626] mt-1">•</span>
                  <span>Long-term wealth planning</span>
                </li>
              </ul>
            </div>

            {/* Private Equity */}
            <div className="bg-[#1e293b] p-8 rounded-lg shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all border-l-4 border-[#dc2626]">
              <div className="w-12 h-12 bg-[#dc2626] rounded-lg flex items-center justify-center mb-6">
                <span className="text-white text-xl">📈</span>
              </div>
              <h3 className="text-xl font-semibold text-[#f1f5f9] mb-3">Private Equity</h3>
              <p className="text-[#9ca3af] mb-4">Strategic investments in high-growth companies with exceptional value creation potential.</p>
              <ul className="space-y-2 text-[#9ca3af] text-sm">
                <li className="flex items-start gap-2">
                  <span className="text-[#dc2626] mt-1">•</span>
                  <span>Venture & growth capital</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#dc2626] mt-1">•</span>
                  <span>Pre-IPO opportunities</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#dc2626] mt-1">•</span>
                  <span>Hands-on value creation</span>
                </li>
              </ul>
            </div>

            {/* Real Estate */}
            <div className="bg-[#1e293b] p-8 rounded-lg shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all border-l-4 border-[#dc2626]">
              <div className="w-12 h-12 bg-[#dc2626] rounded-lg flex items-center justify-center mb-6">
                <span className="text-white text-xl">🏢</span>
              </div>
              <h3 className="text-xl font-semibold text-[#f1f5f9] mb-3">Real Estate</h3>
              <p className="text-[#9ca3af] mb-4">Curated real estate investment opportunities backed by rigorous analysis and market insight.</p>
              <ul className="space-y-2 text-[#9ca3af] text-sm">
                <li className="flex items-start gap-2">
                  <span className="text-[#dc2626] mt-1">•</span>
                  <span>Crowdfunded investments</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#dc2626] mt-1">•</span>
                  <span>Development projects</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#dc2626] mt-1">•</span>
                  <span>Data-backed evaluation</span>
                </li>
              </ul>
            </div>

            {/* Structured Finance */}
            <div className="bg-[#1e293b] p-8 rounded-lg shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all border-l-4 border-[#dc2626]">
              <div className="w-12 h-12 bg-[#dc2626] rounded-lg flex items-center justify-center mb-6">
                <span className="text-white text-xl">🏦</span>
              </div>
              <h3 className="text-xl font-semibold text-[#f1f5f9] mb-3">Structured Finance</h3>
              <p className="text-[#9ca3af] mb-4">Innovative financial solutions designed to address complex investment and capital needs.</p>
              <ul className="space-y-2 text-[#9ca3af] text-sm">
                <li className="flex items-start gap-2">
                  <span className="text-[#dc2626] mt-1">•</span>
                  <span>Debt structuring</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#dc2626] mt-1">•</span>
                  <span>Project financing</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#dc2626] mt-1">•</span>
                  <span>Capital advisory</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Process / Value Delivery Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[#1e293b]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4 text-[#f1f5f9]">
              How We Deliver Value
            </h2>
            <p className="text-[#9ca3af] max-w-2xl mx-auto">
              Our transparent, disciplined process ensures consistent results and alignment with your investment objectives.
            </p>
          </div>

          {/* Desktop Timeline */}
          <div className="hidden md:block">
            <div className="flex items-start gap-4">
              {/* Step 1 */}
              <div className="flex-1 text-center">
                <div className="flex justify-center mb-4">
                  <div className="w-12 h-12 rounded-full border-2 border-[#dc2626] flex items-center justify-center bg-[#0f172a]">
                    <span className="text-[#dc2626] font-bold text-lg">1</span>
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-[#f1f5f9] mb-2">Discovery & Strategy</h3>
                <p className="text-[#9ca3af] text-sm">Understanding client goals</p>
              </div>

              {/* Step 2 */}
              <div className="flex-1 text-center">
                <div className="flex justify-center mb-4">
                  <div className="w-12 h-12 rounded-full border-2 border-[#dc2626] flex items-center justify-center bg-[#0f172a]">
                    <span className="text-[#dc2626] font-bold text-lg">2</span>
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-[#f1f5f9] mb-2">Research & Vetting</h3>
                <p className="text-[#9ca3af] text-sm">In-depth due diligence</p>
              </div>

              {/* Step 3 */}
              <div className="flex-1 text-center">
                <div className="flex justify-center mb-4">
                  <div className="w-12 h-12 rounded-full border-2 border-[#dc2626] flex items-center justify-center bg-[#0f172a]">
                    <span className="text-[#dc2626] font-bold text-lg">3</span>
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-[#f1f5f9] mb-2">Execution</h3>
                <p className="text-[#9ca3af] text-sm">Deploying capital efficiently</p>
              </div>

              {/* Step 4 */}
              <div className="flex-1 text-center">
                <div className="flex justify-center mb-4">
                  <div className="w-12 h-12 rounded-full border-2 border-[#dc2626] flex items-center justify-center bg-[#0f172a]">
                    <span className="text-[#dc2626] font-bold text-lg">4</span>
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-[#f1f5f9] mb-2">Monitoring</h3>
                <p className="text-[#9ca3af] text-sm">Real-time performance tracking</p>
              </div>

              {/* Step 5 */}
              <div className="flex-1 text-center">
                <div className="flex justify-center mb-4">
                  <div className="w-12 h-12 rounded-full border-2 border-[#dc2626] flex items-center justify-center bg-[#0f172a]">
                    <span className="text-[#dc2626] font-bold text-lg">5</span>
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-[#f1f5f9] mb-2">Growth</h3>
                <p className="text-[#9ca3af] text-sm">Reinvesting and compounding</p>
              </div>
            </div>
          </div>

          {/* Mobile Timeline */}
          <div className="md:hidden space-y-6">
            {[
              { num: 1, title: 'Discovery & Strategy', sub: 'Understanding client goals' },
              { num: 2, title: 'Research & Vetting', sub: 'In-depth due diligence' },
              { num: 3, title: 'Execution', sub: 'Deploying capital efficiently' },
              { num: 4, title: 'Monitoring', sub: 'Real-time performance tracking' },
              { num: 5, title: 'Growth', sub: 'Reinvesting and compounding' },
            ].map((step) => (
              <div key={step.num} className="flex gap-4 items-start">
                <div className="w-12 h-12 rounded-full border-2 border-[#dc2626] flex items-center justify-center bg-[#0f172a] flex-shrink-0">
                  <span className="text-[#dc2626] font-bold text-lg">{step.num}</span>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-[#f1f5f9] mb-1">{step.title}</h3>
                  <p className="text-[#9ca3af] text-sm">{step.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Results / Performance Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[#0f172a]">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-center text-3xl sm:text-4xl font-bold mb-16 text-[#f1f5f9]">
            Proven Results. Tangible Growth.
          </h2>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Result Card 1 */}
            <div className="bg-[#1e293b] p-8 rounded-lg shadow-lg hover:shadow-xl transition-shadow border-l-4 border-[#dc2626]">
              <div className="text-5xl font-bold text-[#dc2626] mb-2">24%</div>
              <p className="text-[#f1f5f9] text-lg font-semibold mb-3">ROI</p>
              <p className="text-[#9ca3af]">$5M residential redevelopment project completed in 18 months.</p>
            </div>

            {/* Result Card 2 */}
            <div className="bg-[#1e293b] p-8 rounded-lg shadow-lg hover:shadow-xl transition-shadow border-l-4 border-[#dc2626]">
              <div className="text-5xl font-bold text-[#dc2626] mb-2">3×</div>
              <p className="text-[#f1f5f9] text-lg font-semibold mb-3">Valuation</p>
              <p className="text-[#9ca3af]">Private equity partnership that tripled company valuation post-investment.</p>
            </div>

            {/* Result Card 3 */}
            <div className="bg-[#1e293b] p-8 rounded-lg shadow-lg hover:shadow-xl transition-shadow border-l-4 border-[#dc2626]">
              <div className="text-5xl font-bold text-[#dc2626] mb-2">12%</div>
              <p className="text-[#f1f5f9] text-lg font-semibold mb-3">Avg. Annual</p>
              <p className="text-[#9ca3af]">Portfolio diversification yielding consistent annual growth for clients.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Differentiation Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[#1e293b]">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-center text-3xl sm:text-4xl font-bold mb-16 text-[#f1f5f9]">
            Why Choose Brickstone Capital
          </h2>

          <div className="grid md:grid-cols-3 gap-12">
            {/* Prop 1 */}
            <div className="text-center">
              <h3 className="text-xl font-semibold text-[#f1f5f9] mb-4">Data-Driven Decisions</h3>
              <p className="text-[#9ca3af]">
                Our investment decisions are grounded in rigorous quantitative analysis, proprietary models, and comprehensive market research. Every decision is supported by data and refined through proven analytical frameworks.
              </p>
            </div>

            {/* Prop 2 */}
            <div className="text-center">
              <h3 className="text-xl font-semibold text-[#f1f5f9] mb-4">Exclusive Opportunities</h3>
              <p className="text-[#9ca3af]">
                We curate and provide access to high-yield, institutional-quality investment opportunities that are typically unavailable to individual investors. Our network and expertise unlock doors to exceptional growth potential.
              </p>
            </div>

            {/* Prop 3 */}
            <div className="text-center">
              <h3 className="text-xl font-semibold text-[#f1f5f9] mb-4">Complete Transparency</h3>
              <p className="text-[#9ca3af]">
                Real-time portfolio dashboards, detailed performance analytics, and comprehensive reporting provide complete visibility into your investments. You always know exactly where your capital is working and how it's performing.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[#1e40af]">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-8">
            Ready to Build Your Financial Foundation?
          </h2>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="/get-started" className="bg-[#dc2626] text-white px-8 py-3 rounded-full text-lg font-semibold hover:bg-[#991b1b] transition-all hover:shadow-lg flex items-center justify-center">
              Start Investing Today
            </a>
            <a href="/consultation" className="border-2 border-white text-white px-8 py-3 rounded-full text-lg font-semibold hover:bg-white hover:text-[#1e40af] transition-all flex items-center justify-center">
              Schedule a Consultation
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0a0f1a] border-t border-[#334155] py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          {/* Logo and Address */}
          <div className="text-center mb-12">
            <a href="/" className="inline-block hover:opacity-80 transition-opacity mb-4">
              <div className="text-2xl font-bold">
                <span className="text-[#dc2626]">Brickstone</span>
                <span className="text-[#f1f5f9] ml-2">Capital</span>
              </div>
            </a>
            <p className="text-[#9ca3af] mb-6">10800 Biscayne Blvd, 988, Miami, FL 33161</p>

            {/* Social Icons */}
            <div className="flex justify-center gap-6 mb-8">
              <a href="#" className="text-[#9ca3af] hover:text-[#dc2626] transition-colors">
                <Phone size={20} />
              </a>
              <a href="#" className="text-[#9ca3af] hover:text-[#dc2626] transition-colors">
                <Mail size={20} />
              </a>
              <a href="#" className="text-[#9ca3af] hover:text-[#dc2626] transition-colors">
                <Instagram size={20} />
              </a>
              <a href="#" className="text-[#9ca3af] hover:text-[#dc2626] transition-colors">
                <Linkedin size={20} />
              </a>
            </div>

            {/* Footer Links */}
            <div className="flex justify-center gap-6 mb-8 flex-wrap">
              <a href="#" className="text-[#9ca3af] hover:text-[#f1f5f9] transition-colors text-sm">
                Privacy Policy
              </a>
              <span className="text-[#334155]">•</span>
              <a href="#" className="text-[#9ca3af] hover:text-[#f1f5f9] transition-colors text-sm">
                Terms of Service
              </a>
            </div>

            {/* Copyright */}
            <p className="text-[#9ca3af] text-sm">
              © 2024 Brickstone Capital. All rights reserved. | Building on solid foundations.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
