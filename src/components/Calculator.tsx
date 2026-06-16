/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Calculator as CalcIcon, HelpCircle, ArrowRight, TrendingDown, Check } from 'lucide-react';
import { getBHYTMemberFee, getDiscountDescription, formatVND, DEFAULT_BASE_WAGE } from '../utils';
import { useToast } from './Toast';

interface CalculatorMember {
  id: string;
  name: string;
  relation: string;
  alreadyParticipated?: boolean;
}

interface CalculatorProps {
  onApplyCalculation: (members: any[], duration: number) => void;
}

const RELATION_OPTIONS = [
  { value: "Chủ hộ", label: "Chủ hộ" },
  { value: "Vợ", label: "Vợ" },
  { value: "Chồng", label: "Chồng" },
  { value: "Con", label: "Con đẻ / Con nuôi" },
  { value: "Bố mẹ", label: "Bố đẻ / Mẹ đẻ / Bố chồng / Mẹ chồng / Bố vợ / Mẹ vợ" },
  { value: "Anh chị em", label: "Anh ruột / Chị ruột / Em ruột" },
  { value: "Khác", label: "Thành viên khác cùng hộ khẩu" }
];

export default function Calculator({ onApplyCalculation }: CalculatorProps) {
  const { success, warning, info } = useToast();
  const [durationMonths, setDurationMonths] = useState<number>(12);
  const [baseWage, setBaseWage] = useState<number>(DEFAULT_BASE_WAGE);
  const [members, setMembers] = useState<CalculatorMember[]>([
    { id: '1', name: '', relation: 'Chủ hộ' }
  ]);
  const [isApplied, setIsApplied] = useState(false);

  // Auto-calculated costs
  const [fees, setFees] = useState<number[]>([]);
  const [beforeDiscountTotal, setBeforeDiscountTotal] = useState<number>(0);
  const [finalTotal, setFinalTotal] = useState<number>(0);
  const [savings, setSavings] = useState<number>(0);

  useEffect(() => {
    // Standard cost for 1st member per month: 4.5% of base wage
    const monthlyStandard = baseWage * 0.045;
    const baseFeePerPerson = monthlyStandard * durationMonths;

    let totalBefore = 0;
    let totalAfter = 0;
    const calculatedFees: number[] = [];

    members.forEach((m, idx) => {
      const idx1 = idx + 1;
      const originalFee = getBHYTMemberFee(idx1, durationMonths, baseWage);
      const finalFee = m.alreadyParticipated ? 0 : originalFee;
      calculatedFees.push(finalFee);

      // Only count towards payment totals if NOT already participating
      if (!m.alreadyParticipated) {
        totalBefore += baseFeePerPerson;
        totalAfter += finalFee;
      }
    });

    setFees(calculatedFees);
    setBeforeDiscountTotal(totalBefore);
    setFinalTotal(totalAfter);
    setSavings(totalBefore - totalAfter);
  }, [members, durationMonths, baseWage]);

  const addMember = () => {
    if (members.length >= 15) {
      warning('Không thể thêm quá 15 thành viên cùng lúc!', 'Giới hạn');
      return;
    }
    const nextIdx = members.length + 1;
    setMembers([
      ...members,
      { 
        id: String(Date.now()), 
        name: '', 
        relation: nextIdx === 2 ? 'Vợ' : nextIdx === 3 ? 'Con' : 'Khác' 
      }
    ]);
    setIsApplied(false);
    info(`Đã thêm thành viên thứ ${nextIdx} vào bảng dự toán`, 'Bảng tính');
  };

  const removeMember = (index: number) => {
    if (members.length <= 1) return;
    const targetMember = members[index];
    const newMembers = members.filter((_, i) => i !== index);
    
    // Ensure the first member remains "Chủ hộ"
    if (newMembers.length > 0 && index === 0) {
      newMembers[0].relation = 'Chủ hộ';
    }
    
    setMembers(newMembers);
    setIsApplied(false);
    warning(`Đã xóa thành viên ${targetMember.name || 'chưa điền tên'} khỏi bảng dự toán`, 'Bảng tính');
  };

  const updateMember = (index: number, field: keyof CalculatorMember, value: string) => {
    const updated = [...members];
    updated[index] = { ...updated[index], [field]: value };
    setMembers(updated);
    setIsApplied(false);
  };

  const handleApply = () => {
    const mappedMembers = members.map((m, idx) => ({
      id: m.id || String(idx),
      fullName: m.name || `Thành viên ${idx + 1}`,
      bhytNumber: '',
      birthDate: '',
      relation: m.relation,
      fee: fees[idx],
      alreadyParticipated: m.alreadyParticipated || false
    }));
    onApplyCalculation(mappedMembers, durationMonths);
    setIsApplied(true);
    success('Bản dự toán tính phí đã được điền tự động vào đơn đăng ký gia hạn trực tuyến!', 'Đồng bộ thành công');
    setTimeout(() => setIsApplied(false), 3000);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden" id="calculator-card">
      <div className="bg-blue-900 p-5 text-white" id="calculator-header">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-white/10 rounded-xl">
            <CalcIcon className="w-6 h-6 text-amber-300" />
          </div>
          <div>
            <h2 className="text-sm font-display font-bold uppercase tracking-wider">Dự toán mức đóng</h2>
            <p className="text-xs text-blue-100 mt-0.5 opacity-90">Mức đóng lũy tiến hộ gia đình năm 2026</p>
          </div>
        </div>
      </div>

      <div className="p-5 sm:p-6" id="calculator-content">
        {/* Settings row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 pb-6 border-b border-slate-100" id="calculator-settings">
          <div>
            <label className="block text-slate-700 font-bold text-xs mb-2 uppercase tracking-wider" htmlFor="duration-select">
              Thời gian gia hạn (Đóng)
            </label>
            <div className="grid grid-cols-3 gap-2" id="duration-select">
              {[12, 6, 3].map((months) => (
                <button
                  key={months}
                  type="button"
                  onClick={() => { setDurationMonths(months); setIsApplied(false); }}
                  className={`py-2 px-3 text-xs font-bold rounded-lg border text-center transition-all ${
                    durationMonths === months
                      ? 'bg-blue-700 border-blue-700 text-white shadow-xs'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {months} Tháng
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-slate-700 font-semibold text-xs mb-2" htmlFor="base-wage-input">
              Mức lương cơ sở hiện hành
            </label>
            <div className="relative">
              <input
                id="base-wage-input"
                type="text"
                disabled
                value={`${baseWage.toLocaleString('vi-VN')} đ / tháng`}
                className="w-full bg-slate-50 border border-slate-200 text-slate-600 rounded-lg py-2 pl-3 pr-20 text-xs font-mono font-semibold"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 bg-slate-100 text-[10px] uppercase font-bold text-slate-500 py-0.5 px-2 rounded-md">
                Cố định
              </span>
            </div>
            <p className="text-[10px] text-slate-400 mt-1">Được quy định chính thức theo Nghị định của Chính phủ.</p>
          </div>
        </div>

        {/* Member list section */}
        <div className="space-y-4 mb-6" id="members-calculation-list">
          <div className="flex justify-between items-center text-xs text-slate-400 font-medium pb-2 border-b border-dashed border-slate-100">
            <span>Danh sách thành viên đăng ký nộp ({members.length} người)</span>
            <span>Mức tiền hộ gia đình</span>
          </div>

          {members.map((member, index) => {
            const index1 = index + 1;
            const fee = fees[index] || 0;
            // standard before discount
            const monthlyStandard = baseWage * 0.045;
            const personStandard = monthlyStandard * durationMonths;
            const discountPct = index === 0 ? 0 : index === 1 ? 30 : index === 2 ? 40 : index === 3 ? 50 : 60;

            return (
              <div 
                key={member.id} 
                className="p-4 bg-slate-50/50 hover:bg-slate-50 border border-slate-200/40 rounded-xl flex flex-col gap-3 transition-colors"
                id={`member-row-${index}`}
              >
                <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between" id={`member-main-info-${index}`}>
                  <div className="flex items-center gap-3 shrink-0" id={`member-idx-badge-${index}`}>
                    <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-xs font-bold font-mono flex items-center justify-center">
                      {index1}
                    </span>
                    <div>
                      <span className="block text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                        STT ĐÓNG
                      </span>
                      <span className="text-xs font-semibold text-slate-900">
                        Thành viên {index1}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 grow max-w-sm">
                    <div>
                      <input
                        type="text"
                        placeholder="Họ và tên (không bắt buộc)"
                        value={member.name}
                        onChange={(e) => updateMember(index, 'name', e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-lg py-1.5 px-3 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <select
                        disabled={index === 0}
                        value={member.relation}
                        onChange={(e) => updateMember(index, 'relation', e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-lg py-1.5 px-3 text-xs text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:opacity-75 disabled:bg-slate-100"
                      >
                        {RELATION_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200 border-dashed">
                    <div className="text-right">
                      {discountPct > 0 && !member.alreadyParticipated && (
                        <span className="inline-block bg-emerald-50 text-emerald-700 text-[10px] font-bold px-1.5 py-0.5 rounded-sm mr-2">
                          Giảm {discountPct}%
                        </span>
                      )}
                      <span className={`text-xs font-mono font-bold ${member.alreadyParticipated ? 'text-slate-400 line-through' : 'text-slate-900'}`}>
                        {formatVND(fee)}
                      </span>
                      {discountPct > 0 && !member.alreadyParticipated && (
                        <span className="block text-[10px] text-slate-400 line-through">
                          {formatVND(personStandard)}
                        </span>
                      )}
                    </div>

                    {index > 0 ? (
                      <button
                        type="button"
                        onClick={() => removeMember(index)}
                        className="p-2 hover:bg-rose-50 text-slate-400 hover:text-rose-500 rounded-lg transition-colors cursor-pointer"
                        title="Xóa thành viên"
                        id={`remove-member-btn-${index}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    ) : (
                      <div className="w-8"></div> // spacer list for alignment
                    )}
                  </div>
                </div>

                {/* Already participated checkbox */}
                <div className="pt-2 border-t border-slate-100/60 flex items-start gap-2" id={`member-already-participating-container-${index}`}>
                  <input
                    type="checkbox"
                    id={`already-participated-${index}`}
                    checked={member.alreadyParticipated || false}
                    onChange={(e) => {
                      const updated = [...members];
                      updated[index] = { ...updated[index], alreadyParticipated: e.target.checked };
                      setMembers(updated);
                      setIsApplied(false);
                    }}
                    className="rounded border-slate-300 text-blue-700 focus:ring-blue-500 w-3.5 h-3.5 cursor-pointer mt-0.5"
                  />
                  <label htmlFor={`already-participated-${index}`} className="text-[10px] sm:text-[11px] text-slate-500 font-medium cursor-pointer select-none leading-relaxed">
                    Đã có thẻ BHYT / đã tham gia năm nay (Mức phí bằng 0đ, chỉ tính để cộng dồn giảm trừ lũy tiến cho các thành viên khác)
                  </label>
                </div>
              </div>
            );
          })}
        </div>

        {/* Add Member CTA */}
        <button
          type="button"
          onClick={addMember}
          className="w-full py-2.5 border-2 border-dashed border-slate-200 hover:border-blue-500 text-slate-500 hover:text-blue-600 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all hover:bg-blue-50/20 active:scale-98"
          id="add-member-cta"
        >
          <Plus className="w-4 h-4" />
          Thêm thành viên trong hộ gia đình
        </button>

        {/* Dynamic Cost summary box */}
        <div className="mt-6 p-6 rounded-2xl border border-slate-200 bg-slate-50/50" id="calculation-summary-bento">
          <div className="space-y-3.5 text-xs">
            <div className="flex justify-between text-slate-500 font-medium">
              <span>Đơn giá chuẩn lý thuyết ({members.length} người)</span>
              <span className="font-mono">{formatVND(beforeDiscountTotal)}</span>
            </div>
            
            {savings > 0 && (
              <div className="flex justify-between text-emerald-600 font-medium">
                <span className="flex items-center gap-1">
                  <TrendingDown className="w-3.5 h-3.5 shrink-0" />
                  Chính sách giảm trừ gia cảnh tiết kiệm
                </span>
                <span className="font-mono font-bold">-{formatVND(savings)}</span>
              </div>
            )}

            <div className="pt-4 border-t-2 border-dashed border-slate-200 flex justify-between items-center">
              <div>
                <span className="block text-slate-900 font-extrabold uppercase text-[11px] tracking-wider">Tạm tính ({members.length} người)</span>
                <span className="text-[10px] text-slate-400">Đã áp dụng giảm phí gia cảnh</span>
              </div>
              <div className="text-right">
                <span className="block text-2xl font-black text-blue-700 tracking-tight" id="calculated-total-fee">
                  {formatVND(finalTotal)}
                </span>
                <span className="text-[10px] text-slate-400 font-mono">Thời hạn: {durationMonths} Tháng</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Button: Apply calculation directly into form fields */}
        <div className="mt-5" id="calc-actions">
          <button
            type="button"
            onClick={handleApply}
            className={`w-full py-4 px-4 rounded-xl text-xs sm:text-sm font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all active:scale-99 cursor-pointer ${
              isApplied
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xl'
                : 'bg-blue-700 hover:bg-blue-800 text-white shadow-xl hover:shadow-blue-700/10'
            }`}
            id="apply-calculation-btn"
          >
            {isApplied ? (
              <>
                <Check className="w-4 h-4" />
                Đã chuyển vào đơn đăng ký!
              </>
            ) : (
              <>
                <CalcIcon className="w-4 h-4" />
                Áp dụng & Đăng ký ngay
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
          <p className="text-[10px] text-center text-slate-400 mt-3 leading-tight">
            * Căn cứ mức lương cơ sở 2.340.000đ từ ngày 01/07/2024. Mức đóng thực tế được đối soát trực tiếp trên cổng BHXH khi làm thủ tục chính thức.
          </p>
        </div>
      </div>
    </div>
  );
}
