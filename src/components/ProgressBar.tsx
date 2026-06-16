/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { Calculator, FileText, CheckCircle2, ChevronRight } from 'lucide-react';

interface ProgressBarProps {
  currentStep: 1 | 2 | 3;
  onStepClick?: (step: 1 | 2 | 3) => void;
}

export default function ProgressBar({ currentStep, onStepClick }: ProgressBarProps) {
  const steps = [
    {
      number: 1,
      title: 'Dự tính phí BHYT',
      description: 'Nhập thành viên & giảm trừ gia cảnh',
      icon: <Calculator className="w-4 h-4" />,
    },
    {
      number: 2,
      title: 'Điền đơn trực tuyến',
      description: 'Cung cấp SĐT & đính kèm ảnh CCCD',
      icon: <FileText className="w-4 h-4" />,
    },
    {
      number: 3,
      title: 'Nhận biên nhận & Gửi',
      description: 'Nhận tóm tắt Zalo & Biên lai bưu cục',
      icon: <CheckCircle2 className="w-4 h-4" />,
    },
  ];

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs mb-6 overflow-hidden" id="renewal-progress-stepper">
      {/* Visual title and current step brief indicator */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 mb-6 border-b border-slate-100 pb-3" id="progress-header">
        <div>
          <h3 className="font-display font-black text-slate-900 text-xs sm:text-sm tracking-tight uppercase">
            Quy trình gia hạn bảo hiểm y tế hộ gia đình
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Thủ tục số hóa an toàn 100% được chứng nhận bởi hệ thống Bưu điện Việt Nam
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 self-start sm:self-auto bg-blue-50 border border-blue-100 text-blue-700 px-3 py-1 rounded-full font-bold text-[10px]">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse" />
          Tiến trình: Bước {currentStep}/3 — {
            currentStep === 1 ? 'Tính phí tạm tính' : 
            currentStep === 2 ? 'Khai chi tiết đơn nộp' : 'Đã hoàn tất gửi tin'
          }
        </div>
      </div>

      {/* Grid Stepper Track */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-2 relative" id="progress-steps-list">
        {steps.map((step, idx) => {
          const isCompleted = step.number < currentStep;
          const isActive = step.number === currentStep;
          const isPending = step.number > currentStep;

          return (
            <React.Fragment key={step.number}>
              <div
                onClick={() => onStepClick?.(step.number as 1 | 2 | 3)}
                className={`relative flex items-start gap-3.5 p-3 rounded-xl border transition-all duration-200 group ${
                  onStepClick ? 'cursor-pointer select-none' : ''
                } ${
                  isActive 
                    ? 'bg-blue-50/50 border-blue-200 ring-2 ring-blue-100' 
                    : isCompleted 
                    ? 'bg-emerald-50/25 border-emerald-150' 
                    : 'bg-slate-50/40 border-slate-150/70 opacity-75'
                }`}
                id={`progress-step-card-${step.number}`}
              >
                {/* Step indicator circle badge */}
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-black transition-colors ${
                    isActive 
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20' 
                      : isCompleted 
                      ? 'bg-emerald-600 text-white' 
                      : 'bg-slate-200 text-slate-600'
                  }`}
                  id={`step-badge-${step.number}`}
                >
                  {isCompleted ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : step.icon}
                </div>

                {/* Step labels */}
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold text-slate-400 block uppercase">Bước {step.number}</span>
                    {isActive && (
                      <span className="bg-blue-600 text-white text-[8px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider scale-90 origin-left">Hiển thị</span>
                    )}
                    {isCompleted && (
                      <span className="bg-emerald-600 text-white text-[8px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider scale-90 origin-left">Đã xong</span>
                    )}
                  </div>
                  <h4 className={`font-bold text-xs sm:text-sm tracking-tight ${
                    isActive ? 'text-blue-900' : isCompleted ? 'text-emerald-900' : 'text-slate-800'
                  } group-hover:text-blue-700 transition-colors`}>
                    {step.title}
                  </h4>
                  <p className="text-[10px] sm:text-[11px] text-slate-500 leading-snug">
                    {step.description}
                  </p>
                </div>

                {/* Connected indicator bar decoration - Absolute positioned between steps for MD size */}
                {idx < 2 && (
                  <div className="hidden md:block absolute top-[18px] -right-4 z-10 w-4 h-px border-t border-dashed border-slate-300 pointer-events-none" />
                )}
              </div>
            </React.Fragment>
          );
        })}
      </div>

      {/* Progress track horizontal fill slider visual indicator */}
      <div className="mt-5 h-1.5 bg-slate-100 rounded-full overflow-hidden relative" id="progress-visual-bar-track">
        <motion.div
          className="absolute left-0 top-0 bottom-0 bg-blue-600"
          initial={{ width: '0%' }}
          animate={{ 
            width: currentStep === 1 ? '16.6%' : currentStep === 2 ? '50%' : '100%' 
          }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          id="progress-visual-bar-fill"
        />
        <motion.div
          className="absolute left-0 top-0 bottom-0 bg-emerald-500"
          initial={{ width: '0%' }}
          animate={{ 
            width: currentStep === 2 ? '16.6%' : currentStep === 3 ? '50%' : '0%' 
          }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          id="progress-visual-bar-fill-completed"
        />
      </div>
    </div>
  );
}
