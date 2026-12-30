import React, { useState } from 'react';
import { Mail, MessageSquare, Send, CheckCircle2, Phone, MapPin } from 'lucide-react';
import { useToast } from '../../contexts/ToastContext';

export const ContactPage: React.FC = () => {
  const { success } = useToast();
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: 'General Skincare Inquiry',
    message: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    success("Thank you! Your message has been routed to our wellness intelligence team.");
  };

  return (
    <div className="min-h-screen bg-transparent py-12 sm:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-12">
        <div className="text-center space-y-3">
          <span className="text-xs font-bold text-sage-600 uppercase tracking-widest">
            Reach Our Team
          </span>
          <h1 className="font-heading font-bold text-3xl sm:text-5xl text-charcoal-900 tracking-tight">
            Contact & Dermatological Inquiries
          </h1>
          <p className="text-sm sm:text-base text-charcoal-700/70 max-w-lg mx-auto leading-relaxed">
            Have questions about our formulation engine, institutional partnerships, or platform integrations?
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Contact Details */}
          <div className="md:col-span-5 p-6 rounded-3xl bg-charcoal-900 text-cream-100 shadow-card space-y-6">
            <h3 className="font-heading font-semibold text-xl text-white">Direct Channels</h3>
            <p className="text-xs text-cream-200/70 leading-relaxed">
              We respond to scientific inquiries, feedback, and enterprise integration requests within 24 business hours.
            </p>

            <div className="space-y-4 text-xs">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-charcoal-800 flex items-center justify-center text-sage-400">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-charcoal-700/60 font-semibold">Clinical Support</p>
                  <p className="text-white font-medium">clinical@skincare.ai</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-charcoal-800 flex items-center justify-center text-sage-400">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-charcoal-700/60 font-semibold">Toll-Free Support</p>
                  <p className="text-white font-medium">+1 (800) 555-SKIN-AI</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-charcoal-800 flex items-center justify-center text-sage-400">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-charcoal-700/60 font-semibold">Research Headquarters</p>
                  <p className="text-white font-medium">550 Mission St, San Francisco, CA</p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="md:col-span-7 p-6 sm:p-8 rounded-3xl bg-white border border-cream-300 shadow-card">
            {submitted ? (
              <div className="text-center py-12 space-y-3">
                <div className="w-12 h-12 rounded-full bg-sage-50 text-sage-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="font-heading font-semibold text-lg text-charcoal-900">Message Dispatched</h3>
                <p className="text-xs text-charcoal-700/70 max-w-sm mx-auto">
                  Our clinical coordinators will review your submission and reply via {formData.email || 'email'}.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="mt-4 px-4 py-2 rounded-xl bg-cream-200 text-xs font-semibold text-charcoal-800 hover:bg-cream-300"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-charcoal-800 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Elena Rostova"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-sage-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-charcoal-800 mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="elena@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-sage-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-charcoal-800 mb-1">Inquiry Topic</label>
                  <select
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-sage-400"
                  >
                    <option value="General Skincare Inquiry">General Skincare Inquiry</option>
                    <option value="AI Model & Research Consultation">AI Model & Research Consultation</option>
                    <option value="Dermatology Collaboration">Dermatology Collaboration</option>
                    <option value="Bug or Recommendation Feedback">Bug or Recommendation Feedback</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-charcoal-800 mb-1">Message</label>
                  <textarea
                    required
                    rows={4}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Describe your inquiry or feedback..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-sage-400"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-charcoal-900 text-cream-100 text-xs font-semibold hover:bg-charcoal-800 hover-lift shadow-soft transition-all flex items-center justify-center gap-2"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Transmit Inquiry</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
