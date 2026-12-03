import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, MapPin, MessageSquare, Star } from 'lucide-react';
import { RevealOnScroll } from '../components/RevealOnScroll';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { STITCH_IMAGES } from '../data/images';
import { SITE_CONFIG } from '../data/siteConfig';

export const ContactPage: React.FC = () => {
  const { siteSettings, submitContactMessage } = useApp();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    const nextErrors: Record<string, string> = {};
    if (name.trim().length < 2) nextErrors.name = 'Please enter your name.';
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (message.trim().length < 5) {
      nextErrors.message = 'Please enter your message.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) {
      setSending(true);
      try {
        await submitContactMessage({ name, phone, email, subject, message });
        setSubmitted(true);
      } catch (err) {
        setSubmitError(
          err instanceof Error ? err.message : 'Unable to send message right now. Please try WhatsApp.'
        );
      } finally {
        setSending(false);
      }
    }
  };

  return (
    <div className="bg-[#FAFCF8] min-h-screen">
      {/* Dark Sunset Mountain Hero Banner */}
      <section className="relative overflow-hidden bg-[#1b1a14] text-white py-16 sm:py-24 px-4">
        <div className="absolute inset-0 pointer-events-none select-none" aria-hidden="true">
          <SafeImage
            src={STITCH_IMAGES.serviceTaif}
            alt=""
            className="w-full h-full object-cover opacity-55 blur-[1.5px] scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#06291e]/90 via-[#0d271c]/70 to-black/60" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto">
          <div className="animate-hero-in text-xs font-semibold text-gray-300 mb-3 flex items-center gap-2">
            <Link to="/" className="hover:text-[#F39A35] transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-[#F39A35]">Contact</span>
          </div>
          <h1 className="animate-hero-in-delay text-3xl sm:text-5xl font-extrabold text-white mb-3">
            Contact Us
          </h1>
          <p className="animate-hero-in-delay-2 text-sm sm:text-base text-gray-200 max-w-xl leading-relaxed">
            Questions about a ride or need a custom trip? Message us, call us or send the form below.
          </p>
        </div>
      </section>

      {/* Main Content Container */}
      <section className="py-14 sm:py-16 px-4 max-w-5xl mx-auto space-y-8">
        {/* Top 3 Contact Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <RevealOnScroll delayMs={0}>
            <div className="group h-full bg-white rounded-2xl border border-gray-200/80 p-6 shadow-xs hover:shadow-xl hover:-translate-y-1.5 hover:border-[#F39A35]/40 transition-all duration-300">
              <div className="w-9 h-9 rounded-xl bg-amber-50 group-hover:bg-[#F39A35]/15 flex items-center justify-center mb-4 transition-colors">
                <MapPin className="w-4 h-4 text-[#F39A35]" />
              </div>
              <h2 className="text-sm font-extrabold text-[#032F27] mb-2">Office location</h2>
              <p className="text-xs text-gray-700 font-semibold mb-1.5">{siteSettings.brandName}</p>
              <p className="text-xs text-gray-500 leading-relaxed mb-3">
                {siteSettings.addressLine}
              </p>
              <a
                href={SITE_CONFIG.contact.mapsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-[#064B3B] hover:text-[#F39A35] transition-colors inline-block"
              >
                Open in Google Maps
              </a>
            </div>
          </RevealOnScroll>

          <RevealOnScroll delayMs={70}>
            <div className="group h-full bg-white rounded-2xl border border-gray-200/80 p-6 shadow-xs hover:shadow-xl hover:-translate-y-1.5 hover:border-[#F39A35]/40 transition-all duration-300">
              <div className="w-9 h-9 rounded-xl bg-amber-50 group-hover:bg-[#F39A35]/15 flex items-center justify-center mb-4 transition-colors">
                <MessageSquare className="w-4 h-4 text-[#F39A35]" />
              </div>
              <h2 className="text-sm font-extrabold text-[#032F27] mb-2">Call or WhatsApp</h2>
              <a
                href={siteSettings.phoneHref}
                className="text-xs font-bold text-[#032F27] hover:text-[#F39A35] block mb-2 transition-colors"
              >
                {siteSettings.phoneShort}
              </a>
              <a
                href={siteSettings.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-medium text-gray-500 hover:text-[#25D366] transition-colors inline-block"
              >
                Message on WhatsApp
              </a>
            </div>
          </RevealOnScroll>

          <RevealOnScroll delayMs={140}>
            <div className="group h-full bg-white rounded-2xl border border-gray-200/80 p-6 shadow-xs hover:shadow-xl hover:-translate-y-1.5 hover:border-[#F39A35]/40 transition-all duration-300">
              <div className="w-9 h-9 rounded-xl bg-amber-50 group-hover:bg-[#F39A35]/15 flex items-center justify-center mb-4 transition-colors">
                <Star className="w-4 h-4 text-[#F39A35]" />
              </div>
              <h2 className="text-sm font-extrabold text-[#032F27] mb-2">Email address</h2>
              <a
                href={siteSettings.emailHref}
                className="text-xs font-bold text-[#032F27] hover:text-[#F39A35] break-all transition-colors"
              >
                {siteSettings.email}
              </a>
            </div>
          </RevealOnScroll>
        </div>

        {/* Embedded Makkah Google Map */}
        <RevealOnScroll delayMs={80}>
          <div className="relative rounded-2xl overflow-hidden border border-gray-200 shadow-sm bg-gray-100 h-72 sm:h-80">
            <iframe
              title="Sarmad Cabs Makkah Office Location"
              src="https://maps.google.com/maps?q=MBPA4101+Az+Zahir+Makkah+24222+Saudi+Arabia&t=&z=15&ie=UTF8&iwloc=&output=embed"
              className="w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
            <div className="hidden sm:block absolute top-3 left-3 bg-white/95 backdrop-blur-sm rounded-xl p-3 shadow-md border border-gray-100 max-w-[230px]">
              <div className="text-[11px] font-extrabold text-[#032F27]">MBPA4101</div>
              <div className="text-[10px] text-gray-500 leading-snug mt-0.5 mb-2">
                {siteSettings.addressLine}
              </div>
              <a
                href={SITE_CONFIG.contact.mapsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 bg-[#1A73E8] hover:bg-[#1557b0] text-white text-[10px] font-bold px-2.5 py-1 rounded-full transition"
              >
                Open in Maps
              </a>
            </div>
          </div>
        </RevealOnScroll>

        {/* Send Us A Message Split */}
        <div className="pt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <RevealOnScroll direction="left" className="lg:col-span-5">
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#F39A35] block mb-2">
              SEND US A MESSAGE
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#032F27] mb-3 leading-tight">
              We would love to hear from you
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">
              Fill in the form and we will get back to you. For a faster reply on bookings, message us on WhatsApp.
            </p>
          </RevealOnScroll>

          <RevealOnScroll direction="right" className="lg:col-span-7">
            <div className="bg-white rounded-3xl border border-gray-200/80 p-6 sm:p-8 shadow-sm hover:shadow-lg transition-shadow duration-300">
              {submitted ? (
                <div className="py-10 text-center">
                  <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-extrabold text-[#064B3B] mb-2">
                    Message Received
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-600 max-w-md mx-auto mb-6">
                    Thank you, {name}. Our team will get back to you shortly, or reach us directly on WhatsApp for urgent pickup updates.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setName('');
                      setPhone('');
                      setEmail('');
                      setSubject('');
                      setMessage('');
                    }}
                    className="bg-[#F39A35] hover:bg-[#df8724] text-white font-bold text-xs px-6 py-2.5 rounded-full transition cursor-pointer"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-bold text-gray-700 mb-1.5">
                        Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full rounded-xl border border-gray-200 py-2.5 px-3.5 text-sm focus:border-[#064B3B] focus:outline-none"
                      />
                      {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name}</p>}
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-gray-700 mb-1.5">
                        Phone / WhatsApp
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+966 5X XXX XXXX"
                        className="w-full rounded-xl border border-gray-200 py-2.5 px-3.5 text-sm focus:border-[#064B3B] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-gray-700 mb-1.5">
                        Email
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full rounded-xl border border-gray-200 py-2.5 px-3.5 text-sm focus:border-[#064B3B] focus:outline-none"
                      />
                      {errors.email && (
                        <p className="text-xs text-red-600 mt-1">{errors.email}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-gray-700 mb-1.5">
                        Subject
                      </label>
                      <input
                        type="text"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        className="w-full rounded-xl border border-gray-200 py-2.5 px-3.5 text-sm focus:border-[#064B3B] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 mb-1.5">
                      Message <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full rounded-xl border border-gray-200 py-2.5 px-3.5 text-sm focus:border-[#064B3B] focus:outline-none"
                    />
                    {errors.message && (
                      <p className="text-xs text-red-600 mt-1">{errors.message}</p>
                    )}
                  </div>

                  {submitError && (
                    <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-xs font-semibold">
                      {submitError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={sending}
                    className="bg-[#F39A35] hover:bg-[#df8724] disabled:opacity-60 text-white font-bold text-xs sm:text-sm py-3 px-7 rounded-full shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                  >
                    {sending ? 'Sending...' : 'Send message'}
                  </button>
                </form>
              )}
            </div>
          </RevealOnScroll>
        </div>
      </section>
    </div>
  );
};
