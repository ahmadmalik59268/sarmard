import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUp,
  ChevronRight,
  HelpCircle,
  Mail,
  Menu,
  MessageCircle,
  Phone,
  ShoppingCart,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SITE_CONFIG } from '../data/siteConfig';
import { CartDrawer } from './CartDrawer';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Us' },
  { to: '/services', label: 'Services' },
  { to: '/booking', label: 'Book A Ride' },
  { to: '/ziyarat', label: 'Ziyarat Tours' },
  { to: '/contact', label: 'Contact' },
];

export const SarmadLogoMark: React.FC<{ className?: string }> = ({
  className = 'w-11 h-10',
}) => (
  <svg
    viewBox="0 0 88 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Orange Map Pin with Kaaba silhouette */}
    <path
      d="M22 4C12.611 4 5 11.611 5 21c0 12.1 17 28 17 28s17-15.9 17-28c0-9.389-7.611-17-17-17z"
      fill="#F39A35"
    />
    <rect x="14" y="13" width="16" height="15" rx="1.5" fill="#032F27" />
    <rect x="14" y="17" width="16" height="2.2" fill="#F39A35" />
    {/* Green Mosque Dome & Minaret */}
    <path d="M52 29c0-5.5 4.2-10 9.5-10S71 23.5 71 29H52z" fill="#064B3B" />
    <rect x="60.6" y="14" width="1.8" height="5" fill="#064B3B" />
    <rect x="74" y="13" width="3.5" height="23" rx="1" fill="#064B3B" />
    <path d="M73.5 13l2.25-5 2.25 5h-4.5z" fill="#064B3B" />
    {/* Curved Green Road & Car Silhouette */}
    <path d="M12 53c15-10 34-14 55-12-18 4-36 10-48 18H12v-6z" fill="#064B3B" />
    <path d="M46 44h16l3 5.5H43L46 44z" fill="#032F27" />
    <circle cx="47.5" cy="50.5" r="2" fill="#F39A35" />
    <circle cx="60.5" cy="50.5" r="2" fill="#F39A35" />
  </svg>
);

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    currency,
    setCurrency,
    cartItems,
    setIsCartOpen,
    siteSettings,
  } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileMenuOpen(false);
    if (location.hash) {
      const targetId = location.hash.replace('#', '');
      window.setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 60);
      return;
    }
    window.scrollTo(0, 0);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const onScroll = () => {
      setShowScrollTop(window.scrollY > 360);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Dedicated standalone operations page for /admin — isolated from public storefront navigation
  if (location.pathname.startsWith('/admin')) {
    return (
      <div className="min-h-screen bg-[#F4F8F5] text-gray-800">
        <main className="w-full">{children}</main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFCF8] text-gray-800">
      {/* Top Notification & Utility Bar — zero Admin links exposed */}
      <div className="w-full bg-[#032F27] text-gray-200 text-xs py-2 px-4 border-b border-emerald-900/40">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-2">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <a
              href={siteSettings.phoneHref}
              className="flex items-center gap-1.5 hover:text-[#F39A35] transition-colors whitespace-nowrap font-semibold"
            >
              <Phone className="w-3.5 h-3.5 text-emerald-300" />
              <span>{siteSettings.phoneShort}</span>
            </a>
            <span className="hidden sm:inline text-emerald-800" aria-hidden="true">
              |
            </span>
            <a
              href={siteSettings.emailHref}
              className="hidden sm:flex items-center gap-1.5 hover:text-[#F39A35] transition-colors whitespace-nowrap"
            >
              <Mail className="w-3.5 h-3.5 text-emerald-300" />
              <span>{siteSettings.email}</span>
            </a>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 ml-auto">
            <span className="hidden md:inline-block text-emerald-100/90 font-medium whitespace-nowrap">
              Jeddah Airport · Makkah · Madinah · Taif · Badr
            </span>

            <span className="hidden md:inline text-emerald-800" aria-hidden="true">
              |
            </span>

            {/* SAR / USD Switcher */}
            <div
              className="inline-flex items-center rounded-md bg-emerald-950/80 p-0.5 border border-emerald-800/60"
              role="group"
              aria-label="Currency selector"
            >
              <button
                type="button"
                onClick={() => setCurrency('SAR')}
                className={`px-2 py-0.5 rounded text-[11px] font-bold transition cursor-pointer ${
                  currency === 'SAR'
                    ? 'bg-[#F39A35] text-white'
                    : 'text-gray-300 hover:text-white'
                }`}
              >
                SAR
              </button>
              <button
                type="button"
                onClick={() => setCurrency('USD')}
                className={`px-2 py-0.5 rounded text-[11px] font-bold transition cursor-pointer ${
                  currency === 'USD'
                    ? 'bg-[#F39A35] text-white'
                    : 'text-gray-300 hover:text-white'
                }`}
              >
                USD
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Sticky Navigation */}
      <header className="w-full bg-white/95 backdrop-blur-md border-b border-gray-100 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
            <SarmadLogoMark className="w-12 h-9 sm:w-14 sm:h-10 transition-transform duration-300 group-hover:scale-105" />
            <div className="flex flex-col">
              <span className="text-lg sm:text-xl font-extrabold tracking-tight text-[#064B3B] leading-none uppercase whitespace-nowrap">
                Sarmad <span className="text-[#F39A35]">Cabs</span>
              </span>
              <span className="text-[9px] sm:text-[10px] text-[#064B3B]/80 font-bold tracking-[0.14em] uppercase whitespace-nowrap mt-0.5">
                {siteSettings.brandTagline}
              </span>
            </div>
          </Link>

          {/* Desktop 6 Primary Navigation Links */}
          <nav
            className="hidden lg:flex items-center gap-7 xl:gap-9 text-[13px] font-semibold text-[#064B3B]"
            aria-label="Primary navigation"
          >
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `relative py-1 whitespace-nowrap shrink-0 transition-colors duration-200 ${
                    isActive
                      ? 'text-[#F39A35] font-bold'
                      : 'text-[#064B3B] hover:text-[#F39A35]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{link.label}</span>
                    {isActive && (
                      <span className="absolute left-0 right-0 -bottom-1 h-0.5 bg-[#F39A35] rounded-full" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Action Buttons & Mobile Menu Trigger */}
          <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label="Open ride cart"
              className="relative w-10 h-10 rounded-full border border-gray-200 text-gray-700 hover:text-[#064B3B] hover:border-[#064B3B]/40 hover:bg-gray-50 transition-all duration-200 flex items-center justify-center cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" />
              {cartItems.length > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#F39A35] text-white text-[10px] font-extrabold flex items-center justify-center tabular-nums shadow">
                  {cartItems.length}
                </span>
              )}
            </button>

            <Link
              to="/booking"
              className="bg-[#F39A35] hover:bg-[#df8724] text-white text-xs sm:text-sm font-bold py-2.5 px-4 sm:px-5 rounded-full shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex items-center gap-1.5 whitespace-nowrap group"
            >
              <span>Book Now</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="lg:hidden p-2 rounded-lg border border-gray-200 text-[#064B3B] hover:bg-gray-50 transition cursor-pointer min-w-[40px] min-h-[40px] flex items-center justify-center"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Slide-Down Navigation Drawer (NO admin links) */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-gray-100 shadow-xl px-4 py-5 space-y-4 max-h-[82vh] overflow-y-auto animate-panel-in">
            <nav className="grid grid-cols-1 gap-1" aria-label="Mobile navigation">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  className={({ isActive }) =>
                    `px-4 py-3 rounded-xl text-sm font-semibold flex items-center justify-between transition ${
                      isActive
                        ? 'bg-[#EBF5F0] text-[#064B3B] font-bold'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`
                  }
                >
                  <span>{link.label}</span>
                  <ArrowRight className="w-4 h-4 text-[#F39A35]" />
                </NavLink>
              ))}
            </nav>

            <div className="pt-3 border-t border-gray-100">
              <Link
                to="/faq"
                className="w-full px-4 py-2.5 rounded-xl bg-gray-50 text-gray-700 text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <HelpCircle className="w-4 h-4 text-[#064B3B]" />
                <span>Frequently Asked Questions</span>
              </Link>
            </div>

            <div className="pt-3 border-t border-gray-100 text-xs text-gray-500 space-y-1">
              <div>Phone: {siteSettings.phoneShort}</div>
              <div>Email: {siteSettings.email}</div>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Main Dark-Green Footer matching screenshots — ZERO Admin links */}
      <footer className="bg-[#052318] text-gray-300 pt-16 pb-8 border-t border-emerald-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
            {/* Brand Intro with White Logo Card */}
            <div className="lg:col-span-4">
              <Link
                to="/"
                className="inline-flex items-center gap-2.5 bg-white rounded-2xl px-4 py-2.5 shadow-md mb-5 hover:scale-[1.02] transition-transform duration-200"
              >
                <SarmadLogoMark className="w-11 h-8" />
                <div className="flex flex-col">
                  <span className="text-lg font-extrabold tracking-tight text-[#064B3B] leading-none uppercase">
                    Sarmad <span className="text-[#F39A35]">Cabs</span>
                  </span>
                  <span className="text-[9px] text-[#064B3B]/80 font-bold tracking-[0.14em] uppercase mt-0.5">
                    {siteSettings.brandTagline}
                  </span>
                </div>
              </Link>
              <p className="text-xs text-gray-300/90 leading-relaxed mb-6 max-w-xs">
                Private taxi and transfer service for Jeddah Airport, Makkah, Madinah, Taif and the Badr ziyarat route. Clean, comfortable modern cars, booked in advance.
              </p>
              <a
                href={siteSettings.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#1fb857] text-white text-xs font-bold py-2.5 px-5 rounded-full transition-all duration-200 shadow hover:-translate-y-0.5"
              >
                <span>Book on WhatsApp</span>
              </a>
            </div>

            {/* COMPANY Column */}
            <div className="lg:col-span-2">
              <h4 className="text-white text-[11px] font-bold uppercase tracking-widest mb-4">
                Company
              </h4>
              <ul className="space-y-2.5 text-xs text-gray-300/90">
                {[
                  { to: '/', label: 'Home' },
                  { to: '/about', label: 'About Us' },
                  { to: '/services', label: 'Services' },
                  { to: '/booking', label: 'Book A Ride' },
                  { to: '/booking#track-booking', label: 'Track Booking' },
                  { to: '/ziyarat', label: 'Ziyarat Tours' },
                  { to: '/contact', label: 'Contact' },
                ].map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="inline-flex items-center gap-1.5 hover:text-[#F39A35] transition-colors group"
                    >
                      <ChevronRight className="w-3 h-3 text-[#F39A35] group-hover:translate-x-0.5 transition-transform" />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* SERVICES Column */}
            <div className="lg:col-span-3">
              <h4 className="text-white text-[11px] font-bold uppercase tracking-widest mb-4">
                Services
              </h4>
              <ul className="space-y-2.5 text-xs text-gray-300/90">
                {[
                  { to: '/airport-transfer', label: 'Jeddah Airport Transfers' },
                  { to: '/intercity', label: 'Makkah and Madinah Transfers' },
                  { to: '/services', label: 'Hotel, Train Station and City Rides' },
                  { to: '/ziyarat', label: 'Taif Ziyarat' },
                  { to: '/ziyarat', label: 'Badr Ziyarat Route' },
                ].map((item) => (
                  <li key={item.label}>
                    <Link
                      to={item.to}
                      className="inline-flex items-center gap-1.5 hover:text-[#F39A35] transition-colors group"
                    >
                      <ChevronRight className="w-3 h-3 text-[#F39A35] group-hover:translate-x-0.5 transition-transform" />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* GET IN TOUCH Column */}
            <div className="lg:col-span-3">
              <h4 className="text-white text-[11px] font-bold uppercase tracking-widest mb-4">
                Get In Touch
              </h4>
              <div className="space-y-3 text-xs text-gray-300/90">
                <div>
                  <span className="block text-[10px] text-gray-400 uppercase font-semibold tracking-wider">
                    Call or WhatsApp
                  </span>
                  <a
                    href={siteSettings.phoneHref}
                    className="text-white hover:text-[#F39A35] font-bold transition"
                  >
                    {siteSettings.phoneShort}
                  </a>
                </div>
                <div>
                  <span className="block text-[10px] text-gray-400 uppercase font-semibold tracking-wider">
                    Email
                  </span>
                  <a
                    href={siteSettings.emailHref}
                    className="text-white hover:text-[#F39A35] transition break-all font-medium"
                  >
                    {siteSettings.email}
                  </a>
                </div>
                <div>
                  <span className="block text-[10px] text-gray-400 uppercase font-semibold tracking-wider">
                    Address
                  </span>
                  <p className="text-gray-200 mt-0.5 leading-relaxed">{siteSettings.addressLine}</p>
                  <a
                    href={SITE_CONFIG.contact.mapsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block mt-1 text-[#F39A35] hover:underline font-semibold text-[11px]"
                  >
                    View on Google Maps
                  </a>
                </div>

                {/* Follow Us */}
                <div className="pt-1">
                  <span className="block text-[10px] text-gray-400 uppercase font-semibold tracking-wider mb-2">
                    Follow Us
                  </span>
                  <div className="flex items-center space-x-2.5">
                    <Link
                      to="/contact"
                      aria-label="Facebook"
                      className="w-8 h-8 rounded-full border border-white/15 bg-white/5 hover:bg-[#F39A35] hover:border-[#F39A35] flex items-center justify-center text-gray-200 hover:text-white transition-all duration-200 text-xs font-bold"
                    >
                      f
                    </Link>
                    <Link
                      to="/contact"
                      aria-label="TikTok"
                      className="w-8 h-8 rounded-full border border-white/15 bg-white/5 hover:bg-[#F39A35] hover:border-[#F39A35] flex items-center justify-center text-gray-200 hover:text-white transition-all duration-200"
                    >
                      <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                      </svg>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Copyright & Policy Links */}
          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-gray-400 gap-4">
            <div>© 2026 {siteSettings.brandName}. All rights reserved.</div>
            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
              <Link className="hover:text-white transition" to="/faq">
                Terms &amp; Conditions
              </Link>
              <Link className="hover:text-white transition" to="/about">
                Privacy Policy
              </Link>
              <Link className="hover:text-white transition" to="/faq">
                Refund &amp; Cancellation Policy
              </Link>
              <Link className="hover:text-white transition" to="/contact">
                Photo credits
              </Link>
            </div>
          </div>
        </div>
      </footer>

      {/* Cart Slide-Over Drawer */}
      <CartDrawer />

      {/* Floating Scroll-to-Top + WhatsApp Action Cluster */}
      <aside aria-label="Quick Actions" className="fixed bottom-5 right-5 z-30 flex flex-col items-center gap-3">
        {showScrollTop && (
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Scroll back to top"
            className="animate-panel-in w-10 h-10 bg-white hover:bg-gray-50 text-[#064B3B] border border-gray-200 rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-all duration-200 cursor-pointer"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        )}
        <a
          href={siteSettings.whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          className="animate-float-gentle w-12 h-12 sm:w-14 sm:h-14 bg-[#25D366] hover:bg-[#20ba59] text-white rounded-full flex items-center justify-center shadow-2xl hover:scale-110 transition-transform duration-200"
        >
          <MessageCircle className="w-6 h-6 sm:w-7 sm:h-7" />
        </a>
      </aside>
    </div>
  );
};
