'use client';

import React, { useState } from 'react';
import { ChevronDown, MessageCircle, BarChart3, Lock } from 'lucide-react';

interface FAQItem {
  id: number;
  question: string;
  answer: string;
}

interface FAQSectionProps {
  faqs: FAQItem[];
}

function FAQItemComponent({ question, answer }: FAQItem) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden hover:border-blue-300 transition-all duration-300">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-6 py-5 flex items-center justify-between hover:bg-blue-50 transition-colors duration-200"
      >
        <h3 className="text-lg font-semibold text-gray-900 text-right">
          {question}
        </h3>
        <ChevronDown
          size={24}
          className={`text-blue-500 flex-shrink-0 ml-4 transition-transform duration-300 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div className="px-6 py-5 bg-blue-50 border-t border-gray-200">
          <p className="text-gray-700 leading-relaxed text-right">{answer}</p>
        </div>
      )}
    </div>
  );
}

export default function FAQSection({ faqs }: FAQSectionProps) {
  return (
    <section className="py-16 md:py-24 bg-white" id="faq">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-16">
        {/* Header */}
        <div className="text-center mb-12 md:mb-16">
          <h2 className="text-3xl md:text-5xl font-bold text-gray-900 mb-4">
            الأسئلة الشائعة
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            إجابات على أكثر الأسئلة التي يطرحها مستخدمونا عن المنصة والتبرعات
          </p>
        </div>

        {/* Two Column Layout */}
        <div className="grid md:grid-cols-2 gap-8">
          {/* Left Column - FAQs */}
          <div className="space-y-4">
            {faqs.slice(0, Math.ceil(faqs.length / 2)).map((faq) => (
              <FAQItemComponent key={faq.id} {...faq} />
            ))}
          </div>

          {/* Right Column - Info Cards */}
          <div className="space-y-4">
            {/* Info Cards */}
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-8 border border-blue-200">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-blue-500 flex items-center justify-center flex-shrink-0">
                  <MessageCircle className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h4 className="text-lg font-bold text-gray-900 mb-2">
                    هل لديك سؤال آخر؟
                  </h4>
                  <p className="text-gray-700 text-sm mb-4">
                    فريق الدعم لدينا متاح 24/7 للإجابة على جميع استفساراتك
                  </p>
                  <a
                    href="mailto:support@alamal.com"
                    className="text-blue-600 font-semibold hover:text-blue-700 transition-colors"
                  >
                    تواصل معنا →
                  </a>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-2xl p-8 border border-green-200">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-green-500 flex items-center justify-center flex-shrink-0">
                  <Lock className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h4 className="text-lg font-bold text-gray-900 mb-2">
                    أمان التبرعات
                  </h4>
                  <p className="text-gray-700 text-sm mb-4">
                    جميع التبرعات محمية بأعلى معايير الأمان والتشفير العالمية
                  </p>
                  <button className="text-green-600 font-semibold hover:text-green-700 transition-colors">
                    تعرف على المزيد →
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl p-8 border border-purple-200">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-purple-500 flex items-center justify-center flex-shrink-0">
                  <BarChart3 className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h4 className="text-lg font-bold text-gray-900 mb-2">
                    شفافية التمويل
                  </h4>
                  <p className="text-gray-700 text-sm mb-4">
                    تابع مستخدماً دقيقاً كيف يتم استخدام تبرعاتك
                  </p>
                  <button className="text-purple-600 font-semibold hover:text-purple-700 transition-colors">
                    عرض التقارير →
                  </button>
                </div>
              </div>
            </div>

            {/* FAQs remaining items for small screens */}
            <div className="md:hidden space-y-4">
              {faqs.slice(Math.ceil(faqs.length / 2)).map((faq) => (
                <FAQItemComponent key={faq.id} {...faq} />
              ))}
            </div>
          </div>
        </div>

        {/* Desktop remaining FAQs */}
        <div className="hidden md:grid grid-cols-2 gap-4 mt-8">
          {faqs.slice(Math.ceil(faqs.length / 2)).map((faq) => (
            <FAQItemComponent key={faq.id} {...faq} />
          ))}
        </div>
      </div>
    </section>
  );
}
