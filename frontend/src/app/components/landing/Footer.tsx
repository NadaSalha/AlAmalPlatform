'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Heart,
  Mail,
  MapPin,
  Phone,
  Facebook,
  Twitter,
  Linkedin,
  Instagram,
  Send,
  Shield,
  Award,
  TrendingUp,
} from 'lucide-react';

const footerLinks = [
  {
    title: 'حول المنصة',
    links: [
      { label: 'من نحن', href: '#about' },
      { label: 'الحملات النشطة', href: '#campaigns' },
      { label: 'المؤسسات', href: '#organizations' },
      { label: 'فريق العمل', href: '#team' },
    ],
  },
  {
    title: 'للمؤسسات',
    links: [
      { label: 'إنشاء حملة', href: '/pages/campaigns/create' },
      { label: 'إدارة الحملات', href: '/pages/campaigns' },
      { label: 'الإحصائيات', href: '/pages/dashboard' },
      { label: 'الدعم الفني', href: '#support' },
    ],
  },
  {
    title: 'للمتبرعين',
    links: [
      { label: 'استكشف الحملات', href: '#campaigns' },
      { label: 'تاريخ التبرعات', href: '/pages/donations' },
      { label: 'سياسة الخصوصية', href: '/privacy' },
      { label: 'شروط الاستخدام', href: '/terms' },
    ],
  },
  {
    title: 'التواصل',
    links: [
      {
        label: 'info@alamal.com',
        href: 'mailto:info@alamal.com',
        icon: Mail,
        isIcon: true,
      },
      {
        label: '+966 50 123 4567',
        href: 'tel:+96650123456',
        icon: Phone,
        isIcon: true,
      },
      { label: 'الرياض، السعودية', href: '#', icon: MapPin, isIcon: true },
    ] as const,
  },
];

const socialLinks = [
  { icon: Facebook, href: '#', label: 'Facebook' },
  { icon: Twitter, href: '#', label: 'Twitter' },
  { icon: Linkedin, href: '#', label: 'LinkedIn' },
  { icon: Instagram, href: '#', label: 'Instagram' },
];

