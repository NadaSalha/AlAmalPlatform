'use client';

import React from 'react';
import { Users, Heart, TrendingUp, Building2 } from 'lucide-react';

interface StatProps {
  icon: React.ReactNode;
  value: string | number;
  label: string;
  color: string;
  textColor?: string;
}

function StatCard({ icon, value, label, color , textColor }: StatProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl p-8 text-white group cursor-pointer`}
      style={{
        background: `linear-gradient(135deg, ${color}20 0%, ${color}40 100%)`,
      }}
    >
      {/* Animated Background */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          background: `linear-gradient(135deg, ${color}80 0%, ${color}60 100%)`,
        }}
      ></div>

      <div className="relative z-10">
        {/* Icon */}
        <div
          className={`mb-4 w-16 h-16 rounded-xl flex items-center justify-center ${color}`}
        >
          {icon}
        </div>

        {/* Value */}
        <div className={`text-3xl font-bold mb-2 ${textColor || 'text-gray-900'}`}>
          {typeof value === 'number' ? value.toLocaleString() : value}
        </div>

        {/* Label */}
        <div className={`text-xl opacity-90 font-medium ${textColor || 'text-gray-900'}`}>{label}</div>
      </div>

      {/* Hover Effect */}
      <div className="absolute -bottom-12 -right-12 w-32 h-32 rounded-full opacity-0 group-hover:opacity-20 transition-all duration-500 bg-white blur-2xl"></div>
    </div>
  );
}

interface StatsSection {
  totalPatientsHelped: number;
  totalCampaignsCompleted: number;
  totalFundsRaised: number;
  activeOrganizations: number;
  activeCampaigns: number;
  totalDonors: number;
}

export default function StatsSection({
  totalPatientsHelped,
  totalCampaignsCompleted,
  totalFundsRaised,
  activeOrganizations,
  activeCampaigns,
  totalDonors,
}: StatsSection) {
  const stats = [
    {
      icon: <Heart className="w-8 h-8 text-white fill-white" />,
      value: totalPatientsHelped,
      label: 'مريض تم مساعدتهم',
      color: 'bg-red-500',
      textColor: 'text-red-600'
    },
    {
      icon: <TrendingUp className="w-8 h-8 text-white" />,
      value: `$${(totalFundsRaised / 1000000).toFixed(1)}M`,
      label: 'إجمالي الأموال المجمعة',
      color: 'bg-green-500',
      textColor: 'text-green-600'
    },
    {
      icon: <Building2 className="w-8 h-8 text-white" />,
      value: activeOrganizations,
      label: 'مؤسسة صحية نشطة',
      color: 'bg-blue-500',
      textColor: 'text-blue-600'
    },
    {
      icon: <Users className="w-8 h-8 text-white fill-white" />,
      value: totalDonors,
      label: 'متبرع سخي',
      color: 'bg-purple-500',
      textColor: 'text-purple-600'
    },
  ];

  return (
    <section className="py-16 md:py-24 bg-gradient-to-b from-white to-blue-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-16">
        {/* Header */}
        <div className="text-center mb-12 md:mb-16">
          <h2 className="text-3xl md:text-5xl font-bold text-gray-900 mb-4">
            إنجازاتنا معاً
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            أرقام تعكس تأثيرنا الإنساني والتزامنا بتحسين حياة الآلاف من المرضى
            والمحتاجين
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <div key={index} className="transform transition-all duration-500 hover:-translate-y-2">
              <StatCard {...stat} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
