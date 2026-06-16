/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, Phone, MessageSquare, Copy, Star, Shield, HelpCircle, X, ExternalLink, Play } from 'lucide-react';
import Header from './components/Header';
import Calculator from './components/Calculator';
import ContactForm from './components/ContactForm';
import InfoSection from './components/InfoSection';
import AdminPanel from './components/AdminPanel';
import FAQ from './components/FAQ';
import ProgressBar from './components/ProgressBar';
import { Submission, BHYTMember } from './types';
import { formatVND } from './utils';
import { useToast } from './components/Toast';

export default function App() {
  const [activeTab, setActiveTab] = useState<'portal' | 'admin' | 'info'>('portal');
  const { success, info } = useToast();
  
  // State from Calculator transmitted to ContactForm

  const [appliedMembers, setAppliedMembers] = useState<BHYTMember[]>([]);
  const [appliedDuration, setAppliedDuration] = useState<number>(12);

  // Successful submission dialog state
  const [successSubmission, setSuccessSubmission] = useState<Submission | null>(null);
  const [zaloCopied, setZaloCopied] = useState(false);

  // References to scroll down
  const formRef = useRef<HTMLDivElement>(null);

  // Core Progress Step identification
  const currentStep = successSubmission ? 3 : (appliedMembers.length > 0 ? 2 : 1);

  const handleStepClick = (step: 1 | 2 | 3) => {
    if (step === 1) {
      document.getElementById('calculator-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      info('Đã cuộn đến bảng tính phí bảo hiểm.', 'Dự tính phí');
    } else if (step === 2) {
      if (appliedMembers.length === 0) {
        info('Hãy hoàn thành nhập thông tin tính phí ở bước 1 rồi bấm "Áp Dụng Phí Đăng Ký" nhé!', 'Gợi ý điền đơn');
      }
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (step === 3) {
      if (successSubmission) {
        info('Hồ sơ của bạn đã được khai thành công! Hãy copy mã báo cáo và nộp tiền qua Zalo.', 'Hoàn tất');
      } else {
        info('Hãy bấm nút đăng ký gửi tờ khai thông tin ở cột bên phải để hoàn tất bước 3 nhé!', 'Hướng dẫn');
      }
    }
  };

  const handleApplyCalculation = (members: BHYTMember[], duration: number) => {
    setAppliedMembers(members);
    setAppliedDuration(duration);
    success(`Đã áp dụng bảng tính phí cho ${members.length} thành viên vào đơn khai khai báo!`, 'Đã tính phí');
    
    // Smooth scroll down to registration form
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const handleSubmissionSuccess = (submission: Submission) => {
    setSuccessSubmission(submission);
  };

  // Pre-formatted Zalo copy-text template
  const getZaloText = () => {
    if (!successSubmission) return '';
    const itemsText = successSubmission.members.map((m, i) => {
      return `${i + 1}. ${m.fullName} - Sinh: ${m.birthDate}${m.bhytNumber ? ` - Thẻ: ${m.bhytNumber}` : ''}`;
    }).join('\n');

    return `Chào chị Thắm Đại lý thu BHYT,\n` +
      `Tôi vừa điền tờ khai gia hạn trực tuyến đăng ký cho hộ gia đình:\n` +
      `- Người đại diện: ${successSubmission.customerName}\n` +
      `- Số diện thoại: ${successSubmission.phone}\n` +
      `- Mã số hồ sơ: ${successSubmission.id}\n` +
      `- Số tháng đăng ký: ${successSubmission.durationMonths} tháng\n` +
      `- Tổng phí phải nộp: ${formatVND(successSubmission.totalFee)}\n` +
      `- Tiết kiệm ưu đãi: ${formatVND(successSubmission.discountAmount)}\n\n` +
      `Danh sách đóng kèm:\n${itemsText}\n\n` +
      `Nhờ chị rà soát hồ sơ khớp mã số và gửi số tài khoản ngân hàng để tôi hoàn tất nộp tiền gia hạn BHYT nhé!`;
  };

  const copyZaloText = () => {
    navigator.clipboard.writeText(getZaloText());
    setZaloCopied(true);
    success('Đã sao chép tin nhắn báo cáo hồ sơ BHYT thành công! Hãy dán gửi qua cho chị Thắm.', 'Sao chép');
    setTimeout(() => setZaloCopied(false), 2500);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 selection:bg-blue-600 selection:text-white pb-16 font-sans relative border-t-8 border-blue-700" id="app-root">
      {/* 1. Brand Header Segment */}
      <Header onNavigate={setActiveTab} activeTab={activeTab} />

      {/* 2. Primary Page Workspace Canvas */}
      <main className="max-w-7xl mx-auto px-4 py-8" id="main-content-canvas">
        <AnimatePresence mode="wait">
          {activeTab === 'portal' && (
            <motion.div
              key="portal-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-8"
              id="portal-workspace"
            >
              {/* Interactive renewal progress tracking bar */}
              <ProgressBar currentStep={currentStep as 1 | 2 | 3} onStepClick={handleStepClick} />

              {/* Geometric Balance 3-Column Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start" id="portal-form-grid">
                
                {/* 1. Left Column: Hero & Info block */}
                <div className="lg:col-span-4 space-y-6">
                  <div className="bg-white border border-slate-200/85 p-6 sm:p-8 rounded-2xl shadow-xs">
                    <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 text-[10px] font-bold rounded-full uppercase tracking-wider">
                      Dịch vụ công tiện ích
                    </span>
                    <h2 className="text-4xl sm:text-5xl font-black text-slate-900 leading-tight mt-4 tracking-tight">
                      Gia hạn BHYT <br/>
                      <span className="text-blue-700">Hộ gia đình</span>
                    </h2>
                    <p className="text-slate-650 mt-6 text-sm sm:text-base leading-relaxed">
                      Đảm bảo quyền lợi khám chữa bệnh liên tục cho gia đình bạn. Thủ tục nhanh chóng, sử dụng CCCD gắn chíp thay thế thẻ giấy hoặc tra cứu tiện lợi qua ứng dụng VssID.
                    </p>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex items-start gap-4 p-4 bg-white border border-slate-200/80 rounded-xl shadow-xs">
                      <div className="w-6 h-6 flex-shrink-0 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 text-xs font-bold">✓</div>
                      <p className="text-xs text-slate-700 leading-relaxed">
                        <strong>Văn phòng:</strong> Thôn Phú Mỹ, xã Tiến Thắng, huyện Mê Linh, TP. Hà Nội.
                      </p>
                    </div>
                    <div className="flex items-start gap-4 p-4 bg-white border border-slate-200/80 rounded-xl shadow-xs">
                      <div className="w-6 h-6 flex-shrink-0 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 text-xs font-bold">✓</div>
                      <p className="text-xs text-slate-700 leading-relaxed">
                        <strong>Phạm vi:</strong> Hỗ trợ gia hạn toàn quốc thông qua hệ thống Bưu điện Việt Nam.
                      </p>
                    </div>
                  </div>

                  <div className="p-6 bg-blue-900 text-white rounded-2xl shadow-xs">
                    <p className="text-[10px] font-bold opacity-75 uppercase tracking-widest mb-1">Cam kết từ Đại lý</p>
                    <p className="text-xs leading-relaxed opacity-95">
                      Đảm bảo tính pháp lý 100%, biên lai xác nhận đóng phí từ hệ thống Bưu điện Việt Nam gửi trực tiếp qua Zalo/Email.
                    </p>
                  </div>

                  {/* High engagement video badge link */}
                  <button
                    onClick={() => {
                      setActiveTab('info');
                      setTimeout(() => {
                        document.getElementById('video-introduction-section')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      }, 200);
                    }}
                    className="w-full text-left p-4 bg-emerald-50 hover:bg-emerald-100/90 border border-emerald-150/70 rounded-2xl shadow-xs transition-all active:scale-99 flex items-center gap-3.5 group relative overflow-hidden cursor-pointer"
                    id="homepage-video-promoter"
                  >
                    <div className="w-10 h-10 rounded-full bg-emerald-600 group-hover:bg-emerald-700 text-white flex items-center justify-center shrink-0 shadow-md">
                      <Play className="w-4 h-4 fill-white ml-0.5 animate-pulse" />
                    </div>
                    <div>
                      <span className="text-[9px] font-bold text-emerald-800 uppercase tracking-widest block">Phóng sự thực tế</span>
                      <h4 className="font-bold text-slate-950 text-xs mt-0.5 group-hover:text-blue-800 transition-colors">Video Về Chị Hồ Thị Thắm</h4>
                      <p className="text-[10px] text-slate-500">Giới thiệu hoạt động Bưu Điện Văn Hoá Xã</p>
                    </div>
                  </button>

                  {/* Simple discount rule box */}
                  <div className="p-5 bg-slate-100/70 border border-slate-250/50 rounded-2xl text-xs space-y-2 text-slate-600" id="calculation-rule-panel">
                    <h4 className="font-semibold text-slate-800 flex items-center gap-1">
                      <HelpCircle className="w-4 h-4 text-slate-400 shrink-0" />
                      Quy tắc giảm phí gia cảnh của Nhà nước:
                    </h4>
                    <p className="leading-relaxed">
                      Người thứ 1 đóng 100%; Người thứ 2 đóng 70%; Người thứ 3 đóng 60%; Người thứ 4 đóng 50%; Từ người thứ 5 đóng 40%. Theo quy định, các thành viên tham gia đóng trong cùng năm tài chính đều được tính giảm trừ lũy tiến, không nhất thiết phải đóng cùng một ngày.
                    </p>
                  </div>
                </div>

                {/* 2. Middle Column: Calculator view */}
                <div className="lg:col-span-4 space-y-6">
                  <Calculator onApplyCalculation={handleApplyCalculation} />
                  <FAQ />
                </div>

                {/* 3. Right Column: Registration Form */}
                <div ref={formRef} className="lg:col-span-4">
                  <ContactForm 
                    appliedMembers={appliedMembers} 
                    appliedDuration={appliedDuration}
                    onSubmissionSuccess={handleSubmissionSuccess}
                  />
                </div>

              </div>
            </motion.div>
          )}

          {activeTab === 'info' && (
            <motion.div
              key="info-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              id="info-workspace"
            >
              <InfoSection />
            </motion.div>
          )}

          {activeTab === 'admin' && (
            <motion.div
              key="admin-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              id="admin-workspace"
            >
              <AdminPanel />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* 3. Global Footer copyright and quick agent info */}
      <footer className="mt-12 py-8 bg-slate-900 text-slate-400 border-t border-slate-800 text-xs text-center" id="app-footer">
        <div className="max-w-7xl mx-auto px-4 space-y-4">
          <p className="font-medium text-slate-350">
            Ủy Thác Thu Ký Hợp Đồng BHXH, BHYT Bưu Điện VHX Tự Lập — Ms. Hồ Thị Thắm
          </p>
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-slate-500">
            <span>Địa chỉ: Thôn Phú Mỹ, xã Tiến Thắng, Mê Linh, Hà Nội</span>
            <span>Zalo kết nối: 0978 333 963</span>
            <span>Email hỗ trợ: xinchao@hotham.vn</span>
          </div>
          <p className="text-[11px] text-slate-600 pt-3 border-t border-slate-800 max-w-2xl mx-auto leading-relaxed">
            Hệ thống gia hạn bảo hiểm hộ gia đình trực tuyến biên soạn thông minh tự động. Cấp giấy tờ & biên nhận thu tiền tại chỗ của tổng công ty Bưu điện Việt Nam bảo mật 100%.
          </p>
        </div>
      </footer>

      {/* 4. Submission Success Modal Dialog */}
      <AnimatePresence>
        {successSubmission && (
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto" id="success-modal">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl relative space-y-5 my-8"
              id="success-modal-content"
            >
              {/* Close Button top corner */}
              <button
                onClick={() => setSuccessSubmission(null)}
                className="absolute right-4 top-4 p-1.5 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-all"
                title="Đóng cửa sổ"
                id="close-modal-btn"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Success Badge */}
              <div className="flex items-center gap-3.5" id="modal-success-badge">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 shadow-xs">
                  <Check className="w-6 h-6 stroke-[3]" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-slate-950 text-base sm:text-lg">Khai báo thông tin thành công!</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Mã số hồ sơ đăng ký: <strong>{successSubmission.id}</strong></p>
                </div>
              </div>

              {/* Bill Details sheet */}
              <div className="p-4 bg-slate-50 border border-slate-150 rounded-xl text-xs space-y-3" id="modal-bill">
                <h4 className="font-bold text-slate-900 tracking-wider text-[10px] uppercase border-b border-slate-200 pb-1.5">Phiếu tính phí tạm tính</h4>
                <div className="flex justify-between text-slate-600">
                  <span>Họ tên người đăng ký:</span>
                  <strong>{successSubmission.customerName}</strong>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>SĐT liên hệ/Zalo:</span>
                  <strong>{successSubmission.phone}</strong>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Mức đóng:</span>
                  <span>{successSubmission.members.length} người • {successSubmission.durationMonths} tháng</span>
                </div>
                <div className="flex justify-between text-emerald-700 font-semibold bg-emerald-50 p-1.5 rounded-sm">
                  <span>Giảm trừ gia đình tiết kiệm được:</span>
                  <span>-{formatVND(successSubmission.discountAmount)}</span>
                </div>
                <div className="flex justify-between text-xs sm:text-sm font-bold text-slate-900 pt-2 border-t border-slate-200">
                  <span>Phí thực tế đại lý thu:</span>
                  <span className="font-mono text-blue-700 text-base">{formatVND(successSubmission.totalFee)}</span>
                </div>
              </div>

              {/* Action: Copy prefilled text for Zalo & Contact Chị Thắm direct */}
              <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl space-y-3" id="modal-copier-panel">
                <div className="flex items-center gap-3 bg-white/70 p-2.5 rounded-lg border border-blue-100/50" id="modal-contact-card">
                  <img 
                    src="/src/assets/images/hotham_logo_1781613983501.jpg" 
                    className="w-10 h-10 rounded-full object-cover border border-blue-200 shadow-sm shrink-0" 
                    alt="Chị Hồ Thị Thắm"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <h5 className="font-bold text-blue-950 text-xs">Phụ trách tiếp nhận: Chị Hồ Thị Thắm</h5>
                    <p className="text-[10px] text-slate-500">Nhân viên thu Bưu điện Việt Nam • 0978 333 963</p>
                  </div>
                </div>
                <div className="flex justify-between items-center pt-1">
                  <h4 className="font-bold text-blue-900 text-xs flex items-center gap-1.5">
                    <MessageSquare className="w-4 h-4 text-blue-600 shrink-0" />
                    Bước cuối: Nhận thông tin thanh toán & gửi xác nhận
                  </h4>
                  <button
                    onClick={copyZaloText}
                    className="text-[11px] bg-white border border-blue-200 hover:bg-blue-50 hover:border-blue-300 text-blue-700 py-1 px-2.5 rounded-md font-semibold transition-all active:scale-95 flex items-center gap-1 shrink-0"
                    id="copy-zalo-text-btn"
                  >
                    {zaloCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                        Đã copy tin nhắn!
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy tin nhắn báo cáo
                      </>
                    )}
                  </button>
                </div>
                
                <p className="text-[11px] text-blue-800 leading-relaxed pr-2">
                  Để hoàn thành gia hạn thẻ BHYT ngay trong ngày, quý khách hãy <strong>Copy tin nhắn báo cáo</strong> trên, sau đó nhấn <strong>Mở Zalo Chị Thắm</strong> để dán tin nhắn gửi qua cho chị. Chị Thắm sẽ gửi mã QR đóng tiền/STK ngay lập tức!
                </p>

                <div className="bg-white/80 border border-slate-150 p-2.5 rounded text-[10px] font-sans text-slate-600 line-clamp-3 select-all">
                  {getZaloText()}
                </div>
              </div>

              {/* Action Buttons footer */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" id="modal-action-buttons">
                <a
                  href={`https://zalo.me/0978333963`}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold rounded-xl text-center shadow-lg shadow-blue-500/10 flex items-center justify-center gap-1.5 active:scale-99 transition-all"
                  id="open-zalo-chat-link"
                >
                  Mở Zalo Chị Thắm (0978333963)
                  <ExternalLink className="w-4 h-4 shrink-0" />
                </a>
                <button
                  onClick={() => setSuccessSubmission(null)}
                  className="w-full py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-semibold rounded-xl border border-slate-200 hover:border-slate-300 active:scale-99 transition-all text-center cursor-pointer"
                  id="close-success-dialog"
                >
                  Quay lại Trang chủ
                </button>
              </div>

              {successSubmission.draftEmail && (
                <div className="border-t border-slate-150 pt-3">
                  <span className="block text-[10.5px] font-semibold text-slate-400 uppercase tracking-widest text-center mb-2">Thư xác nhận AI gửi đến hòm thư quý khách:</span>
                  <div className="bg-slate-900 border border-slate-800 text-slate-300 p-3.5 rounded-xl font-serif text-[10px] max-h-[140px] overflow-y-auto leading-relaxed whitespace-pre-wrap">
                    {successSubmission.draftEmail}
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
