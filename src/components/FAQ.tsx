/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { HelpCircle, ChevronDown, ChevronUp, ShieldCheck, Heart, Clock, CreditCard } from 'lucide-react';

interface FAQItem {
  question: string;
  answer: React.ReactNode;
  icon: React.ReactNode;
}

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqData: FAQItem[] = [
    {
      icon: <ShieldCheck className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />,
      question: "Ủy thác gia hạn trực tuyến thì có được cấp thẻ giấy mới không? Đi khám bệnh thế nào?",
      answer: (
        <div className="space-y-2">
          <p>
            <strong>Không cần in đổi phôi thẻ giấy mới.</strong> Theo quy định hiện hành của Bảo hiểm xã hội Việt Nam, hệ thống đã chuyển dịch hoàn toàn sang số hồ sơ điện tử liên thông quốc gia.
          </p>
          <p>
            Sau khi đóng tiền gia hạn qua Đại lý Hồ Thị Thắm, thời hạn hưởng BHYT mới của bà con lập tức được cập nhật trực tuyến trên hệ thống. Khi sinh bệnh hoặc điều trị tại viện, quý khách chỉ cần:
          </p>
          <ul className="list-disc pl-4 space-y-1 text-slate-600">
            <li>Xuất trình <strong>Căn cước công dân (CCCD) gắn chíp</strong> để quét mã vạch tích hợp.</li>
            <li>Hoặc mở ứng dụng di động <strong>VssID (Bảo hiểm xã hội số)</strong> để hiển thị thẻ BHYT điện tử trên điện thoại.</li>
          </ul>
        </div>
      )
    },
    {
      icon: <Clock className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />,
      question: "Sau bao lâu từ lúc gửi đăng ký thì hồ sơ được duyệt và phát sinh giá trị sử dụng?",
      answer: (
        <div className="space-y-2">
          <p>
            <strong>Xử lý trong vòng 24 giờ.</strong> Ngay sau khi quý khách nhắn tin xác nhận và hoàn tất đóng phí qua Zalo chị Thắm:
          </p>
          <ul className="list-disc pl-4 space-y-1 text-slate-600">
            <li>Hồ sơ được cập nhật lên cổng nghiệp vụ Bưu điện Việt Nam và liên kết trực tiếp sang Bảo hiểm xã hội quận/huyện.</li>
            <li>Quyền lợi khám chữa bệnh được tiếp tục gia hạn thông suốt, bảo vệ sức khỏe liên tục mà không lo gián đoạn.</li>
            <li>Biên lai điện tử chính thức từ Tổng công ty Bưu điện Việt Nam sẽ được gửi trực tiếp làm căn cứ đối soát minh bạch pháp lý 100%.</li>
          </ul>
        </div>
      )
    },
    {
      icon: <Heart className="w-4 h-4 text-rose-500 mt-0.5 shrink-0" />,
      question: "Tại sao nên tham gia BHYT đủ các thành viên trong hộ gia đình?",
      answer: (
        <div className="space-y-2">
          <p>
            Chi phí tham gia BHYT giảm trừ cực kỳ lớn khi đóng theo diện hộ gia đình để khuyến khích bà con chăm lo sức khỏe cả nhà:
          </p>
          <div className="bg-slate-50 border border-slate-100 p-3 rounded-lg text-xs space-y-1 text-slate-700">
            <p>• Người thứ 1 đóng: <strong>100%</strong> mức chuẩn Nhà nước</p>
            <p>• Người thứ 2 đóng: <strong>70%</strong> mức chuẩn</p>
            <p>• Người thứ 3 đóng: <strong>60%</strong> mức chuẩn</p>
            <p>• Người thứ 4 đóng: <strong>50%</strong> mức chuẩn</p>
            <p>• Từ người thứ 5 trở đi đóng: chỉ còn <strong>40%</strong> mức chuẩn</p>
          </div>
          <p>
            Ngoài ra, đóng bảo hiểm <strong>từ 5 năm liên tục trở lên</strong> sẽ được quỹ BHYT chi trả 100% chi phí khám chữa bệnh đúng tuyến đối với các hạng mục danh mục lớn (thay vì 80%), giúp giảm thiểu rủi ro tài chính một cách tuyệt đối cho hộ gia đình.
          </p>
        </div>
      )
    },
    {
      icon: <CreditCard className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />,
      question: "Quy trình chuyển tiền, nhận biên lai an toàn và tin cậy thế nào?",
      answer: (
        <div className="space-y-2">
          <p>
            Đại lý Hồ Thị Thắm hoạt động ủy quyền thu chính thức của <strong>Bưu điện Việt Nam (Vietnam Post)</strong> thuộc điểm Bưu điện Văn hóa Xã Tự Lập, Hà Nội. 
          </p>
          <p>
            Để đảm bảo an toàn tuyệt đối, sau khi điền tờ khai gia hạn trực tuyến:
          </p>
          <ul className="list-disc pl-4 space-y-1 text-slate-600">
            <li>Quý khách gửi nội dung tin nhắn tổng hợp qua Zalo Chị Thắm: <strong>0978 333 963</strong>.</li>
            <li>Nhận thông tin rà soát chính xác và số tài khoản Ngân hàng chính chủ.</li>
            <li>Sau khi giao dịch thành công, chị Thắm lập biên lai thu phí chính thống từ hệ thống phần mềm Bưu điện. Mã biên lai có thể tra cứu hóa đơn điện tử công khai trên Cổng Bưu điện Việt Nam.</li>
          </ul>
        </div>
      )
    },
    {
      icon: <HelpCircle className="w-4 h-4 text-purple-500 mt-0.5 shrink-0" />,
      question: "Đóng gộp muộn từ 1 - 3 tháng có làm mất quyền lợi BHYT liên tục không?",
      answer: (
        <p>
          Theo Luật Bảo hiểm Y tế, nếu thẻ cũ của bạn hết giá trị sử dụng và bạn thực hiện đăng ký gia hạn tiếp theo trong vòng <strong>30 ngày</strong> kể từ ngày hết hạn, quyền lợi của bạn được tính là <strong>liên tục hoàn toàn</strong>. Nếu quá thời hạn trên, thời gian tham gia liên tục bị ngắt quãng, có thể ảnh hưởng tới mốc tích lũy quyền lợi 5 năm liên tục. Do đó khuyến khích bà con đăng ký sớm trước ngày hết hạn từ 10 - 15 ngày.
        </p>
      )
    }
  ];

  const toggleItem = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <div className="bg-white border border-slate-200/85 rounded-2xl p-6 shadow-xs space-y-4" id="faq-card-panel">
      <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
        <HelpCircle className="w-5 h-5 text-blue-700" id="faq-title-icon" />
        <h3 className="font-display font-black text-slate-900 text-sm tracking-tight" id="faq-title">
          Câu Hỏi Thường Gặp (FAQ) - Gia Hạn BHYT
        </h3>
      </div>

      <div className="space-y-2.5" id="faq-items-accordion">
        {faqData.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div 
              key={idx} 
              className={`border rounded-xl transition-all duration-200 overflow-hidden ${
                isOpen ? 'border-blue-200 bg-blue-50/10' : 'border-slate-150 bg-slate-50/20 hover:border-slate-300'
              }`}
              id={`faq-item-wrapper-${idx}`}
            >
              <button
                type="button"
                onClick={() => toggleItem(idx)}
                className="w-full text-left py-3.5 px-4 flex items-start justify-between gap-3 font-semibold text-slate-800 hover:text-slate-950 transition-colors cursor-pointer"
                id={`faq-item-trigger-${idx}`}
              >
                <div className="flex items-start gap-2.5">
                  {item.icon}
                  <span className="text-xs sm:text-sm leading-snug">{item.question}</span>
                </div>
                {isOpen ? (
                  <ChevronUp className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                )}
              </button>

              {isOpen && (
                <div 
                  className="px-4 pb-4 pt-0 text-xs sm:text-[13px] text-slate-600 leading-relaxed border-t border-slate-150/40"
                  id={`faq-item-content-${idx}`}
                >
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="pt-2 text-center text-[10px] text-slate-400">
        Bà con cần thắc mắc thêm? Hãy trực tiếp gọi điện thoại hoặc gửi tin nhắn trao đổi qua Zalo Chị Thắm để được tư vấn chính xác.
      </div>
    </div>
  );
}
