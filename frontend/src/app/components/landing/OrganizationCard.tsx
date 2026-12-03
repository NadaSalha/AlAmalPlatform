'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { CheckCircle, Star, Users, Zap } from 'lucide-react';

interface OrganizationCardProps {
  id: number;
  name: string;
  description: string;
  image: string;
  campaignsCount: number;
  donorsCount: number;
  patientsCount: number;
  rating: number;
  verified: boolean;
  location: string;
}

export default function OrganizationCard({
  id,
  name,
  description,
  image,
  campaignsCount,
  donorsCount,
  patientsCount,
  rating,
  verified,
  location,
}: OrganizationCardProps) {
  return (
    <Link href={`/pages/organizations/${id}`}>
      <div className="group bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 hover:scale-105 cursor-pointer border border-gray-100 h-full flex flex-col">
        {/* Image Container */}
        <div className="relative h-40 overflow-hidden bg-gray-200">
          <Image
            src={image}
            alt={name}
            fill
            className="object-cover group-hover:scale-110 transition-transform duration-500"
            sizes="(max-width: 768px) 100vw, 400px"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>

          {/* Rating Badge */}
          <div className="absolute top-3 right-3 flex items-center gap-1 bg-white/95 backdrop-blur px-3 py-1.5 rounded-full">
            <Star size={14} className="fill-yellow-400 text-yellow-400" />
            <span className="text-sm font-bold">{rating}</span>
          </div>

          {/* Verified Badge */}
          {verified && (
            <div className="absolute top-3 left-3 flex items-center gap-1 bg-green-500/90 text-white px-2 py-1 rounded-full text-xs font-semibold">
              <CheckCircle size={12} />
              موثقة
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-5 flex flex-col flex-grow">
          {/* Name */}
          <h3 className="text-lg font-bold text-gray-900 mb-1 line-clamp-2 group-hover:text-blue-600 transition-colors">
            {name}
          </h3>

          {/* Location */}
          <p className="text-xs text-gray-500 mb-3">{location}</p>

          {/* Description */}
          <p className="text-sm text-gray-600 mb-4 line-clamp-2">
            {description}
          </p>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-2 mb-4 p-3 bg-blue-50 rounded-lg border-t border-b border-gray-200">
            <div className="text-center">
              <div className="text-lg font-bold text-blue-600">
                {campaignsCount}
              </div>
              <div className="text-xs text-gray-600">حملة</div>
            </div>
            <div className="text-center border-r border-l border-gray-200">
              <div className="text-lg font-bold text-purple-600">
                {donorsCount}
              </div>
              <div className="text-xs text-gray-600">متبرع</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-red-600">
                {patientsCount}
              </div>
              <div className="text-xs text-gray-600">مريض</div>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex gap-2 mt-auto pt-2">
            <button className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold py-2.5 rounded-lg hover:shadow-lg transition-all duration-300 group-hover:from-blue-600 group-hover:to-purple-700 flex items-center justify-center gap-2">
              <Zap size={16} />
              <span className="hidden sm:inline">عرض</span>
            </button>
            <button className="flex-1 bg-gray-100 text-gray-700 font-semibold py-2.5 rounded-lg hover:bg-gray-200 transition-all duration-300">
              <span className="hidden sm:inline">متابعة</span>
              <Users size={16} className="sm:hidden" />
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
}
