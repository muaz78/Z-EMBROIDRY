import React, { useState } from 'react';
import { Mail, Phone, MapPin, MessageCircle, Clock, CheckCircle2 } from 'lucide-react';

export const ContactPage: React.FC = () => {
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('General Inquiry');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      
      {/* Header */}
      <div className="text-center space-y-3 bg-[#1E1714] text-[#FAF8F5] p-10 sm:p-16 rounded-xl border border-[#D4AF37]/30 shadow-xl">
        <span className="text-[10px] uppercase font-bold tracking-widest text-[#D4AF37]">
          Connect with Our Atelier
        </span>
        <h1 className="text-3xl sm:text-5xl font-serif">Get in Touch with Z Embroidery</h1>
        <p className="text-xs sm:text-sm text-[#C2B2A3] max-w-xl mx-auto">
          Whether you need assistance with an existing order, bespoke bridal consultation, or wholesale inquiries, our team is at your service.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* Contact Info Cards */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white p-6 rounded-lg border border-[#E8D8CE] space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#2C221E] border-b border-[#E8D8CE] pb-3">
              Studio & Atelier Information
            </h3>

            <div className="space-y-4 text-xs text-[#68584E]">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#8C6D58] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-[#2C221E]">Atelier Headquarters:</p>
                  <p>Plot 14, Shahpur Jat, Fashion Handloom Village,</p>
                  <p>Near Hauz Khas, New Delhi - 110049, India</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#8C6D58]" />
                <div>
                  <p className="font-bold text-[#2C221E]">Phone / Consultation Hotline:</p>
                  <p>+91 98765 43210 / +91 11 2649 0000</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#8C6D58]" />
                <div>
                  <p className="font-bold text-[#2C221E]">Email Address:</p>
                  <p>concierge@zembroidery.com</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Clock className="w-4 h-4 text-[#8C6D58]" />
                <div>
                  <p className="font-bold text-[#2C221E]">Studio Working Hours:</p>
                  <p>Monday - Saturday: 10:00 AM - 7:00 PM IST</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-[#F4EFEA] p-6 rounded-lg border border-[#E8D8CE] space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#2C221E]">
              Instant WhatsApp Support
            </h4>
            <p className="text-xs text-[#68584E]">
              Chat directly with our master design consultant on WhatsApp for instant motif references and fabric swatch photos.
            </p>
            <a
              href="https://wa.me/919876543210?text=Hello%20Z%20Embroidery,%20I%20have%20an%20inquiry%20regarding%20custom%20handwork"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-green-700 hover:bg-green-800 text-white text-xs font-bold uppercase tracking-wider rounded transition-colors"
            >
              <MessageCircle className="w-4 h-4" /> Open WhatsApp Chat
            </a>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-lg border border-[#E8D8CE] shadow-sm space-y-6">
          <h2 className="text-lg font-serif text-[#2C221E] border-b border-[#E8D8CE] pb-3">
            Send Us a Message
          </h2>

          {submitted ? (
            <div className="p-8 text-center space-y-3 bg-[#FAF8F5] rounded border border-[#E8D8CE]">
              <CheckCircle2 className="w-12 h-12 text-green-700 mx-auto" />
              <h3 className="text-lg font-serif text-[#2C221E]">Thank You for Writing to Us</h3>
              <p className="text-xs text-[#68584E]">
                We have received your message. Our concierge team will respond to <strong>{email}</strong> within 12 business hours.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase font-bold text-[#8C6D58] mb-1">Your Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Meera Kapoor"
                    className="w-full px-3 py-2 text-xs bg-[#FAF8F5] border border-[#D8C3B5] rounded text-[#2C221E]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase font-bold text-[#8C6D58] mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. meera@example.com"
                    className="w-full px-3 py-2 text-xs bg-[#FAF8F5] border border-[#D8C3B5] rounded text-[#2C221E]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase font-bold text-[#8C6D58] mb-1">Inquiry Subject</label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#FAF8F5] border border-[#D8C3B5] rounded text-[#2C221E]"
                >
                  <option value="Custom Order Query">Custom Order / Bespoke Bridal Query</option>
                  <option value="Existing Order Status">Existing Order Status</option>
                  <option value="Wholesale / B2B">Wholesale & Export Inquiry</option>
                  <option value="General Inquiry">General Inquiry</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] uppercase font-bold text-[#8C6D58] mb-1">Message *</label>
                <textarea
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can our master craftsmen assist you today?"
                  className="w-full p-3 text-xs bg-[#FAF8F5] border border-[#D8C3B5] rounded text-[#2C221E]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#2C221E] hover:bg-[#8C6D58] text-white text-xs font-bold uppercase tracking-widest rounded shadow transition-all"
              >
                Send Message
              </button>
            </form>
          )}
        </div>

      </div>

    </div>
  );
};
