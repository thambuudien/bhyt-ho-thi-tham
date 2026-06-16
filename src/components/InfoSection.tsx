/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BookOpen, Shield, HelpCircle, Heart, FileText, CheckCircle, Award, Clock, Play, Youtube, Award as VideoIcon } from 'lucide-react';

export default function InfoSection() {
  return (
    <div className="space-y-8" id="info-handbook-container">
      {/* 1. Introductory Hero Bannner */}
      <div className="bg-gradient-to-br from-emerald-800 to-emerald-950 text-white rounded-2xl p-6 sm:p-8 relative overflow-hidden shadow-md" id="info-hero">
        <div className="relative z-10 max-w-2xl">
          <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
            Cẩm nang y tế & an sinh xã hội
          </span>
          <h2 className="text-xl sm:text-2xl font-display font-bold mt-3 tracking-tight">
            Hiểu Đúng Về Quyền Lợi & Cách Đóng BHYT Hộ Gia Đình
          </h2>
          <p className="text-xs text-slate-200 mt-2 leading-relaxed">
            Bảo hiểm y tế (BHYT) hộ gia đình là người bạn bảo vệ tài chính sức khỏe của cả nhà trước những rủi ro đau ốm bất ngờ. Hãy cùng Đại lý Hồ Thị Thắm tìm hiểu nhanh các chính sách mới nhất tại thôn Phú Mỹ, xã Tiến Thắng, Hà Nội.
          </p>
        </div>
        {/* Subtle decorative elements */}
        <div className="absolute right-0 bottom-0 opacity-10 translate-x-10 translate-y-10 shrink-0">
          <BookOpen className="w-80 h-80" />
        </div>
      </div>

      {/* Video Introduction Highlight Section */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm overflow-hidden" id="video-introduction-section">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="aspect-video w-full rounded-xl overflow-hidden bg-slate-950 shadow-md border border-slate-200 relative group">
              <iframe
                title="Phóng sự giới thiệu chị Thắm Bưu điện VHX"
                src="https://www.youtube.com/embed/x-btCbzxizo"
                className="absolute inset-0 w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-red-600 bg-red-50 border border-red-100 px-2.5 py-1 rounded-full uppercase tracking-wider">
                <Youtube className="w-3.5 h-3.5 fill-red-600" /> Phóng Sự VTV/Bưu Điện
              </span>
              <span className="text-slate-400 text-xs">• 3 phút giới thiệu</span>
            </div>
            
            <h3 className="text-lg font-display font-extrabold text-slate-900 leading-tight">
              Video Giới Thiệu Chị Hồ Thị Thắm — Hành Trình Đồng Hành Quyền Lợi BHYT
            </h3>
            
            <p className="text-xs text-slate-500 leading-relaxed">
              Trực tiếp theo dõi phóng sự chân thực về Chị Hồ Thị Thắm tại <strong>Bưu điện Văn hoá Xã Tự Lập</strong>. Video ghi lại những hoạt động tận tụy hàng ngày, tư vấn tận tâm cho từng hộ gia đình và quy trình lập biên lai nộp tiền BHYT chuẩn quốc gia nhanh gọn, uy tín tuyệt đối cho bà con.
            </p>

            <div className="p-3.5 bg-slate-50 border border-slate-100 rounded-xl space-y-2">
              <h4 className="text-xs font-bold text-slate-850 flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                Nội dung phóng sự nổi bật:
              </h4>
              <ul className="text-[11px] text-slate-500 space-y-1.5 list-disc pl-4">
                <li>Quy trình tra cứu mã số BHXH/BHYT trực tuyến chính xác.</li>
                <li>Công tác thu nhận và đồng hành an sinh tại bưu cục xã.</li>
                <li>Nhận diện biên lai thu tiền BHYT chính thức của Bưu điện Việt Nam.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Key Benefits Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5" id="benefits-grid">
        <div className="p-5 bg-white border border-slate-150 rounded-2xl shadow-xs flex gap-4">
          <div className="p-3 bg-blue-50 text-blue-700 rounded-xl shrink-0 h-fit">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-xs sm:text-sm text-slate-900">Chi Trả Khám Chữa Bệnh</h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Hưởng 80% chi phí khám chữa bệnh đúng tuyến (trong danh mục BHXH chi trả). Giúp giảm gánh nặng viện phí lên đến hàng chục, hàng trăm triệu đồng khi nằm viện.
            </p>
          </div>
        </div>

        <div className="p-5 bg-white border border-slate-150 rounded-2xl shadow-xs flex gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-700 rounded-xl shrink-0 h-fit">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-xs sm:text-sm text-slate-900">Giảm Trừ Lũy Tiến</h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Nhà nước khuyến khích đóng cả hộ gia đình: Thành viên 2 giảm 30%, Tv 3 giảm 40%, Tv 4 giảm 50%, Tv 5 trở đi chỉ đóng 40%. Các thành viên không bắt buộc đóng cùng ngày, chỉ cần tham gia trong cùng năm tài chính vẫn được tính giảm trừ lũy tiến đầy đủ.
            </p>
          </div>
        </div>

        <div className="p-5 bg-white border border-slate-150 rounded-2xl shadow-xs flex gap-4">
          <div className="p-3 bg-amber-50 text-amber-700 rounded-xl shrink-0 h-fit">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-xs sm:text-sm text-slate-900">Gia Hạn Không Ngắt Quãng</h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Đóng gia hạn tối thiểu 10 ngày trước khi thẻ cũ hết hạn giúp duy trì quyền lợi liên tục, tính số năm tham gia liên tục để hưởng chế độ cao hơn.
            </p>
          </div>
        </div>
      </div>

      {/* 3. Guide & Documentation info */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" id="documentation-content">
        <div className="p-6 bg-white border border-slate-150 rounded-2xl" id="doc-requirements">
          <h3 className="text-sm font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <FileText className="w-4.5 h-4.5 text-blue-600" />
            Hồ Sơ Cần Thiết Khi Làm Gia Hạn BHYT
          </h3>
          <p className="text-xs text-slate-500 mb-4 leading-relaxed">
            Khi đăng ký qua Đại lý Hồ Thị Thắm, hồ sơ được tối giản hóa tối đa để hỗ trợ bà con thôn Phú Mỹ, xã Tiến Thắng:
          </p>

          <ul className="space-y-3.5 text-xs text-slate-700">
            <li className="flex items-start gap-2.5">
              <CheckCircle className="w-4.5 h-4.5 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                <strong>Căn cước công dân (CCCD)</strong> hoặc Mã định danh cá nhân của các thành viên gia hạn.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle className="w-4.5 h-4.5 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                <strong>Mã số bảo hiểm xã hội (10 số)</strong> - Thường in trực tiếp trên thẻ BHYT cũ hoặc giấy đăng ký tạm trú.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle className="w-4.5 h-4.5 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                <strong>Thông tin cư trú (Không cần nộp giấy)</strong>, chỉ cần khai báo địa chỉ để Đại lý kiểm tra mã số trực tuyến trên cổng dữ liệu dân cư.
              </span>
            </li>
          </ul>

          <div className="p-4 bg-blue-50/50 border border-blue-100 rounded-xl text-xs text-blue-800 mt-5">
            <strong>💡 Mẹo nhỏ cho bà con:</strong> Không cần nhớ mã số thẻ! Chỉ cần chụp ảnh chiếc thẻ giấy BHYT cũ hoặc CCCD gửi trực tiếp qua Zalo <strong>0978333963</strong>, chị Thắm sẽ tự động tra cứu mã số BHXH trên hệ thống quốc gia cho gia đình mình.
          </div>
        </div>

        <div className="p-6 bg-white border border-slate-150 rounded-2xl" id="payment-instructions">
          <h3 className="text-sm font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <Heart className="w-4.5 h-4.5 text-rose-500" />
            Các Bước Thanh Toán & Nhận Biên Lai Thu Tiền
          </h3>

          <div className="relative border-l border-slate-100 pl-4 ml-2 space-y-5" id="timeline">
            <div className="relative">
              <span className="absolute -left-7 top-0.5 w-6 h-6 rounded-full bg-blue-100 text-blue-700 text-xs font-bold flex items-center justify-center">1</span>
              <h4 className="font-semibold text-xs sm:text-sm text-slate-900">Khai báo & Tính phí trực tuyến</h4>
              <p className="text-xs text-slate-500 mt-1">
                Sử dụng bảng tính phí của website này để biết chính xác số tiền gia đình cần nộp sau giảm trừ. Điền thông tin nộp tờ khai.
              </p>
            </div>

            <div className="relative">
              <span className="absolute -left-7 top-0.5 w-6 h-6 rounded-full bg-blue-100 text-blue-700 text-xs font-bold flex items-center justify-center">2</span>
              <h4 className="font-semibold text-xs sm:text-sm text-slate-900">Nộp tiền / Chuyển khoản đến Đại lý</h4>
              <p className="text-xs text-slate-500 mt-1">
                Nộp trực tiếp tiền mặt tại Bưu điện Văn hóa Xã Tự Lập hoặc chuyển khoản đến tài khoản được chị Thắm hướng dẫn sau khi liên hệ Zalo 0978.333.963.
              </p>
            </div>

            <div className="relative">
              <span className="absolute -left-7 top-0.5 w-6 h-6 rounded-full bg-blue-100 text-blue-700 text-xs font-bold flex items-center justify-center">3</span>
              <h4 className="font-semibold text-xs sm:text-sm text-slate-900">Nhận Biên Lai Thu Tiền Điện Tử</h4>
              <p className="text-xs text-slate-500 mt-1">
                Chị Thắm lập biên lai thu tiền chính thức từ hệ thống Bưu Điện Việt Nam, đẩy tiền lên cục BHXH. Thẻ BHYT lập tức gia hạn trong ngày.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Frequently Asked Questions (FAQ) */}
      <div className="p-6 bg-white border border-slate-150 rounded-2xl" id="faq-section">
        <h3 className="text-sm font-semibold text-slate-900 mb-5 flex items-center gap-2">
          <HelpCircle className="w-4.5 h-4.5 text-blue-600" />
          Hỏi Đáp Nhanh Cho Người Dân Xã Tiến Thắng
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs" id="faq-grid">
          <div className="p-4 bg-slate-50 rounded-xl">
            <h4 className="font-semibold text-slate-900">1. Nếu quá hạn đóng BHYT thì thẻ cũ còn dùng được không?</h4>
            <p className="text-slate-500 mt-1.5 leading-relaxed">
              Khi để thẻ quá hạn, quyền lợi sử dụng khám bệnh sẽ tạm thời bị ngắt quãng đến khi đóng tiền mới. Trẻ nhỏ và người cao tuổi có hoàn cảnh đau yếu cần tránh tuyệt đối trường hợp hết hạn này. Hãy gia hạn trước 10 ngày để thẻ thông suốt.
            </p>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl">
            <h4 className="font-semibold text-slate-900">2. Đăng ký trực tuyến thì dùng thẻ gì đi khám bệnh? Hoạt động thế nào?</h4>
            <p className="text-slate-500 mt-1.5 leading-relaxed">
              Hiện nay Bảo hiểm xã hội Việt Nam chủ yếu triển khai sử dụng Căn cước công dân (CCCD) gắn chíp thay thế hoàn toàn cho thẻ giấy truyền thống, kết hợp tra cứu định danh qua ứng dụng VssID. Việc gia hạn trực tuyến sẽ cập nhật trực tiếp hạn sử dụng mới lên hệ thống quốc gia tức thì, quý khách chỉ cần mang CCCD gắn chíp đi khám bệnh vô cùng tiện lợi.
            </p>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl">
            <h4 className="font-semibold text-slate-900">3. Tại sao mức phí đóng của tôi mỗi năm lại có sự thay đổi?</h4>
            <p className="text-slate-500 mt-1.5 leading-relaxed">
              Mức đóng BHYT hộ gia đình được tính bằng 4.5% mức lương cơ sở quy định bởi Chính phủ. Khi lương cơ sở điều chỉnh (như mức tăng lên 2.340.000đ từ tháng 7/2024), mức phí đóng BHYT tương ứng tăng theo tỉ lệ. Bù lại quyền lợi chi trả mức trần kỹ thuật cao khi đi viện cũng được tăng mạnh tương ứng.
            </p>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl">
            <h4 className="font-semibold text-slate-900">4. Đại lý bưu điện xã khác có đóng được ở xã Tiến Thắng không?</h4>
            <p className="text-slate-500 mt-1.5 leading-relaxed">
              Khách hàng cư trú ở bất kỳ đâu trên địa bàn huyện Mê Linh, thành phố Hà Nội hay cả nước đều có thể gia hạn liên thông trực tuyến thông qua hệ thống Bưu điện VHX Tự Lập do chị Hồ Thị Thắm đảm nhiệm xử lý. Cực kỳ nhanh chóng, thông suốt.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
