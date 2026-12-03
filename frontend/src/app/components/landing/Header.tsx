'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Menu, X, Heart, Search } from 'lucide-react';

const navLinks = [
  { label: 'الرئيسية', href: '#home' },
  { label: 'من نحن', href: '#about' },
  { label: 'الحملات', href: '#campaigns' },
  { label: 'المؤسسات', href: '#organizations' },
  { label: 'المرضى', href: '#patients' },
  { label: 'المراجعات', href: '#reviews' },
  { label: 'تواصل معنا', href: '#contact' },
];

export default function Header() {
  const [showNavbar, setShowNavbar] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [hasBackground, setHasBackground] = useState(false);
  const [openMenu, setOpenMenu] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setShowNavbar(currentScrollY < lastScrollY);
      setHasBackground(currentScrollY > 80);
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  const handleScrollTo = (id: string) => {
    const el = document.querySelector(id);
    el?.scrollIntoView({ behavior: 'smooth' });
    setOpenMenu(false);
  };

  return (
    <nav
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-500
      ${showNavbar ? 'translate-y-0' : '-translate-y-full'}
      ${
        hasBackground
          ? 'bg-white/95 backdrop-blur-2xl shadow-2xl border-b border-blue-100/30'
          : 'bg-gradient-to-b from-white/40 to-transparent backdrop-blur-sm'
      }
    `}
    >
      {/* Decorative top border */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-blue-400/50 to-transparent"></div>

      <div className="flex flex-row-reverse items-center justify-between px-4 sm:px-6 md:px-16 h-16 md:h-20">
     
    {/* Right Section - Search & CTA Buttons */}
        <div className="hidden md:flex gap-4 items-center">
          {/* Search */}
          <div className="hidden lg:flex items-center gap-2 px-4 py-2 bg-gray-100/50 rounded-full hover:bg-gray-100 transition-colors">
            <Search size={16} className="text-gray-400" />
            <input
              type="text"
              placeholder="ابحث عن حملة..."
              className="bg-transparent text-sm text-gray-700 placeholder-gray-400 focus:outline-none w-32"
            />
          </div>

          {/* Login Button */}
          <Link
            href="/pages/auth/login"
            className="px-5 py-2.5 text-gray-700 font-medium rounded-full hover:bg-gray-100 transition-all duration-200 text-sm"
          >
            دخول
          </Link>

          {/* CTA Button */}
          <Link
            href="/pages/auth/register"
            className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold rounded-full hover:shadow-xl hover:scale-105 transition-all duration-300 flex items-center gap-2 text-sm"
          >
            <Heart size={16} />
            تبرع الآن
          </Link>
        </div>
        
        {/* Desktop Navigation */}
        <ul className="hidden lg:flex gap-2">
          {navLinks.map((link) => (
            <li key={link.href}>
              <button
                onClick={() => handleScrollTo(link.href)}
                className="px-4 py-2.5 text-gray-700 font-medium rounded-full hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 hover:text-blue-600 transition-all duration-200 relative group text-sm"
              >
                {link.label}
                <span className="absolute bottom-1.5 left-0 w-0 h-0.5 bg-gradient-to-r from-blue-500 to-purple-500 group-hover:w-full transition-all duration-300 rounded-full"></span>
              </button>
            </li>
          ))}
        </ul>

    
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="flex items-center justify-center relative">
            <div className="absolute w-10 h-10 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <Heart
              className="w-8 h-8 text-blue-600 relative z-10 fill-blue-600"
              strokeWidth={1.5}
            />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-lg md:text-xl bg-gradient-to-r from-blue-700 to-purple-700 bg-clip-text text-transparent">
              منصة الأمل
            </span>
            <span className="text-xs text-gray-400 font-medium">
              حملات طبية موثوقة
            </span>
          </div>
        </Link>
        {/* Mobile Menu Button */}
        <button
          className="md:hidden text-gray-700 p-2 hover:bg-gray-100 rounded-lg transition-all"
          onClick={() => setOpenMenu(!openMenu)}
        >
          {openMenu ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Navigation */}
      <div
        className={`md:hidden overflow-hidden transition-all duration-500 ease-in-out bg-white/95 backdrop-blur-lg border-t border-blue-100/30
        ${openMenu ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}
      `}
      >
        <div className="px-4 py-6 space-y-3">
          {navLinks.map((link) => (
            <button
              key={link.href}
              onClick={() => handleScrollTo(link.href)}
              className="block w-full text-right px-4 py-3 text-gray-700 font-medium rounded-lg hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 hover:text-blue-600 transition-all duration-200 text-sm"
            >
              {link.label}
            </button>
          ))}
          <div className="pt-4 border-t border-gray-200 space-y-3">
            <Link
              href="/pages/auth/login"
              className="block text-center px-4 py-3 text-gray-700 font-medium rounded-full hover:bg-gray-100 transition-all text-sm"
            >
              تسجيل دخول
            </Link>
            <Link
              href="/pages/auth/register"
              className="block text-center px-4 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold rounded-full hover:shadow-lg transition-all text-sm"
            >
              تبرع الآن
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