const trustBadges = [
  { icon: Shield, label: 'آمن 100%' },
  { icon: Award, label: 'معتمد دولياً' },
  { icon: TrendingUp, label: 'شفاف وموثوق' },
];

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 3000);
    }
  };

  return (
    <footer className="bg-gradient-to-b from-slate-900 via-slate-950 to-black text-white overflow-hidden">
      {/* Top Decorative Line */}
      <div className="h-1 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600"></div>

      {/* Premium CTA Section */}
      <div className="border-t border-slate-800 bg-gradient-to-r from-blue-600/10 via-purple-600/10 to-pink-600/10 backdrop-blur-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-16 py-16 md:py-20">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div className="flex flex-col gap-4">
              <h3 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                كن جزءاً من الحركة الإنسانية
              </h3>
              <p className="text-gray-300 text-lg max-w-md leading-relaxed">
                انضم إلى آلاف المتبرعين والمؤسسات التي تغير حياة المرضى
                والمحتاجين كل يوم
              </p>
              <div className="flex gap-4 pt-2">
                {trustBadges.map((badge, i) => {
                  const Icon = badge.icon;
                  return (
                    <div
                      key={i}
                      className="flex items-center gap-2 text-sm text-gray-300"
                    >
                      <Icon size={18} className="text-blue-400" />
                      {badge.label}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Newsletter Signup */}
            <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-8 border border-white/20">
              <h4 className="text-xl font-bold mb-4">استقبل آخر الأخبار</h4>
              <form onSubmit={handleSubscribe} className="space-y-3">
                <div className="flex gap-2">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="أدخل بريدك الإلكتروني"
                    className="flex-1 px-4 py-3 bg-white/10 border border-white/20 rounded-full text-white placeholder-gray-400 focus:outline-none focus:border-blue-400 transition-colors"
                    required
                  />
                  <button
                    type="submit"
                    className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full text-white font-semibold hover:shadow-lg hover:scale-105 transition-all duration-300 flex items-center gap-2"
                  >
                    <Send size={16} />
                    اشترك
                  </button>
                </div>
                {subscribed && (
                  <p className="text-green-400 text-sm animate-fadeIn">
                    ✓ شكراً على الاشتراك!
                  </p>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-16 py-16 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 mb-16">
          {/* Brand Section */}
          <div className="lg:col-span-1">
            <Link href="/" className="flex items-center gap-3 mb-6">
              <div className="flex items-center justify-center relative">
                <div className="absolute w-10 h-10 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full blur-lg opacity-50"></div>
                <Heart
                  className="w-8 h-8 text-blue-400 fill-blue-400 relative z-10"
                  strokeWidth={1.5}
                />
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-lg bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                  منصة الأمل
                </span>
                <span className="text-xs text-gray-500">حملات طبية موثوقة</span>
              </div>
            </Link>
            <p className="text-gray-400 text-sm leading-relaxed mb-8">
              منصة إنسانية موثوقة تربط المحتاجين بالمتبرعين والمؤسسات الصحية
              لتحقيق أثر حقيقي
            </p>
            <div className="flex gap-4">
              {socialLinks.map((social) => {
                const Icon = social.icon;
                return (
                  <Link
                    key={social.label}
                    href={social.href}
                    className="w-11 h-11 flex items-center justify-center rounded-full bg-gradient-to-br from-blue-500/20 to-purple-500/20 border border-blue-400/30 hover:from-blue-600 hover:to-purple-600 hover:border-blue-400 transition-all duration-300 hover:scale-110"
                    aria-label={social.label}
                  >
                    <Icon size={18} className="text-blue-300" />
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Footer Links */}
          {footerLinks.map((group) => (
            <div key={group.title}>
              <h4 className="font-bold text-lg mb-6 text-white flex items-center gap-2">
                {group.title}
              </h4>
              <ul className="space-y-3">
                {(group.links as Array<{label: string; href: string; icon?: typeof Mail}>).map((link) => {
                  const Icon = link.icon || null;
                  return (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-gray-400 hover:text-blue-300 transition-colors duration-200 flex items-center gap-2 text-sm font-medium group"
                      >
                        {Icon && (
                          <Icon
                            size={16}
                            className="text-blue-400/50 group-hover:text-blue-300"
                          />
                        )}
                        <span className="group-hover:translate-x-1 transition-transform duration-200">
                          {link.label}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        {/* Divider with gradient */}
        <div className="relative h-px bg-gradient-to-r from-transparent via-blue-500/30 to-transparent mb-12"></div>

        {/* Bottom Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          {/* Bottom Links */}
          <div className="flex flex-wrap gap-6 text-gray-400 text-sm">
            <Link
              href="/privacy"
              className="hover:text-blue-300 transition-colors font-medium"
            >
              سياسة الخصوصية
            </Link>
            <span className="text-gray-700">•</span>
            <Link
              href="/terms"
              className="hover:text-blue-300 transition-colors font-medium"
            >
              شروط الاستخدام
            </Link>
            <span className="text-gray-700">•</span>
            <Link
              href="/cookies"
              className="hover:text-blue-300 transition-colors font-medium"
            >
              ملفات تعريف الارتباط
            </Link>
          </div>

          {/* Copyright */}
          <div className="text-gray-400 text-sm text-right md:text-left">
            <p className="leading-relaxed">
              © {currentYear}{' '}
              <span className="text-blue-400 font-semibold">منصة الأمل</span> |
              جميع الحقوق محفوظة
              <br />
              <span className="text-gray-500">
                صُنعت بـ ❤️ من أجل الإنسانية
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Animated Bottom Border */}
      <div className="h-1.5 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 opacity-80"></div>
    </footer>
  );
}
