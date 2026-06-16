/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Lương cơ sở mặc định áp dụng từ 01/07/2024 đến năm 2026: 2.340.000đ/tháng
export const DEFAULT_BASE_WAGE = 2340000;

/**
 * Tính học phí/mức đóng bảo hiểm y tế hộ gia đình cho từng thành viên
 * @param index Thứ tự thành viên (1-indexed: 1, 2, 3, 4, 5...)
 * @param months Số tháng đóng (3, 6, 12)
 * @param baseWage Mức lương cơ sở (mặc định 2.340.000)
 * @returns Mức đóng (VNĐ)
 */
export function getBHYTMemberFee(index: number, months: number = 12, baseWage: number = DEFAULT_BASE_WAGE): number {
  if (index < 1) return 0;
  
  // Mức đóng chuẩn 1 tháng cho người thứ nhất = 4.5% lương cơ sở
  const monthlyStandard = baseWage * 0.045;
  
  let rate = 1.0;
  switch (index) {
    case 1:
      rate = 1.0;
      break;
    case 2:
      rate = 0.7;
      break;
    case 3:
      rate = 0.6;
      break;
    case 4:
      rate = 0.5;
      break;
    default:
      rate = 0.4; // Người thứ 5 trở đi
      break;
  }
  
  return Math.round(monthlyStandard * rate * months);
}

/**
 * Nhận mô tả phần trăm giảm đóng dựa trên thứ tự thành viên
 */
export function getDiscountDescription(index: number): string {
  switch (index) {
    case 1: return "Người thứ nhất (100% mức đóng)";
    case 2: return "Người thứ hai (70% mức đóng - giảm 30%)";
    case 3: return "Người thứ ba (60% mức đóng - giảm 40%)";
    case 4: return "Người thứ tư (50% mức đóng - giảm 50%)";
    default: return `Người thứ ${index} trở đi (40% mức đóng - giảm 60%)`;
  }
}

/**
 * Định dạng số thành VNĐ
 */
export function formatVND(amount: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND'
  }).format(amount);
}

/**
 * Định dạng ngày giờ
 */
export function formatDate(dateString: string): string {
  try {
    const d = new Date(dateString);
    return new Intl.DateTimeFormat('vi-VN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    }).format(d);
  } catch (e) {
    return dateString;
  }
}
