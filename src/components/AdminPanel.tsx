/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  FileDown, RefreshCw, CheckCircle2, AlertCircle, XCircle, Search, Trash2, Eye, 
  Mail, Phone, Clock, MessageSquare, Copy, Check, Users, MapPin, 
  Lock, Unlock, LogOut, ShieldAlert
} from 'lucide-react';
import { formatVND, formatDate } from '../utils';
import { Submission } from '../types';
import { useToast } from './Toast';

export default function AdminPanel() {
  const { success, error, warning, info } = useToast();
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedResponseText, setCopiedResponseText] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Authentication state
  const [passcode, setPasscode] = useState('');
  const [inputPasscode, setInputPasscode] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authError, setAuthError] = useState('');

  const fetchSubmissionsWithAuth = async (code: string) => {
    setLoading(true);
    try {
      const res = await fetch("/api/submissions", {
        headers: {
          "Authorization": `Bearer ${code}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setSubmissions(data);
      } else if (res.status === 401 || res.status === 403) {
        setIsAuthenticated(false);
        localStorage.removeItem('admin_passcode');
        setAuthError('Phiên làm việc hết hạn hoặc mật khẩu đã thay đổi.');
      }
    } catch (err) {
      console.error("Error fetching submissions:", err);
    } finally {
      setLoading(false);
    }
  };

  const testPasscode = async (code: string) => {
    setCheckingAuth(true);
    setAuthError('');
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode: code })
      });
      if (res.ok) {
        localStorage.setItem('admin_passcode', code);
        setPasscode(code);
        setIsAuthenticated(true);
        success('Đăng nhập trang quản trị thành công!', 'Đại lý Hồ Thị Thắm');
        // fetch submissions with this code
        await fetchSubmissionsWithAuth(code);
      } else {
        localStorage.removeItem('admin_passcode');
        setAuthError('Mật khẩu của bạn không chính xác. Hãy nhập lại.');
        setIsAuthenticated(false);
        error('Mật khẩu truy cập không chính xác.', 'Lỗi đăng nhập');
      }
    } catch (err) {
      console.error(err);
      setAuthError('Không kết nối được tới máy chủ bảo mật.');
      error('Không kết nối được tới cổng bảo mật.', 'Lỗi kết nối');
    } finally {
      setCheckingAuth(false);
    }
  };

  useEffect(() => {
    const saved = localStorage.getItem('admin_passcode');
    if (saved) {
      testPasscode(saved);
    } else {
      setCheckingAuth(false);
    }
  }, []);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputPasscode.trim()) {
      setAuthError('Vui lòng nhập mật khẩu.');
      return;
    }
    testPasscode(inputPasscode.trim());
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_passcode');
    setPasscode('');
    setInputPasscode('');
    setIsAuthenticated(false);
    setSubmissions([]);
    setSelectedSubmission(null);
    info('Đã đăng xuất tài khoản quản trị viên.', 'Đăng xuất');
  };

  const fetchSubmissions = async () => {
    if (passcode) {
      await fetchSubmissionsWithAuth(passcode);
    }
  };

  // Filter submissions by customer name or phone
  const filteredSubmissions = submissions.filter(sub => {
    const q = searchQuery.toLowerCase();
    return (
      sub.customerName.toLowerCase().includes(q) ||
      sub.phone.includes(q) ||
      sub.id.toLowerCase().includes(q)
    );
  });

  // Calculate statistics
  const totalCount = submissions.length;
  const pendingCount = submissions.filter(s => s.status === 'pending').length;
  const processedCount = submissions.filter(s => s.status === 'processed').length;
  const totalAmountCollected = submissions
    .filter(s => s.status === 'processed')
    .reduce((sum, s) => sum + s.totalFee, 0);

  // Update status handler
  const handleUpdateStatus = async (id: string, nextStatus: 'pending' | 'processed' | 'cancelled') => {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/submissions/${id}/status`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${passcode}`
        },
        body: JSON.stringify({ status: nextStatus })
      });

      if (res.ok) {
        const updated = await res.json();
        // Update local list
        setSubmissions(prev => prev.map(s => s.id === id ? updated : s));
        if (selectedSubmission && selectedSubmission.id === id) {
          setSelectedSubmission(updated);
        }
        success(`Đã cập nhật trạng thái hồ sơ sang "${nextStatus === 'processed' ? 'Đã duyệt đóng tiền' : nextStatus === 'cancelled' ? 'Đã hủy' : 'Đang xử lý'}" thành công!`, 'Cập nhật trạng thái');
      } else {
        error('Cập nhật trạng thái hồ sơ thất bại.', 'Lỗi hệ thống');
      }
    } catch (err) {
      console.error("Error updating status:", err);
      error('Cập nhật trạng thái xảy ra lỗi kết nối.', 'Lỗi kết nối');
    } finally {
      setUpdatingId(null);
    }
  };

  // Delete submission handler
  const handleDelete = async (id: string) => {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa hồ sơ đăng ký ${id}?`)) return;
    
    try {
      const res = await fetch(`/api/submissions/${id}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${passcode}`
        }
      });

      if (res.ok) {
        setSubmissions(prev => prev.filter(s => s.id !== id));
        if (selectedSubmission && selectedSubmission.id === id) {
          setSelectedSubmission(null);
        }
        success(`Đã xóa hồ sơ đăng ký ${id} thành công!`, 'Xóa hồ sơ');
      } else {
        error('Xóa hồ sơ đăng ký thất bại.', 'Lỗi xóa');
      }
    } catch (err) {
      console.error("Error deleting:", err);
      error('Xóa hồ sơ xảy ra lỗi kết nối.', 'Lỗi kết nối');
    }
  };


  // Quick Seed Handler for first demo
  const handleSeedDemoData = async () => {
    const demoSubmissions = [
      {
        customerName: "Nguyễn Văn Hùng",
        phone: "0915234567",
        email: "hungnv@gmail.com",
        address: "Thôn Phú Mỹ, xã Tiến Thắng, Mê Linh, Hà Nội",
        durationMonths: 12,
        members: [
          { id: "demo-1", fullName: "Nguyễn Văn Hùng", bhytNumber: "GD40101990", birthDate: "12/05/1980", relation: "Chủ hộ", fee: 1263600 },
          { id: "demo-2", fullName: "Phan Thị Lan", bhytNumber: "GD40101991", birthDate: "03/11/1984", relation: "Vợ", fee: 884520 },
          { id: "demo-3", fullName: "Nguyễn Minh Khang", bhytNumber: "TE40101992", birthDate: "20/07/2015", relation: "Con", fee: 758160 }
        ],
        totalFee: 2906280,
        discountAmount: 884520,
        notes: "Gia đình muốn gia hạn sớm 1 tháng trước khi hết hạn."
      },
      {
        customerName: "Lê Thị Hồng",
        phone: "0868123987",
        email: "hongle95@gmail.com",
        address: "Thôn Bạch Trữ, xã Tiến Thắng, Mê Linh, Hà Nội",
        durationMonths: 6,
        members: [
          { id: "demo-4", fullName: "Lê Thị Hồng", bhytNumber: "GD40112134", birthDate: "15/09/1995", relation: "Chủ hộ", fee: 631800 }
        ],
        totalFee: 631800,
        discountAmount: 0,
        notes: "Chụp thẻ cũ gửi qua Zalo rồi nhờ Thắm rà soát mã lại."
      }
    ];

    for (const item of demoSubmissions) {
      try {
        await fetch("/api/submissions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(item)
        });
      } catch (err) {
        console.error(err);
      }
    }
    fetchSubmissions();
    success('Đã nạp thành công 2 hồ sơ mẫu phục vụ kiểm tra hệ thống!', 'Dữ liệu mẫu');
  };

  const copyText = (text: string, type: 'email' | 'response') => {
    navigator.clipboard.writeText(text);
    if (type === 'email') {
      setCopiedEmail(true);
      success('Đã sao chép email khách hàng: ' + text, 'Sao chép');
      setTimeout(() => setCopiedEmail(false), 2000);
    } else {
      setCopiedResponseText(true);
      success('Đã sao chép nội dung tin nhắn hướng dẫn nộp tiền!', 'Sao chép');
      setTimeout(() => setCopiedResponseText(false), 2000);
    }
  };

  const exportCSV = () => {
    // Generate simple csv file content
    let csvContent = "\uFEFF"; // BOM for Vietnamese excel compatibility
    csvContent += "Mã hồ sơ,Họ tên khách hàng,SĐT/Zalo,Email,Địa chỉ,Thời hạn (Tháng),Số người đóng,Tổng phí (VNĐ),Trạng thái,Ngày tạo\n";
    
    submissions.forEach(sub => {
      const row = [
        sub.id,
        `"${sub.customerName}"`,
        `"${sub.phone}"`,
        `"${sub.email}"`,
        `"${sub.address}"`,
        sub.durationMonths,
        sub.members.length,
        sub.totalFee,
        sub.status === 'processed' ? "Đã duyệt" : sub.status === 'cancelled' ? "Đã hủy" : "Chờ thanh toán",
        sub.createdAt
      ];
      csvContent += row.join(",") + "\n";
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `BHYT-HoGiaDinh-Hotham-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    success(`Đã xuất báo cáo ${submissions.length} hồ sơ ra tệp tin Excel (.csv) thành công!`, 'Xuất Excel');
  };

  if (checkingAuth) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-slate-500" id="admin-auth-loading">
        <RefreshCw className="w-8 h-8 animate-spin text-blue-600 mb-4" />
        <span className="text-sm font-medium">Đang kiểm tra bảo mật cổng đại lý...</span>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto py-12" id="admin-auth-container">
        <div className="bg-white border border-slate-200 shadow-xl rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-2">
              <Lock className="w-6 h-6" />
            </div>
            <h3 className="font-display font-bold text-slate-900 text-lg">Cổng Quản Trị Đại Lý Thu</h3>
            <p className="text-xs text-slate-500 max-w-xs mx-auto">
              Vui lòng nhập Mật mã quản trị của bạn để xem và quản lý hồ sơ đăng ký gia hạn BHYT.
            </p>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-4" id="admin-login-form">
            <div>
              <label htmlFor="admin-secret" className="block text-xs font-semibold text-slate-600 mb-1.5">
                Mật mã bảo vệ cổng đại lý
              </label>
              <input
                type="password"
                id="admin-secret"
                placeholder="Nhập mã bảo mật..."
                value={inputPasscode}
                onChange={(e) => setInputPasscode(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-sm text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:bg-white transition-all"
                autoFocus
              />
            </div>

            {authError && (
              <div className="p-3 bg-rose-50 border border-rose-100/60 text-rose-700 text-xs rounded-lg flex items-start gap-2" id="admin-auth-error">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-2.5 px-4 bg-blue-700 hover:bg-blue-800 text-white text-xs sm:text-sm font-semibold rounded-xl text-center active:scale-99 transition-all cursor-pointer flex items-center justify-center gap-2 shadow-md shadow-blue-500/10"
              id="admin-auth-submit"
            >
              <Unlock className="w-4 h-4" />
              Xác nhận quyền truy cập
            </button>
          </form>

          <div className="pt-4 border-t border-slate-100 text-center">
            <p className="text-[10px] text-slate-400">
              Gợi ý: Dùng mật khẩu mặc định <strong className="text-slate-600 select-all">ThamBHYT2026</strong> để thử nghiệm hoặc cấu hình trường <strong className="text-slate-500 font-mono">ADMIN_PASSCODE</strong>.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" id="admin-panel-portal">
      {/* 1. Header & Quick Seed Action */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200/50 px-2 py-0.5 rounded">
              <CheckCircle2 className="w-3 h-3 text-emerald-500" /> Hệ thống bảo mật
            </span>
          </div>
          <h2 className="text-lg font-display font-bold text-slate-950 tracking-tight mt-1.5">Cổng Kiểm Soát Hồ Sơ Đại Lý</h2>
          <p className="text-xs text-slate-400 mt-0.5">Dành riêng cho chị Hồ Thị Thắm đối soát thông báo phí và gửi phản hồi y tế</p>
        </div>
        <div className="flex gap-2">
          {submissions.length === 0 && (
            <button
              onClick={handleSeedDemoData}
              className="py-1.5 px-3 bg-blue-50 text-blue-700 text-xs font-semibold rounded-lg hover:bg-blue-100 border border-blue-200"
            >
              Nạp mẫu dữ liệu nháp
            </button>
          )}
          <button
            onClick={fetchSubmissions}
            className="p-2 border border-slate-200 text-slate-600 hover:text-slate-900 rounded-lg bg-white shrink-0 hover:bg-slate-50 transition-all active:scale-95 flex items-center gap-1 text-xs"
            title="Làm mới dữ liệu"
          >
            <RefreshCw className="w-4 h-4" />
            Làm mới
          </button>
          {submissions.length > 0 && (
            <button
              onClick={exportCSV}
              className="py-1.5 px-3 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 shadow-sm"
              id="export-csv-btn"
            >
              <FileDown className="w-4 h-4" />
              Xuất tệp Excel
            </button>
          )}
          <button
            onClick={handleLogout}
            className="p-2 border border-slate-200 text-rose-600 hover:bg-rose-50 hover:text-rose-700 rounded-lg bg-white shrink-0 transition-all active:scale-95 flex items-center gap-1 text-xs font-semibold cursor-pointer"
            title="Đăng xuất khỏi cổng quản lý"
            id="admin-logout-btn"
          >
            <LogOut className="w-4 h-4" />
            Đăng xuất
          </button>
        </div>
      </div>


      {/* 2. Stats Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="admin-stats-bento">
        <div className="p-4 bg-white border border-slate-150 rounded-2xl flex items-center justify-between">
          <div>
            <span className="block text-[10px] uppercase font-bold tracking-wider text-slate-400">Tổng số hồ sơ tiếp nhận</span>
            <span className="block text-2xl font-mono font-bold text-slate-950 mt-1">{totalCount}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 bg-white border border-slate-150 rounded-2xl flex items-center justify-between">
          <div>
            <span className="block text-[10px] uppercase font-bold tracking-wider text-slate-400">Chờ thanh toán & Xử lý</span>
            <span className="block text-2xl font-mono font-bold text-amber-600 mt-1">{pendingCount}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 bg-white border border-slate-150 rounded-2xl flex items-center justify-between">
          <div>
            <span className="block text-[10px] uppercase font-bold tracking-wider text-slate-400">Đã hoàn tất gia hạn</span>
            <span className="block text-2xl font-mono font-bold text-emerald-600 mt-1">{processedCount}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 bg-white border border-slate-150 rounded-2xl flex items-center justify-between">
          <div>
            <span className="block text-[10px] uppercase font-bold tracking-wider text-slate-400">Tiền đóng phí đã duyệt</span>
            <span className="block text-xl font-mono font-bold text-blue-700 mt-1.5">{formatVND(totalAmountCollected)}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* 3. Submissions Table & Details Drawer Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="dashboard-workspace">
        {/* Submissions List (Left Col) */}
        <div className="lg:col-span-7 bg-white border border-slate-150 rounded-2xl overflow-hidden shadow-xs" id="table-col">
          <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between gap-3">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Danh sách tờ khai trực tuyến</h3>
            
            <div className="relative max-w-xs w-full">
              <input
                type="text"
                placeholder="Tìm hồ sơ..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg py-1 px-3 pl-8 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            </div>
          </div>

          <div className="overflow-x-auto min-h-[300px]" id="submissions-table-wrap">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 text-slate-400 text-xs">
                <RefreshCw className="w-6 h-6 animate-spin text-slate-300 mb-2" />
                Đang tải danh sách hồ sơ...
              </div>
            ) : filteredSubmissions.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-slate-400 text-xs text-center px-4">
                <AlertCircle className="w-6 h-6 text-slate-300 mb-2" />
                Không có hồ sơ nào khớp với điều kiện tìm kiếm. <br />
                {submissions.length === 0 && <span className="text-slate-400 text-[10px] block mt-1">Chưa có ai gửi đăng ký trên landing page của bạn.</span>}
              </div>
            ) : (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50/50 border-b border-slate-100 text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
                    <th className="py-3 px-4">Mã số thẻ / Họ Tên</th>
                    <th className="py-3 px-4">Sơ đồ nhà</th>
                    <th className="py-3 px-4">Tổng tiền</th>
                    <th className="py-3 px-4">Trạng thái</th>
                    <th className="py-3 px-4 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredSubmissions.map((sub) => {
                    const statusClass = sub.status === 'processed' 
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-100'
                      : sub.status === 'cancelled'
                        ? 'bg-slate-100 text-slate-600 border-slate-200'
                        : 'bg-amber-50 text-amber-800 border-amber-100';
                    const statusText = sub.status === 'processed' 
                      ? 'Đã duyệt' 
                      : sub.status === 'cancelled' 
                        ? 'Đã hủy' 
                        : 'Đợi nộp tiền';

                    return (
                      <tr 
                        key={sub.id} 
                        onClick={() => setSelectedSubmission(sub)}
                        className={`hover:bg-slate-50/75 cursor-pointer transition-colors ${selectedSubmission?.id === sub.id ? 'bg-blue-50/30' : ''}`}
                      >
                        <td className="py-3 px-4">
                          <span className="block font-bold text-slate-900">{sub.customerName}</span>
                          <span className="block text-[10px] font-mono text-slate-400 mt-1">{sub.id}</span>
                        </td>
                        <td className="py-3 px-4 text-slate-500">
                          {sub.members.length} người • {sub.durationMonths} tháng
                        </td>
                        <td className="py-3 px-4 font-mono font-bold text-slate-900">
                          {formatVND(sub.totalFee)}
                        </td>
                        <td className="py-3 px-4">
                          <span className={`inline-block text-[10px] font-semibold tracking-wide border px-2 py-0.5 rounded-full ${statusClass}`}>
                            {statusText}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                            <button
                              onClick={() => setSelectedSubmission(sub)}
                              className="p-1.5 hover:bg-slate-100 rounded-md text-slate-500 hover:text-blue-600"
                              title="Xem chi tiết"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(sub.id)}
                              className="p-1.5 hover:bg-rose-50 rounded-md text-slate-400 hover:text-rose-600"
                              title="Xóa hồ sơ"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Detailed Drawer (Right Col) */}
        <div className="lg:col-span-5" id="drawer-col">
          {selectedSubmission ? (
            <div className="bg-white border border-slate-150 rounded-2xl overflow-hidden shadow-xs p-5 space-y-6" id="detailed-drawer">
              {/* Drawer header */}
              <div className="flex justify-between items-start border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] font-bold text-slate-400">{selectedSubmission.id}</span>
                    <span className="text-slate-300">|</span>
                    <span className="text-[10px] text-slate-500">{formatDate(selectedSubmission.createdAt)}</span>
                  </div>
                  <h4 className="font-display font-bold text-base text-slate-950 mt-1">{selectedSubmission.customerName}</h4>
                </div>
                <button
                  onClick={() => setSelectedSubmission(null)}
                  className="p-1 text-slate-400 hover:text-slate-900 rounded-md"
                >
                  Đóng
                </button>
              </div>

              {/* Status workflow buttons */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Trạng thái quy trình quản trị
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => handleUpdateStatus(selectedSubmission.id, 'pending')}
                    className={`py-2 px-1 text-center text-[10px] font-bold rounded-lg border uppercase tracking-wider transition-all ${
                      selectedSubmission.status === 'pending'
                        ? 'bg-amber-50 border-amber-300 text-amber-700'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    Chờ đóng tiền
                  </button>
                  <button
                    onClick={() => handleUpdateStatus(selectedSubmission.id, 'processed')}
                    className={`py-2 px-1 text-center text-[10px] font-bold rounded-lg border uppercase tracking-wider transition-all ${
                      selectedSubmission.status === 'processed'
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    Đã gia hạn
                  </button>
                  <button
                    onClick={() => handleUpdateStatus(selectedSubmission.id, 'cancelled')}
                    className={`py-2 px-1 text-center text-[10px] font-bold rounded-lg border uppercase tracking-wider transition-all ${
                      selectedSubmission.status === 'cancelled'
                        ? 'bg-slate-100 border-slate-300 text-slate-700'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    Đã Hủy bỏ
                  </button>
                </div>
              </div>

              {/* Customer Contact Card */}
              <div className="p-3 bg-slate-50 rounded-xl space-y-2 text-xs">
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>SĐT/Zalo: <strong>{selectedSubmission.phone}</strong></span>
                  <a
                    href={`https://zalo.me/${selectedSubmission.phone}`}
                    target="_blank"
                    rel="noreferrer"
                    className="ml-auto text-[10px] text-blue-600 hover:underline font-semibold"
                  >
                    Mở Zalo chat ↗
                  </a>
                </div>
                {selectedSubmission.email && (
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">Email: <strong>{selectedSubmission.email}</strong></span>
                  </div>
                )}
                {selectedSubmission.address && (
                  <div className="flex items-start gap-2">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                    <span>Địa chỉ: <strong>{selectedSubmission.address}</strong></span>
                  </div>
                )}
                {selectedSubmission.notes && (
                  <div className="pt-2 border-t border-slate-200 mt-2 text-slate-600 italic text-[11px]">
                    "Ghi chú: {selectedSubmission.notes}"
                  </div>
                )}
              </div>

              {/* Members calculation card */}
              <div>
                <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Thủ tục danh sách nộp y tế ({selectedSubmission.members.length} người)</h5>
                <div className="border border-slate-150 rounded-xl overflow-hidden divide-y divide-slate-100 font-sans text-xs">
                  {selectedSubmission.members.map((m, index) => (
                    <div key={m.id} className="p-3 flex justify-between items-center bg-white">
                      <div>
                        <span className="block font-semibold text-slate-900">{index + 1}. {m.fullName}</span>
                        <span className="block text-[10px] font-mono text-slate-400 mt-0.5">Sinh: {m.birthDate || "N/A"} • Thẻ: {m.bhytNumber || "Chưa có"}</span>
                      </div>
                      <span className="font-mono text-slate-800">{formatVND(m.fee)}</span>
                    </div>
                  ))}
                  <div className="p-3 bg-slate-50 flex justify-between items-center font-semibold text-slate-900 border-t border-slate-200">
                    <span>Tổng tiền nộp đại lý:</span>
                    <span className="font-mono text-blue-700 font-bold">{formatVND(selectedSubmission.totalFee)}</span>
                  </div>
                </div>
              </div>

              {/* Gemini Email Draft Reply Box */}
              {selectedSubmission.draftEmail && (
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Biên lai hồi âm AI tự động gợi ý
                    </span>
                    <button
                      onClick={() => copyText(selectedSubmission.draftEmail || '', 'response')}
                      className="text-[11px] font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1"
                      id="copy-ai-draft-btn"
                    >
                      {copiedResponseText ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                          Đã sao chép!
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          Sao chép thư hồi âm
                        </>
                      )}
                    </button>
                  </div>
                  
                  <div className="p-4 bg-slate-950 text-slate-200 rounded-xl text-xs font-serif overflow-y-auto max-h-[180px] leading-relaxed whitespace-pre-wrap select-all selection:bg-blue-600 border border-slate-800">
                    {selectedSubmission.draftEmail}
                  </div>
                  <p className="text-[10px] text-slate-400">
                    Chị Thắm có thể sao chép thư trên để gửi Email hoặc nhắn trực tiếp qua Zalo của khách hàng nhanh chóng, nâng tầm chuyên nghiệp.
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-slate-50 border border-slate-200/50 border-dashed rounded-2xl py-20 px-4 text-center text-slate-400 text-xs" id="detailed-drawer-empty">
              <Eye className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              Chọn một bộ hồ sơ đăng ký từ danh sách bên trái để đối soát thông tin chi tiết và sao chép hồi âm tự động của AI.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
