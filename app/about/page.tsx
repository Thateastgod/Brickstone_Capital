'use client';

import { useState } from 'react';
import { Menu, X, ArrowRight } from 'lucide-react';

export default function AboutPage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <div className="w-full bg-[#0f172a] text-[#f1f5f9] min-h-screen">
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
              <a href="/expertise" className="text-[#d1d5db] hover:text-[#f1f5f9] transition-colors text-sm">
                Discover Our Expertise
              </a>
              <a href="/consultation" className="text-[#d1d5db] hover:text-[#f1f5f9] transition-colors text-sm">
                Schedule a Consultation
              </a>
              <a href="/about" className="text-[#dc2626] font-semibold text-sm border-b-2 border-[#dc2626] pb-1">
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
              <a href="/expertise" className="block py-2 text-[#d1d5db] hover:text-[#f1f5f9] text-sm">
                Discover Our Expertise
              </a>
              <a href="/consultation" className="block py-2 text-[#d1d5db] hover:text-[#f1f5f9] text-sm">
                Schedule a Consultation
              </a>
              <a href="/about" className="block py-2 text-[#dc2626] font-semibold text-sm">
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

      {/* Page Header */}
      <section className="pt-32 pb-16 px-4 sm:px-6 lg:px-8 text-center">
        <div className="max-w-4xl mx-auto">
          <p className="text-[#dc2626] font-bold text-sm tracking-widest uppercase mb-4">
            Our Foundation
          </p>
          <h1 className="text-5xl sm:text-6xl font-bold mb-8">
            About Brickstone Capital
          </h1>
        </div>
      </section>

      {/* Main Content */}
      <section className="px-4 sm:px-6 lg:px-8 pb-20">
        <div className="max-w-4xl mx-auto space-y-12">

          {/* About Us & History */}
          <div className="bg-[#1e293b] rounded-lg p-8 sm:p-10 shadow-lg border border-[#334155]/50">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-1 h-8 bg-[#dc2626] rounded-full"></div>
              <h2 className="text-3xl font-bold">About Us</h2>
            </div>
            <div className="space-y-6 text-[#9ca3af] leading-relaxed">
              <p>
                Brickstone Capital LLC is a private real estate investment and asset management firm dedicated to bridging the gap between individual investors and the traditionally exclusive world of institutional finance. Headquartered in Florida, USA, Brickstone Capital provides structured access to high-quality real estate and private investment opportunities typically reserved for hedge funds, family offices, and ultra-high-net-worth individuals.
              </p>
              <p>
                Founded on March 31, 2022 by Sacha Touret, Brickstone Capital began as a private real estate lending platform offering short-term, investment-focused financing solutions, including bridge loans, fix-and-flip loans, construction financing, DSCR and rental loans, and other tailored capital products. In February 2024, Brickstone Capital Investment Programs were formally launched in collaboration with 75Invest and TradedMiami Group, expanding the firm’s scope to include structured private investment opportunities.
              </p>
              <p className="font-semibold text-[#f1f5f9]">
                Brickstone Capital’s mission is simple: to democratize access to institutional-grade wealth creation while maintaining professional standards, disciplined risk management, and investor alignment.
              </p>
            </div>
          </div>

          {/* Leadership & Founder Profile */}
          <div className="bg-[#1e293b] rounded-lg p-8 sm:p-10 shadow-lg border border-[#334155]/50">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-1 h-8 bg-[#dc2626] rounded-full"></div>
              <h2 className="text-3xl font-bold">Leadership & Founder Profile</h2>
            </div>
            <div className="space-y-6 text-[#9ca3af] leading-relaxed">
              <p>
                Brickstone Capital is led by its Founder and Chief Executive Officer, <strong className="text-[#f1f5f9]">Sacha Touret</strong>, a real estate investor and entrepreneur based in Miami, Florida. Mr. Touret is also the founder of <span className="text-[#f1f5f9]">75Invest Group</span>, a real estate investment and development firm focused on South Florida residential and commercial projects.
              </p>
              <p>
                In his role, he oversees corporate strategy, acquisitions, asset management, development execution, and capital deployment. Prior to Brickstone Capital, Mr. Touret served as a General Managing Partner at Azur Group, where he was involved in supervising real estate developments, entitlement processes, corporate investments, and large-scale project rollouts.
              </p>
            </div>
          </div>

          {/* Core Areas of Expertise */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-[#1e293b] p-6 rounded-lg border border-[#334155]/50">
              <h3 className="text-xl font-bold text-[#f1f5f9] mb-4">Real Estate Investments</h3>
              <ul className="space-y-2 text-[#9ca3af] text-sm list-disc list-inside">
                <li>Fix-and-flip residential developments</li>
                <li>Multifamily residential properties</li>
                <li>Commercial rental assets (office & mixed-use)</li>
                <li>Land acquisition and development</li>
              </ul>
            </div>
            <div className="bg-[#1e293b] p-6 rounded-lg border border-[#334155]/50">
              <h3 className="text-xl font-bold text-[#f1f5f9] mb-4">Private Equity</h3>
              <ul className="space-y-2 text-[#9ca3af] text-sm list-disc list-inside">
                <li>Venture and growth-stage investments in high-potential private companies</li>
              </ul>
            </div>
            <div className="bg-[#1e293b] p-6 rounded-lg border border-[#334155]/50">
              <h3 className="text-xl font-bold text-[#f1f5f9] mb-4">Asset Management</h3>
              <ul className="space-y-2 text-[#9ca3af] text-sm list-disc list-inside">
                <li>Long-term wealth planning and portfolio diversification strategies</li>
              </ul>
            </div>
            <div className="bg-[#1e293b] p-6 rounded-lg border border-[#334155]/50">
              <h3 className="text-xl font-bold text-[#f1f5f9] mb-4">Structured Finance</h3>
              <ul className="space-y-2 text-[#9ca3af] text-sm list-disc list-inside">
                <li>Consolidation loans, bridge financing, and tailored project funding solutions</li>
              </ul>
            </div>
          </div>

          {/* Investment Philosophy & Strategy */}
          <div className="bg-[#1e293b] rounded-lg p-8 sm:p-10 shadow-lg border border-[#334155]/50">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-1 h-8 bg-[#dc2626] rounded-full"></div>
              <h2 className="text-3xl font-bold">Investment Philosophy & Strategy</h2>
            </div>
            <div className="space-y-6 text-[#9ca3af] leading-relaxed">
              <p>
                Brickstone Capital targets assets with strong value-add and appreciation potential, focusing on:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Land and distressed properties suitable for redevelopment</li>
                <li>Multifamily residential developments</li>
                <li>Mixed-use projects in high-growth urban markets</li>
              </ul>
              <p>
                The firm follows a vertically integrated approach, participating across the full project lifecycle, from sourcing and acquisition to planning, construction, financing, stabilization, and eventual exit or disposition.
              </p>
              <p className="border-l-4 border-[#dc2626] pl-4 italic text-[#d1d5db]">
                To ensure alignment of interests, Brickstone Capital co-invests its own capital in every transaction, committing a minimum of 10 percent of the total capital raised alongside its investors.
              </p>
            </div>
          </div>

          {/* The Brickstone Difference */}
          <div className="bg-gradient-to-br from-[#1e293b] to-[#0f172a] rounded-lg p-8 sm:p-10 shadow-lg border border-[#334155]">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-1 h-8 bg-[#dc2626] rounded-full"></div>
              <h2 className="text-3xl font-bold">The Brickstone Difference</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div>
                <h3 className="text-xl font-bold text-[#f1f5f9] mb-4">Dynamic ROI Model</h3>
                <p className="text-[#9ca3af] mb-4 text-sm">
                  Brickstone Capital utilizes a Dynamic ROI structure designed to reward decisive investors:
                </p>
                <ul className="space-y-2 text-[#9ca3af] text-sm list-disc list-inside">
                  <li>Highest ROI offered when a deal first opens</li>
                  <li>ROI gradually decreases as the funding target fills</li>
                  <li>Early committers lock in higher returns</li>
                </ul>
              </div>

              <div>
                <h3 className="text-xl font-bold text-[#f1f5f9] mb-4">Transparency & Control</h3>
                <p className="text-[#9ca3af] mb-4 text-sm">
                  Investors benefit from a secure digital dashboard with real-time portfolio visibility across defined stages:
                </p>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="bg-[#334155]/30 p-2 rounded text-[#d1d5db]"><span className="text-[#dc2626] font-bold">Open:</span> Actively raising</div>
                  <div className="bg-[#334155]/30 p-2 rounded text-[#d1d5db]"><span className="text-emerald-400 font-bold">Running:</span> Operational</div>
                  <div className="bg-[#334155]/30 p-2 rounded text-[#d1d5db]"><span className="text-blue-400 font-bold">Returning:</span> Payout phase</div>
                  <div className="bg-[#334155]/30 p-2 rounded text-[#d1d5db]"><span className="text-amber-400 font-bold">Yielding:</span> Mature asset</div>
                </div>
              </div>
            </div>
          </div>

          {/* Return Objectives */}
          <div className="bg-[#1e293b] rounded-lg p-8 sm:p-10 shadow-lg border border-[#334155]/50">
            <h2 className="text-2xl font-bold mb-6 text-[#f1f5f9]">Return Objectives & Investment Cycle</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div className="bg-[#0f172a] p-4 rounded text-center border border-[#334155]">
                <p className="text-[#dc2626] text-2xl font-bold mb-1">&gt; 15%</p>
                <p className="text-[#9ca3af] text-xs uppercase tracking-wide">Target ROI</p>
              </div>
              <div className="bg-[#0f172a] p-4 rounded text-center border border-[#334155]">
                <p className="text-[#f1f5f9] text-2xl font-bold mb-1">Quarterly</p>
                <p className="text-[#9ca3af] text-xs uppercase tracking-wide">Distributions</p>
              </div>
              <div className="bg-[#0f172a] p-4 rounded text-center border border-[#334155]">
                <p className="text-[#f1f5f9] text-2xl font-bold mb-1">~2.0x</p>
                <p className="text-[#9ca3af] text-xs uppercase tracking-wide">Equity Multiple</p>
              </div>
            </div>
            <p className="text-[#9ca3af] text-sm">
              Typical projects have a lifecycle of 2-5 years. Despite the long-term nature, we aim to distribute returns quarterly, subject to cash flow availability. Investors realize returns through ongoing distributions, capital appreciation upon sale, and JV profit splits.
            </p>
          </div>

          {/* Important Information */}
          <div className="bg-[#0f172a] rounded-lg p-8 border border-[#334155]">
            <h2 className="text-xl font-bold mb-6 text-[#d1d5db] uppercase tracking-wide">Important Information for Investors</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-[#9ca3af] text-sm">
              <div>
                <h3 className="text-[#f1f5f9] font-semibold mb-2">Private Investment Structure</h3>
                <p className="mb-4">Not a public REIT or traded fund. Offerings are private, institutional-style investments requiring due diligence.</p>

                <h3 className="text-[#f1f5f9] font-semibold mb-2">Investor Qualification</h3>
                <p className="mb-4">Opportunities are typically offered to professional, accredited, and institutional investors on a deal-by-deal basis.</p>

                <h3 className="text-[#f1f5f9] font-semibold mb-2">Risk Considerations</h3>
                <p>Real estate development involves risks including market fluctuations, construction delays, and regulatory challenges.</p>
              </div>
              <div>
                <h3 className="text-[#f1f5f9] font-semibold mb-2">Legal & Regulatory</h3>
                <p className="mb-4">Investors are encouraged to review all offering documents (OM/PPM) with advisors prior to committing capital.</p>

                <h3 className="text-[#f1f5f9] font-semibold mb-2">Security & Protection</h3>
                <ul className="list-disc list-inside space-y-1">
                  <li>Strict adherence to U.S. regulatory standards</li>
                  <li>Bank-grade encryption & 2FA</li>
                  <li>Dedicated Account Officers</li>
                </ul>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-[#1e293b] py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-6">Ready to Learn More?</h2>
          <p className="text-[#9ca3af] text-lg mb-8 max-w-2xl mx-auto">
            Connect with our team to discuss how Brickstone Capital can help build your financial future.
          </p>
          <a href="/consultation" className="bg-[#dc2626] text-white px-8 py-3 rounded-full text-lg font-semibold hover:bg-[#991b1b] transition-all hover:shadow-lg flex items-center justify-center gap-2 mx-auto group">
            Schedule a Consultation <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#334155] py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <p className="text-[#dc2626] font-bold mb-4">Brickstone Capital</p>
              <p className="text-[#9ca3af] text-sm">Building financial foundations with expertise and transparency.</p>
            </div>
            <div>
              <p className="text-[#f1f5f9] font-semibold mb-4 text-sm uppercase tracking-wide">Company</p>
              <ul className="space-y-2 text-[#9ca3af] text-sm">
                <li><a href="/" className="hover:text-[#f1f5f9] transition-colors">Home</a></li>
                <li><a href="/expertise" className="hover:text-[#f1f5f9] transition-colors">Expertise</a></li>
                <li><a href="/about" className="hover:text-[#f1f5f9] transition-colors">About</a></li>
              </ul>
            </div>
            <div>
              <p className="text-[#f1f5f9] font-semibold mb-4 text-sm uppercase tracking-wide">Services</p>
              <ul className="space-y-2 text-[#9ca3af] text-sm">
                <li>Asset Management</li>
                <li>Private Equity</li>
                <li>Structured Finance</li>
              </ul>
            </div>
            <div>
              <p className="text-[#f1f5f9] font-semibold mb-4 text-sm uppercase tracking-wide">Contact</p>
              <p className="text-[#9ca3af] text-sm">Miami, FL</p>
              <p className="text-[#9ca3af] text-sm">info@brickstone.capital</p>
            </div>
          </div>
          <div className="border-t border-[#334155] pt-8 flex flex-col sm:flex-row justify-between items-center">
            <p className="text-[#9ca3af] text-sm mb-4 sm:mb-0">© 2024 Brickstone Capital. All rights reserved.</p>
            <p className="text-[#9ca3af] text-sm">Institutional Trust • Data-Driven Strategy • Transparent Investing</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
