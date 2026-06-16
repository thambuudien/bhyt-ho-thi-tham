/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Send, Upload, Info, RefreshCw, CheckCircle2, User, Phone, Mail, MapPin, Layers, FileSpreadsheet, Paperclip, MessageSquare, Copy, Check } from 'lucide-react';
import { formatVND } from '../utils';
import { Submission, BHYTMember } from '../types';
import { useToast } from './Toast';

interface ContactFormProps {
  appliedMembers: BHYTMember[];
  appliedDuration: number;
  onSubmissionSuccess: (submission: Submission) => void;
}

export default function ContactForm({ appliedMembers, appliedDuration, onSubmissionSuccess }: ContactFormProps) {
  const { success, error, warning, info } = useToast();
  // Representative form state
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [durationMonths, setDurationMonths] = useState(12);
  const [notes, setNotes] = useState('');

  // Members detailed form state
  const [members, setMembers] = useState<BHYTMember[]>([]);

  // Attached files state
  const [attachedFiles, setAttachedFiles] = useState<{name: string, size: string, previewUrl?: string}[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Status state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Sync applied calculation sheet from Calculator component
  useEffect(() => {
    if (appliedMembers && appliedMembers.length > 0) {
      setMembers(appliedMembers);
      // Try to pre-fill representative name if available
      if (!customerName && appliedMembers[0].fullName && appliedMembers[0].fullName !== 'Thành viên 1') {
        setCustomerName(appliedMembers[0].fullName);
      }
    } else {
      // Default initial member
      setMembers([{ 
        id: '1', 
        fullName: '', 
        bhytNumber: '', 
        birthDate: '', 
        relation: 'Chủ hộ', 
        fee: 0 
      }]);
    }
  }, [appliedMembers]);

  useEffect(() => {
    if (appliedDuration) {
      setDurationMonths(appliedDuration);
    }
  }, [appliedDuration]);

  // Unified helper to recalculate fees for each member
  const recalculateFormFees = (list: BHYTMember[], months: number): BHYTMember[] => {
    const baseWage = 2340000;
    const monthlyStandard = baseWage * 0.045;
    return list.map((m, idx) => {
      let rate = 1.0;
      switch (idx + 1) {
        case 1: rate = 1.0; break;
        case 2: rate = 0.7; break;
        case 3: rate = 0.6; break;
        case 4: rate = 0.5; break;
        default: rate = 0.4; break;
      }
      return {
        ...m,
        id: m.id || String(idx),
        fee: m.alreadyParticipated ? 0 : Math.round(monthlyStandard * rate * months)
      };
    });
  };

  // Handle calculation dynamically if form fields are edited directly
  useEffect(() => {
    setMembers(prev => recalculateFormFees(prev, durationMonths));
  }, [durationMonths]);

  // Simple manual addition of member inside form
  const addFormMember = () => {
    const nextIdx = members.length + 1;
    const newMember: BHYTMember = {
      id: String(Date.now()),
      fullName: '',
      bhytNumber: '',
      birthDate: '',
      relation: nextIdx === 1 ? 'Chủ hộ' : 'Khác',
      fee: 0,
      alreadyParticipated: false
    };
    setMembers(prev => recalculateFormFees([...prev, newMember], durationMonths));
    info(`Đã thêm thành viên thứ ${nextIdx} vào danh sách`, 'Thêm thành viên');
  };

  const removeFormMember = (index: number) => {
    if (members.length <= 1) return;
    const targetMember = members[index];
    const updated = members.filter((_, i) => i !== index).map((m, idx) => ({
      ...m,
      relation: idx === 0 ? 'Chủ hộ' : m.relation === 'Chủ hộ' ? 'Khác' : m.relation
    }));
    setMembers(recalculateFormFees(updated, durationMonths));
    warning(`Đã xóa thành viên ${targetMember.fullName || 'chưa điền tên'} khỏi danh sách`, 'Xóa thành viên');
  };

  const updateFormMember = (index: number, field: keyof BHYTMember, value: any) => {
    const updated = [...members];
    updated[index] = { ...updated[index], [field]: value } as BHYTMember;
    setMembers(recalculateFormFees(updated, durationMonths));
  };

  // Files simulation
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const filesArr = Array.from(e.target.files) as File[];
      const newFiles = filesArr.map(f => {
        const sizeMb = (f.size / (1024 * 1024)).toFixed(2);
        return {
          name: f.name,
          size: `${sizeMb} MB`,
          previewUrl: f.type.startsWith('image/') ? URL.createObjectURL(f) : undefined
        };
      });
      setAttachedFiles([...attachedFiles, ...newFiles]);
      success(`Đã thêm thành công ${filesArr.length} tệp đính kèm`, 'Tệp đính kèm');
    }
  };

  // Drag and drop support
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const filesArr = Array.from(e.dataTransfer.files) as File[];
      const newFiles = filesArr.map(f => {
        const sizeMb = (f.size / (1024 * 1024)).toFixed(2);
        return {
          name: f.name,
          size: `${sizeMb} MB`,
          previewUrl: f.type.startsWith('image/') ? URL.createObjectURL(f) : undefined
        };
      });
      setAttachedFiles([...attachedFiles, ...newFiles]);
      success(`Đã nhận thành công tệp tin kéo thả: ${filesArr.map(f => f.name).join(', ')}`, 'Tải lên');
    }
  };

  const removeFile = (index: number) => {
    const file = attachedFiles[index];
    setAttachedFiles(attachedFiles.filter((_, i) => i !== index));
    warning(`Đã xóa tệp đính kèm: ${file.name}`, 'Gỡ tệp');
  };

  // Submit form handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim()) {
      const msg = "Vui lòng điền đầy đủ Họ tên và Số điện thoại/Zalo liên hệ.";
      setErrorMessage(msg);
      error(msg, 'Lỗi hồ sơ');
      return;
    }

    // Verify list of members has names
    const emptyNameMembers = members.filter(m => !m.fullName.trim());
    if (emptyNameMembers.length > 0) {
      const msg = "Vui lòng điền Họ tên cho tất cả thành viên đăng ký gia hạn.";
      setErrorMessage(msg);
      error(msg, 'Nhập thiếu thông tin');
      return;
    }

    setErrorMessage("");
    setIsSubmitting(true);

    const totalFee = members.reduce((sum, m) => sum + m.fee, 0);
    const standardFeePerMember = 2340000 * 0.045 * durationMonths;
    const discountAmount = (standardFeePerMember * members.length) - totalFee;

    const payload = {
      customerName,
      phone,
      email: email || "",
      address,
      durationMonths,
      members,
      totalFee,
      discountAmount,
      notes: notes + (attachedFiles.length > 0 ? ` (Đính kèm ${attachedFiles.length} ảnh thẻ BHYT)` : "")
    };

    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        throw new Error("Lỗi gửi dữ liệu lên máy chủ.");
      }

      const data: Submission = await res.json();
      onSubmissionSuccess(data);
      success('Đã gửi tờ khai gia hạn bảo hiểm y tế trực tuyến thành công!', 'Gửi tờ khai');
      
      // Clear forms
      setCustomerName('');
      setPhone('');
      setEmail('');
      setAddress('');
      setNotes('');
      setAttachedFiles([]);
    } catch (err: any) {
      console.error(err);
      const errorMsg = "Không thể kết nối máy chủ để lưu tờ khai. Vui lòng thử lại hoặc kết nối trực tiếp qua Zalo 0978 333 963.";
      setErrorMessage(errorMsg);
      error(errorMsg, 'Gửi thất bại');
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalFeeAmount = members.reduce((sum, m) => sum + m.fee, 0);

  return (
    <div className="bg-blue-900 rounded-2xl border border-blue-950 shadow-xl p-5 sm:p-6 text-white" id="registration-form-card">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-blue-800/70 pb-4 mb-6" id="form-heading">
        <div>
          <h2 className="text-lg font-display font-extrabold uppercase tracking-wider text-white flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-amber-300 shrink-0" />
            Đơn Đăng Ký Trực Tuyến
          </h2>
          <p className="text-xs text-blue-200 mt-0.5">Khai báo thông tin nhanh để nộp chị Thắm đối soát mã số</p>
        </div>
        <div className="bg-blue-850 text-amber-300 text-[10px] font-black tracking-wider font-mono px-3 py-1.5 rounded-full border border-blue-800 uppercase">
          Biên Lai AI
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6" id="bhyt-contact-form">
        {/* Error message */}
        {errorMessage && (
          <div className="p-3 bg-rose-900/80 border border-rose-700 text-rose-100 rounded-xl text-xs flex gap-2 items-start" id="form-error-panel">
            <Info className="w-4 h-4 shrink-0 text-rose-300 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* SECTION 1: Representative info */}
        <div>
          <h3 className="text-[11px] font-black text-amber-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
            <User className="w-4 h-4 text-amber-400" />
            Bước 1: Người đại diện liên hệ
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-blue-105 font-bold text-xs mb-1.5" htmlFor="rep-name">
                Họ và tên người nộp <span className="text-rose-400 font-bold">*</span>
              </label>
              <div className="relative">
                <input
                  id="rep-name"
                  type="text"
                  required
                  placeholder="Ví dụ: Nguyễn Văn A"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full bg-blue-950/60 border border-blue-800 rounded-lg py-2.5 pl-9 pr-3 text-xs text-white focus:bg-blue-950 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all placeholder-blue-300"
                />
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-300" />
              </div>
            </div>

            <div>
              <label className="block text-blue-105 font-bold text-xs mb-1.5" htmlFor="rep-phone">
                Số Điện thoại / Zalo nhận xác nhận <span className="text-rose-400 font-bold">*</span>
              </label>
              <div className="relative">
                <input
                  id="rep-phone"
                  type="tel"
                  required
                  placeholder="Ví dụ: 0978333963"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-blue-950/60 border border-blue-800 rounded-lg py-2.5 pl-9 pr-3 text-xs text-white focus:bg-blue-950 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all placeholder-blue-300"
                />
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-300" />
              </div>
            </div>

            <div>
              <label className="block text-blue-105 font-bold text-xs mb-1.5" htmlFor="rep-email">
                Địa chỉ Email (Nhận biên lai)
              </label>
              <div className="relative">
                <input
                  id="rep-email"
                  type="email"
                  placeholder="Ví dụ: xinchao@hotham.vn (Không bắt buộc)"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-blue-950/60 border border-blue-800 rounded-lg py-2.5 pl-9 pr-3 text-xs text-white focus:bg-blue-950 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all placeholder-blue-300"
                />
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-300" />
              </div>
            </div>

            <div>
              <label className="block text-blue-105 font-bold text-xs mb-1.5" htmlFor="rep-address">
                Địa chỉ cư trú hộ gia đình
              </label>
              <div className="relative">
                <input
                  id="rep-address"
                  type="text"
                  placeholder="Ví dụ: Thôn Phú Mỹ, xã Tiến Thắng"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-blue-950/60 border border-blue-800 rounded-lg py-2.5 pl-9 pr-3 text-xs text-white focus:bg-blue-950 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all placeholder-blue-300"
                />
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-300" />
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 2: List of members detailed */}
        <div className="border-t border-blue-800/70 pt-5">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-[11px] font-black text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-amber-400" />
              Bước 2: Các thành viên đóng BHYT
            </h3>
            <span className="text-[10px] text-blue-200 italic">Tính phí tự động phía trái</span>
          </div>

          <div className="space-y-3" id="form-members-grid">
            {members.map((member, index) => (
              <div 
                key={member.id} 
                className="p-4 rounded-xl border border-blue-800 bg-blue-950/30 space-y-4"
                id={`form-member-card-${index}`}
              >
                <div className="flex justify-between items-center pb-2 border-b border-blue-900/60">
                  <span className="text-xs font-bold text-blue-100 flex items-center gap-1.5">
                    Thành viên {index + 1}
                    {index === 0 && <span className="bg-amber-400/20 text-amber-300 text-[9px] font-semibold px-2 py-0.5 rounded-sm">Chủ hộ</span>}
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="text-[11px] font-mono text-amber-200">Mức đóng: <strong>{formatVND(member.fee)}</strong></span>
                    {index > 0 && (
                      <button
                        type="button"
                        onClick={() => removeFormMember(index)}
                        className="text-[10px] font-bold text-rose-300 hover:text-rose-100 bg-rose-950/50 px-2 py-1 rounded-md transition-colors"
                      >
                        Gỡ bỏ
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-blue-150 font-bold text-[10px] mb-1">
                      Họ và tên thành viên <span className="text-rose-400 font-bold">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Họ tên đầy đủ"
                      value={member.fullName}
                      onChange={(e) => updateFormMember(index, 'fullName', e.target.value)}
                      className="w-full bg-blue-950/50 border border-blue-800 rounded-lg py-1.5 px-3 text-xs text-white placeholder-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-blue-150 font-bold text-[10px] mb-1">
                      Số CCCD / Số thẻ cũ / Mã BHXH (Khuyên nộp)
                    </label>
                    <input
                      type="text"
                      maxLength={15}
                      placeholder="Mã số 10 Số"
                      value={member.bhytNumber}
                      onChange={(e) => updateFormMember(index, 'bhytNumber', e.target.value)}
                      className="w-full bg-blue-950/50 border border-blue-800 rounded-lg py-1.5 px-3 text-xs font-mono text-white placeholder-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-blue-150 font-bold text-[10px] mb-1">
                      Ngày, Tháng, Năm sinh <span className="text-rose-400 font-bold">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ví dụ: 15/08/1990"
                      value={member.birthDate}
                      onChange={(e) => updateFormMember(index, 'birthDate', e.target.value)}
                      className="w-full bg-blue-950/50 border border-blue-800 rounded-lg py-1.5 px-3 text-xs text-white placeholder-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </div>

                {/* Already participated checkbox in Form */}
                <div className="pt-2 border-t border-blue-900/40 flex items-start gap-2" id={`form-member-already-participating-container-${index}`}>
                  <input
                    type="checkbox"
                    id={`form-already-participated-${index}`}
                    checked={member.alreadyParticipated || false}
                    onChange={(e) => updateFormMember(index, 'alreadyParticipated', e.target.checked)}
                    className="rounded border-blue-850 text-blue-600 focus:ring-blue-500 w-3.5 h-3.5 cursor-pointer mt-0.5"
                  />
                  <label htmlFor={`form-already-participated-${index}`} className="text-[10px] sm:text-[11px] text-blue-200 font-medium cursor-pointer select-none leading-relaxed">
                    Đã có thẻ BHYT / đã tham gia năm nay (Chỉ tính thứ tự để giảm trừ thành viên khác, không cộng tiền đóng)
                  </label>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={addFormMember}
            className="mt-3 text-xs font-bold text-amber-300 hover:text-amber-100 flex items-center gap-1.5 hover:bg-blue-950/50 px-3 py-2 rounded-lg transition-all border border-amber-300/30 border-dashed"
            id="form-add-member"
          >
            + Thêm thành viên đóng kèm
          </button>
        </div>

        {/* SECTION 3: Attached Photos & Notes */}
        <div className="border-t border-blue-800/70 pt-5 grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* File Attach Box */}
          <div id="file-drop-container">
            <label className="block text-blue-105 font-bold text-xs mb-1.5">
              Bước 3: Đính kèm ảnh thẻ cũ hoặc CCCD
            </label>
            
            <div 
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-blue-800 hover:border-amber-400/50 bg-blue-950/40 hover:bg-blue-950/60 rounded-xl p-4 text-center cursor-pointer transition-all flex flex-col items-center justify-center min-h-[110px]"
              id="dropzone"
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                multiple 
                accept="image/*" 
                className="hidden" 
              />
              <Upload className="w-6 h-6 text-blue-300 mb-1.5" />
              <p className="text-xs text-blue-100 font-bold">Kéo thả ảnh hoặc click để chọn</p>
              <p className="text-[10px] text-blue-300 mt-0.5">Xác minh nhanh, chính xác 100%</p>
            </div>

            {attachedFiles.length > 0 && (
              <div className="mt-3 space-y-2" id="attached-files-list">
                {attachedFiles.map((file, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2 bg-blue-950/60 rounded-lg text-[11px] text-blue-100">
                    <div className="flex items-center gap-2 truncate pr-3">
                      <Paperclip className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                      {file.previewUrl && (
                        <img 
                          src={file.previewUrl} 
                          alt="thumbnail" 
                          className="w-5 h-5 rounded-sm object-cover shrink-0" 
                          referrerPolicy="no-referrer"
                        />
                      )}
                      <span className="truncate">{file.name}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[10px] text-blue-300">{file.size}</span>
                      <button 
                        type="button" 
                        onClick={(e) => { e.stopPropagation(); removeFile(idx); }}
                        className="text-rose-400 hover:text-rose-250 font-bold"
                      >
                        Xóa
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Notes area */}
          <div>
            <label className="block text-blue-105 font-bold text-xs mb-1.5" htmlFor="rep-notes">
              Lưu ý đặc biệt gửi Đại lý thu
            </label>
            <textarea
              id="rep-notes"
              rows={4}
              placeholder="Yêu cầu gửi biên lai ngay qua Zalo, thay đổi thông tin liên hệ..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-blue-950/60 border border-blue-800 rounded-lg py-2 px-3 text-xs text-white focus:bg-blue-950 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all placeholder-blue-400 resize-none"
            />
          </div>
        </div>

        {/* Form Actions: SUBMIT */}
        <div className="border-t border-blue-800/70 pt-5 flex flex-col sm:flex-row justify-between items-center gap-4" id="form-footer-actions">
          <div className="text-left w-full sm:w-auto">
            <span className="text-[10px] text-blue-300 uppercase font-black tracking-widest">TỔNG TIỀN NỘP</span>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xs text-blue-100 font-medium">Đóng {members.length} thành viên:</span>
              <span className="text-xl font-mono font-black text-amber-300 animate-pulse" id="total-price-footer">
                {formatVND(totalFeeAmount)}
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className={`w-full sm:w-auto py-4 px-6 rounded-xl text-xs sm:text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-99 ${
              isSubmitting ? 'bg-slate-700 text-slate-300 cursor-not-allowed' : 'bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-lg'
            }`}
            id="submit-form-btn"
          >
            {isSubmitting ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                AI đang xử lý hồ sơ...
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                Nộp tờ khai trực tuyến
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
