'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Heart, Users, Clock } from 'lucide-react';

interface CampaignCardProps {
  id: number;
  title: string;
  description: string;
  image: string;
  goal: number;
  raised: number;
  organization: string;
  progress: number;
  patients: number;
  daysLeft: number;
}

export default function CampaignCard({
  id,
  title,
  description,
  image,
  goal,
  raised,
  organization,
  progress,
  patients,
  daysLeft,
}: CampaignCardProps) {
  return (
    <Link href={`/pages/campaigns/${id}`}>
      <div className="group bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 hover:scale-105 cursor-pointer border border-gray-100 h-full flex flex-col">
        {/* Image Container */}
        <div className="relative h-48 overflow-hidden bg-gray-200">
          <Image
            src={image}
            alt={title}
            fill
            className="object-cover group-hover:scale-110 transition-transform duration-500"
            sizes="(max-width: 768px) 100vw, 400px"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent"></div>
          <div className="absolute top-3 right-3 bg-red-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
            {daysLeft} يوم متبقي
          </div>
        </div>

        {/* Content */}
        <div className="p-5 flex flex-col flex-grow">
          {/* Title */}
          <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
            {title}
          </h3>

          {/* Organization */}
          <p className="text-sm text-gray-500 mb-3">{organization}</p>

          {/* Description */}
          <p className="text-sm text-gray-600 mb-4 line-clamp-2">
            {description}
          </p>

          {/* Progress Bar */}
          <div className="mb-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-semibold text-gray-900">
                {progress.toFixed(1)}%
              </span>
              <span className="text-xs text-gray-500">
                ${raised.toLocaleString()} / ${goal.toLocaleString()}
              </span>
            </div>
            <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-purple-600 transition-all duration-500"
                style={{ width: `${Math.min(progress, 100)}%` }}
              ></div>
            </div>
          </div>

          {/* Stats */}
          <div className="flex gap-4 text-xs text-gray-600 border-t pt-4">
            <div className="flex items-center gap-1">
              <Users size={14} className="text-blue-500" />
              <span>{patients} مريض</span>
            </div>
            <div className="flex items-center gap-1">
              <Heart size={14} className="text-red-500" />
              <span>تبرعات</span>
            </div>
            <div className="flex items-center gap-1 mr-auto">
              <Clock size={14} className="text-orange-500" />
              <span>{daysLeft}د</span>
            </div>
          </div>

          {/* CTA Button */}
          <button className="mt-4 w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold py-2.5 rounded-lg hover:shadow-lg transition-all duration-300 group-hover:from-blue-600 group-hover:to-purple-700">
            تبرع الآن
          </button>
        </div>
      </div>
    </Link>
  );
}
