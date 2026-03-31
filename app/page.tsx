'use client';

import { useState, useRef } from 'react';
import { ChevronDown, Menu, X, ArrowRight, Phone, Mail, Instagram, Linkedin, Facebook, Twitter, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function LandingPage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  
  // Contact Form State
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        toast.success('Message sent! We\'ll get back to you shortly.');
        setFormData({ name: '', email: '', message: '' });
      } else {
        toast.error('Failed to send message. Please try again.');
      }
    } catch (error) {
      toast.error('An error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full bg-[#0f172a] text-[#f1f5f9]">
      {/* Navigation Bar */}
      <nav className="fixed top-0 w-full bg-[#0f172a]/80 backdrop-blur-md border-b border-[#334155] z-50">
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

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-[#0f172a] to-[#1e293b]">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6">
            Building Financial Foundations with <span className="text-[#dc2626]">Brickstone Capital</span>
          </h1>
          <p className="text-lg sm:text-xl text-[#9ca3af] mb-8 max-w-2xl mx-auto">
            Your trusted partner in asset management, private equity, and structured finance solutions.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="/expertise" className="bg-white text-[#0f172a] px-8 py-3 rounded-full text-lg font-semibold hover:bg-[#f1f5f9] transition-all hover:shadow-xl flex items-center justify-center gap-2 group">
              Discover Our Expertise <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </a>
            <a href="/how-to-invest" className="border-2 border-white text-white px-8 py-3 rounded-full text-lg font-semibold hover:bg-white hover:text-[#0f172a] transition-all flex items-center justify-center">
              How to Invest
            </a>
          </div>
        </div>
      </section>

      {/* Trust & Credentials Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[#0f172a]">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-center text-3xl sm:text-4xl font-bold mb-16 text-[#f1f5f9]">
            Why Partner with Brickstone Capital?
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {/* Stat Card 1 */}
            <div className="bg-[#1e293b] p-8 rounded-lg shadow-lg hover:shadow-xl transition-shadow border-t-2 border-[#dc2626]">
              <div className="text-5xl font-bold text-[#dc2626] mb-2">3+</div>
              <h3 className="text-xl font-semibold text-[#f1f5f9] mb-3">Years of Experience</h3>
              <p className="text-[#9ca3af]">Proven track record in delivering exceptional results across multiple asset classes and market conditions.</p>
            </div>

            {/* Stat Card 2 */}
            <div className="bg-[#1e293b] p-8 rounded-lg shadow-lg hover:shadow-xl transition-shadow border-t-2 border-[#dc2626]">
              <div className="text-5xl font-bold text-[#dc2626] mb-2">$5B+</div>
              <h3 className="text-xl font-semibold text-[#f1f5f9] mb-3">Assets Under Management</h3>
              <p className="text-[#9ca3af]">Managing substantial capital for institutional and private investors worldwide with transparency and precision.</p>
            </div>

            {/* Stat Card 3 */}
            <div className="bg-[#1e293b] p-8 rounded-lg shadow-lg hover:shadow-xl transition-shadow border-t-2 border-[#dc2626]">
              <div className="text-5xl font-bold text-[#dc2626] mb-2">99%</div>
              <h3 className="text-xl font-semibold text-[#f1f5f9] mb-3">Client Retention</h3>
              <p className="text-[#9ca3af]">Long-term partnerships built on trust, consistent performance, and dedicated client service excellence.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Expertise Section */}
      <section id="expertise" className="py-20 px-4 sm:px-6 lg:px-8 bg-[#1e293b]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-[#dc2626] font-semibold uppercase tracking-wider text-sm mb-4">WHAT WE OFFER</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#f1f5f9]">Our Key Areas of Expertise</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Service Card 1 */}
            <div className="bg-[#0f172a] p-8 rounded-lg border-t-2 border-[#dc2626] hover:shadow-xl transition-shadow">
              <div className="w-12 h-12 bg-[#dc2626] rounded-lg flex items-center justify-center mb-4">
                <span className="text-white text-xl font-bold">📈</span>
              </div>
              <h3 className="text-xl font-semibold text-[#f1f5f9] mb-3">Private Equity</h3>
              <p className="text-[#9ca3af]">Strategic investments in high-growth companies with proven management teams and strong market fundamentals.</p>
            </div>

            {/* Service Card 2 */}
            <div className="bg-[#0f172a] p-8 rounded-lg border-t-2 border-[#dc2626] hover:shadow-xl transition-shadow">
              <div className="w-12 h-12 bg-[#dc2626] rounded-lg flex items-center justify-center mb-4">
                <span className="text-white text-xl font-bold">💼</span>
              </div>
              <h3 className="text-xl font-semibold text-[#f1f5f9] mb-3">Asset Management</h3>
              <p className="text-[#9ca3af]">Comprehensive portfolio management tailored to your investment objectives and risk tolerance profile.</p>
            </div>

            {/* Service Card 3 */}
            <div className="bg-[#0f172a] p-8 rounded-lg border-t-2 border-[#dc2626] hover:shadow-xl transition-shadow">
              <div className="w-12 h-12 bg-[#dc2626] rounded-lg flex items-center justify-center mb-4">
                <span className="text-white text-xl font-bold">🏦</span>
              </div>
              <h3 className="text-xl font-semibold text-[#f1f5f9] mb-3">Structured Finance</h3>
              <p className="text-[#9ca3af]">Innovative financial solutions and structured products designed to meet complex investment needs.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Strip Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[#1e40af]">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-2xl sm:text-4xl font-bold text-white mb-4">Ready to Grow Your Portfolio?</h2>
          <p className="text-lg text-blue-100 mb-8">
            Let the experts at Brickstone Capital develop a robust strategy aligned with your long-term financial objectives.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="/get-started" className="bg-[#dc2626] text-white px-8 py-3 rounded-full font-semibold hover:bg-[#991b1b] transition-all flex items-center justify-center">
              Get Started
            </a>
            <a href="/consultation" className="border-2 border-white text-white px-8 py-3 rounded-full font-semibold hover:bg-white hover:text-[#1e40af] transition-all flex items-center justify-center">
              Schedule a Consultation
            </a>
          </div>
        </div>
      </section>

      {/* Impact Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[#0f172a]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-[#dc2626] font-semibold uppercase tracking-wider text-sm mb-4">OUR IMPACT</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#f1f5f9] mb-4">Democratizing Real Estate Investment</h2>
            <p className="text-[#9ca3af] max-w-2xl mx-auto">
              We're committed to making sophisticated investment opportunities accessible to a broader audience while maintaining the highest standards of financial integrity and transparency.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Impact Card 1 */}
            <div className="bg-[#1e293b] p-8 rounded-lg border-t-2 border-[#dc2626] hover:shadow-lg transition-shadow">
              <h3 className="text-xl font-semibold text-[#f1f5f9] mb-3">Opening Access to All</h3>
              <p className="text-[#9ca3af]">Breaking down traditional barriers to entry, enabling everyday investors to participate in institutional-quality investment opportunities.</p>
            </div>

            {/* Impact Card 2 */}
            <div className="bg-[#1e293b] p-8 rounded-lg border-t-2 border-[#dc2626] hover:shadow-lg transition-shadow">
              <h3 className="text-xl font-semibold text-[#f1f5f9] mb-3">Vetted, High-Yield Opportunities</h3>
              <p className="text-[#9ca3af]">Every investment is thoroughly evaluated by our expert team to ensure quality, viability, and alignment with our stringent due diligence standards.</p>
            </div>

            {/* Impact Card 3 */}
            <div className="bg-[#1e293b] p-8 rounded-lg border-t-2 border-[#dc2626] hover:shadow-lg transition-shadow">
              <h3 className="text-xl font-semibold text-[#f1f5f9] mb-3">Data-Driven Transparency</h3>
              <p className="text-[#9ca3af]">Real-time dashboards, detailed analytics, and comprehensive reporting provide complete visibility into your investments at all times.</p>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 px-4 sm:px-6 lg:px-8 bg-[#1e293b]">
        <div className="max-w-3xl mx-auto text-center">
          <p className="text-[#dc2626] font-semibold uppercase tracking-wider text-sm mb-4">OUR STORY</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#f1f5f9] mb-8">About Brickstone Capital Investment</h2>
          <p className="text-[#9ca3af] text-lg mb-8 leading-relaxed">
            Founded in 2023, Brickstone Capital emerged with a clear mission: to revolutionize access to premium investment opportunities through transparency, data-driven decision-making, and unwavering commitment to client success. We combine decades of collective experience with cutting-edge technology to deliver exceptional results and meaningful partnerships.
          </p>
          <a href="/about" className="inline-block border-2 border-[#dc2626] text-[#dc2626] px-8 py-3 rounded-full font-semibold hover:bg-[#dc2626] hover:text-white transition-all">
            Learn More About Our Company
          </a>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 px-4 sm:px-6 lg:px-8 bg-[#0f172a]">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-[#dc2626] font-semibold uppercase tracking-wider text-sm mb-4">GET IN TOUCH</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#f1f5f9] mb-3">Contact Brickstone Capital</h2>
            <p className="text-[#9ca3af]">Have questions? We'd love to hear from you. Send us a message and we'll respond as soon as possible.</p>
          </div>

          {/* Contact Form */}
          <div className="bg-[#1e293b] p-8 rounded-lg shadow-lg border border-[#334155]">
            <form className="space-y-6" onSubmit={handleContactSubmit}>
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-[#f1f5f9] mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  id="name"
                  required
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 bg-[#0f172a] border border-[#334155] rounded-lg text-[#f1f5f9] placeholder-[#9ca3af] focus:outline-none focus:ring-2 focus:ring-[#dc2626] transition-all"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-[#f1f5f9] mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  required
                  placeholder="john.doe@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-3 bg-[#0f172a] border border-[#334155] rounded-lg text-[#f1f5f9] placeholder-[#9ca3af] focus:outline-none focus:ring-2 focus:ring-[#dc2626] transition-all"
                />
              </div>

              <div>
                <label htmlFor="message" className="block text-sm font-medium text-[#f1f5f9] mb-2">
                  Message
                </label>
                <textarea
                  id="message"
                  required
                  rows={5}
                  placeholder="Tell us about your investment goals and how we can help..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full px-4 py-3 bg-[#0f172a] border border-[#334155] rounded-lg text-[#f1f5f9] placeholder-[#9ca3af] focus:outline-none focus:ring-2 focus:ring-[#dc2626] transition-all resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#dc2626] text-white py-3 rounded-lg font-semibold hover:bg-[#991b1b] transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    Sending...
                  </>
                ) : (
                  'Send Message'
                )}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0a0f1a] border-t border-[#334155] py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          {/* Logo and Address */}
          <div className="text-center mb-12">
            <div className="text-2xl font-bold mb-4">
              <span className="text-[#dc2626]">Brickstone</span>
              <span className="text-[#f1f5f9] ml-2">Capital</span>
            </div>
            <p className="text-[#9ca3af] mb-6">+1 (305) 359-6079 | 10800 Biscayne Blvd, 988, Miami, FL 33161</p>

            {/* Social Icons */}
            <div className="flex justify-center gap-6 mb-8">
              <a href="tel:+13053596079" className="text-[#9ca3af] hover:text-[#dc2626] transition-colors" title="+1 (305) 359-6079">
                <Phone size={20} />
              </a>
              <a href="https://www.facebook.com/share/1HWTyQjyvW/?mibextid=wwXIfr" target="_blank" rel="noopener noreferrer" className="text-[#9ca3af] hover:text-[#dc2626] transition-colors">
                <Facebook size={20} />
              </a>
              <a href="https://x.com/brickstoneusa?s=21" target="_blank" rel="noopener noreferrer" className="text-[#9ca3af] hover:text-[#dc2626] transition-colors">
                {/* Custom X Icon or Twitter */}
                <Twitter size={20} />
              </a>
              <a href="https://www.instagram.com/brickstone.capital?igsh=MTh5aWd2aThmOTV5bA%3D%3D&utm_source=qr" target="_blank" rel="noopener noreferrer" className="text-[#9ca3af] hover:text-[#dc2626] transition-colors">
                <Instagram size={20} />
              </a>
              <a href="https://www.linkedin.com/company/brickstone-capital/" target="_blank" rel="noopener noreferrer" className="text-[#9ca3af] hover:text-[#dc2626] transition-colors">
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
              © 2022 Brickstone Capital. All rights reserved. | Building on solid foundations.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
