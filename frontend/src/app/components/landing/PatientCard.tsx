'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Heart, TrendingUp } from 'lucide-react';

interface PatientCardProps {
  id: number;
  name: string;
  age: number;
  condition: string;
  image: string;
  story: string;
  targetAmount: number;
  raisedAmount: number;
  campaign: string;
}

export default function PatientCard({
  id,
  name,
  age,
  condition,
  image,
  story,
  targetAmount,
  raisedAmount,
  campaign,
}: PatientCardProps) {
  const progress = (raisedAmount / targetAmount) * 100;

  return (
    <Link href={`/pages/patients/${id}`}>
      <div className="group bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 hover:scale-105 cursor-pointer border border-gray-100 h-full flex flex-col">
        {/* Image Container with Overlay */}
        <div className="relative h-56 overflow-hidden bg-gradient-to-br from-blue-100 to-purple-100">
          <Image
            src={image}
            alt={name}
            fill
            className="object-cover group-hover:scale-110 transition-transform duration-500"
            sizes="(max-width: 768px) 100vw, 300px"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>

          {/* Age Badge */}
          <div className="absolute top-3 right-3 bg-white/90 backdrop-blur px-3 py-1.5 rounded-full text-sm font-bold text-gray-900">
            {age} سنة
          </div>

          {/* Condition Badge */}
          <div className="absolute bottom-3 right-3 bg-red-500/90 text-white px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1">
            <Heart size={12} className="fill-white" />
            {condition}
          </div>
        </div>

        {/* Content */}
        <div className="p-5 flex flex-col flex-grow">
          {/* Name */}
          <h3 className="text-lg font-bold text-gray-900 mb-1 group-hover:text-blue-600 transition-colors">
            {name}
          </h3>

          {/* Campaign */}
          <p className="text-xs text-blue-600 font-semibold mb-3">{campaign}</p>

          {/* Story */}
          <p className="text-sm text-gray-600 mb-4 line-clamp-3">
            {story}
          </p>

          {/* Progress Section */}
          <div className="mb-4 p-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-semibold text-gray-700">
                التقدم
              </span>
              <span className="text-sm font-bold text-blue-600">
                {progress.toFixed(0)}%
              </span>
            </div>
            <div className="w-full h-2 bg-gray-300 rounded-full overflow-hidden mb-2">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-purple-600 transition-all duration-500"
                style={{ width: `${Math.min(progress, 100)}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-xs text-gray-600">
              <span>${raisedAmount.toLocaleString()}</span>
              <span>${targetAmount.toLocaleString()}</span>
            </div>
          </div>

          {/* CTA Button */}
          <button className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold py-2.5 rounded-lg hover:shadow-lg transition-all duration-300 group-hover:from-blue-600 group-hover:to-purple-700 flex items-center justify-center gap-2 mt-auto">
            <TrendingUp size={16} />
            ساعد الآن
          </button>
        </div>
      </div>
    </Link>
  );
}
