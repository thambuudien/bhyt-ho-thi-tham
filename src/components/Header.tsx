/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Phone, Mail, MapPin, ShieldCheck, Copy, Check, Award, FileText, Heart } from 'lucide-react';
import { useToast } from './Toast';

interface HeaderProps {
  onNavigate: (tab: 'portal' | 'admin' | 'info') => void;
  activeTab: 'portal' | 'admin' | 'info';
}

export default function Header({ onNavigate, activeTab }: HeaderProps) {
  const [copied, setCopied] = useState<string | null>(null);
  const { success } = useToast();

  const copyToClipboard = (text: string, type: 'phone' | 'email') => {
    navigator.clipboard.writeText(text);
    setCopied(type);
    
    const entity = type === 'phone' ? 'Số điện thoại chị Thắm' : 'Email đại lý';
    success(`Đã sao chép ${entity.toLowerCase()} (${text})`, 'Sao chép');
    
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <header className="bg-white border-b border-slate-100 shadow-xs relative z-10" id="main-header">
      {/* Top Notification Bar */}
      <div className="bg-blue-900 border-b border-blue-950 text-white text-xs py-2 px-4 font-medium" id="top-bar">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-1 sm:gap-4">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"></span>
            <span>Hệ thống tính phí tự động & gia hạn BHYT trực tuyến chính chủ Đại lý Hồ Thị Thắm</span>
          </div>
          <div className="flex items-center gap-4">
            <span>Thời gian xử lý hồ sơ: Trong vòng 24h làm việc</span>
            <span className="hidden md:inline font-mono text-[10px] opacity-80">UTC: 2026-06-16</span>
          </div>
        </div>
      </div>

      {/* Main Branding Header */}
      <div className="max-w-7xl mx-auto px-4 py-6" id="branding-container">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
          <div className="flex items-center gap-4">
            {/* Avatar Logo Badge showing Ms. Ho Thi Tham */}
            <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-blue-600 flex items-center justify-center shrink-0 shadow-md bg-slate-50 relative group" id="logo-badge">
              <img 
                src="/logo-ho-thi-tham.png" 
                alt="Đại lý Hồ Thị Thắm" 
                className="w-full h-full object-cover transition-transform group-hover:scale-110 duration-300"
                referrerPolicy="no-referrer"
              />
            </div>
            
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="bg-blue-50 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded-md border border-blue-100 uppercase tracking-wider">
                  Đại lý Thu BHXH, BHYT Bưu Điện
                </span>
                <span className="bg-amber-50 text-amber-700 text-[10px] font-bold px-2 py-0.5 rounded-md border border-amber-100 uppercase tracking-wider">
                  VHX Tự Lập, Hà Nội
                </span>
              </div>
              <h1 className="text-2xl mt-1 font-display font-extrabold text-blue-900 uppercase tracking-tight" id="agent-title">
                Hồ Thị Thắm
              </h1>
              <p className="text-xs text-slate-500 font-medium tracking-widest uppercase mt-0.5" id="agent-subtitle">
                Đại lý thu BHXH, BHYT Bưu điện VHX Tự Lập
              </p>
            </div>
          </div>

          {/* Quick Contact Information Bento */}
          <div className="w-full lg:w-auto grid grid-cols-1 sm:grid-cols-2 lg:flex items-stretch gap-3 text-xs" id="quick-contact-bento">
            {/* Zalo Block */}
            <div className="p-3 bg-blue-50/50 hover:bg-blue-50 transition-colors border border-blue-100/50 rounded-xl flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-500 text-white flex items-center justify-center shrink-0 shadow-sm">
                <Phone className="w-4 h-4" />
              </div>
              <div className="min-w-0 pr-2">
                <p className="text-[10px] text-blue-600 font-semibold tracking-wider uppercase">Zalo / Hotline</p>
                <p className="font-mono font-bold text-slate-900 pr-1 select-all">0978 333 963</p>
              </div>
              <button 
                onClick={() => copyToClipboard('0978333963', 'phone')}
                className="p-3 sm:p-2 bg-white/50 sm:bg-transparent hover:bg-white text-slate-500 hover:text-blue-600 rounded-lg ml-auto shrink-0 transition-all active:scale-95 border border-slate-100 sm:border-transparent"
                title="Sao chép số Zalo"
                id="copy-zalo-btn"
              >
                {copied === 'phone' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>

            {/* Email Block */}
            <div className="p-3 bg-emerald-50/40 hover:bg-emerald-50 transition-colors border border-emerald-100/30 rounded-xl flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                <Mail className="w-4 h-4" />
              </div>
              <div className="min-w-0 pr-2">
                <p className="text-[10px] text-emerald-700 font-semibold tracking-wider uppercase">Email Liên Hệ</p>
                <p className="font-mono font-medium text-slate-900 truncate select-all">xinchao@hotham.vn</p>
              </div>
              <button 
                onClick={() => copyToClipboard('xinchao@hotham.vn', 'email')}
                className="p-3 sm:p-2 bg-white/50 sm:bg-transparent hover:bg-white text-slate-500 hover:text-emerald-700 rounded-lg ml-auto shrink-0 transition-all active:scale-95 border border-slate-100 sm:border-transparent"
                title="Sao chép Email"
                id="copy-email-btn"
              >
                {copied === 'email' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        {/* Address and Stats Strip */}
        <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3 text-slate-600 text-xs" id="address-strip">
          <div className="flex items-center gap-2 pr-4">
            <MapPin className="w-4 h-4 text-rose-500 shrink-0" />
            <span>Địa chỉ: <strong>Bưu điện VHX Tự Lập, thôn Phú Mỹ, xã Tiến Thắng, Mê Linh, Hà Nội</strong></span>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-medium text-slate-500">
            <span className="flex items-center gap-1.5 text-emerald-600">
              <ShieldCheck className="w-4 h-4" />
              Bảo mật 100%
            </span>
            <span className="hidden sm:inline text-slate-300">|</span>
            <span className="flex items-center gap-1">
              Điểm bưu điện ủy quyền chính thức
            </span>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="bg-slate-50 border-t border-slate-100 py-1.5 sm:py-1" id="nav-tabs-container">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-2">
          <nav className="flex gap-1 overflow-x-auto scrollbar-none pb-1 sm:pb-0 -mx-4 px-4 sm:mx-0 sm:px-0" aria-label="Tabs" id="main-navigation">
            <button
              onClick={() => onNavigate('portal')}
              className={`px-4 py-2.5 sm:py-2 text-xs font-semibold rounded-lg shrink-0 transition-all ${
                activeTab === 'portal'
                  ? 'bg-white text-blue-700 shadow-xs border border-slate-200/60'
                  : 'text-slate-600 hover:text-slate-950 hover:bg-slate-100'
              }`}
              id="tab-portal"
            >
              Gia Hạn & Tính Phí
            </button>
            <button
              onClick={() => onNavigate('info')}
              className={`px-4 py-2.5 sm:py-2 text-xs font-semibold rounded-lg shrink-0 transition-all ${
                activeTab === 'info'
                  ? 'bg-white text-blue-700 shadow-xs border border-slate-200/60'
                  : 'text-slate-600 hover:text-slate-950 hover:bg-slate-100'
              }`}
              id="tab-info"
            >
              Cẩm Nang BHYT Hộ Gia Đình
            </button>
          </nav>

          <button
            onClick={() => onNavigate('admin')}
            className={`px-3 py-2.5 sm:py-1.5 text-[11px] font-semibold rounded-md border shrink-0 transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'admin'
                ? 'bg-slate-900 border-slate-950 text-white'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
            id="tab-admin"
          >
            <FileText className="w-3.5 h-3.5" />
            Cổng quản lý Đại lý thu
          </button>
        </div>
      </div>
    </header>
  );
}
