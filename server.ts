import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

// Initialize Gemini Client
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("⚠️ Warning: GEMINI_API_KEY is not defined. AI email drafting will run in offline demo mode.");
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
};

const app = express();
const PORT = 3000;

app.use(express.json());

const SUBMISSIONS_FILE = path.join(process.cwd(), "submissions.json");

// Helper to read submissions
const readSubmissions = (): any[] => {
  try {
    if (!fs.existsSync(SUBMISSIONS_FILE)) {
      return [];
    }
    const data = fs.readFileSync(SUBMISSIONS_FILE, "utf-8");
    return JSON.parse(data);
  } catch (err) {
    console.error("Error reading submissions:", err);
    return [];
  }
};

// Helper to write submissions
const writeSubmissions = (submissions: any[]) => {
  try {
    fs.writeFileSync(SUBMISSIONS_FILE, JSON.stringify(submissions, null, 2), "utf-8");
  } catch (err) {
    console.error("Error writing submissions:", err);
  }
};

const ADMIN_PASSCODE = process.env.ADMIN_PASSCODE || "ThamBHYT2026";

// Middleware to protect admin routes
const requireAdmin = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ error: "Yêu cầu đăng nhập quản trị viên." });
  }
  const token = authHeader.replace("Bearer ", "");
  if (token !== ADMIN_PASSCODE) {
    return res.status(403).json({ error: "Mật khẩu quản trị không hợp lệ." });
  }
  next();
};

// API: Check health
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// API: Admin Login Verification
app.post("/api/admin/login", (req, res) => {
  const { passcode } = req.body;
  if (!passcode) {
    return res.status(400).json({ error: "Vui lòng nhập mật khẩu bí mật." });
  }
  if (passcode === ADMIN_PASSCODE) {
    return res.json({ success: true, token: ADMIN_PASSCODE });
  } else {
    return res.status(450).json({ error: "Mật khẩu không hợp lệ, vui lòng kiểm tra lại." });
  }
});

// API: Get all submissions
app.get("/api/submissions", requireAdmin, (req, res) => {
  const data = readSubmissions();
  res.json(data);
});


// API: Submit a registration and generate AI Email Draft
app.post("/api/submissions", async (req, res) => {
  try {
    const { customerName, phone, email, address, durationMonths, members, totalFee, discountAmount, notes } = req.body;

    if (!customerName || !phone) {
      return res.status(400).json({ error: "Họ tên và Số điện thoại là bắt buộc." });
    }

    const submissions = readSubmissions();
    const newId = `BHYT-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
    
    // Default AI response if Gemini fails/disabled
    let draftEmail = `Kính gửi anh/chị ${customerName},\n\n` +
      `Đại lý BHYT Hồ Thị Thắm xin chân thành cảm ơn anh/chị đã gửi yêu cầu gia hạn thẻ BHYT hộ gia đình cho các thành viên. Chúng tôi xin xác nhận thông tin đăng ký như sau:\n\n` +
      `- Đại lý thu: Hồ Thị Thắm - Bưu điện VHX Tự Lập, thôn Phú Mỹ, xã Tiến Thắng, Mê Linh, Hà Nội.\n` +
      `- Số người gia hạn: ${members?.length || 0} thành viên\n` +
      `- Thời hạn gia hạn: ${durationMonths} tháng\n` +
      `- Tổng số phí đóng: ${new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(totalFee || 0)}\n` +
      `- Tiết kiệm giảm trừ: ${new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(discountAmount || 0)}\n\n` +
      `Anh/chị vui lòng liên hệ trực tiếp qua số Zalo: 0978 333 963 để được hướng dẫn thanh toán nhanh chóng hoặc nộp tiền trực tiếp tại Bưu điện VHX Tự Lập.\n\n` +
      `Trân trọng,\nHồ Thị Thắm - Đại lý thu BHXH, BHYT`;

    // Try generating email with Gemini
    const aiClient = getGeminiClient();
    if (aiClient) {
      try {
        const membersListText = (members || []).map((m: any, idx: number) => {
          return `- TV ${idx + 1}: ${m.fullName} (${m.birthDate || "N/A"}), BHYT: ${m.bhytNumber || "Chưa rõ"}, Vai trò: ${m.relation || "Hộ viên"}, Phí đóng: ${new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(m.fee)}`;
        }).join("\n");

        const prompt = `Bạn là chị Hồ Thị Thắm, Đại lý thu BHXH, BHYT bưu điện VHX Tự Lập, thôn Phú Mỹ, xã Tiến Thắng, Hà Nội. Zalo: 0978333963, Email: xinchao@hotham.vn.
Hãy viết một email phản hồi vô cùng lịch sự, chi tiết và nhiệt tình gửi tới khách hàng tên "${customerName}" vừa gửi đăng ký gia hạn BHYT trực tuyến thông qua ứng dụng của bạn.

Thông tin khách hàng đăng ký:
- Tên khách hàng: ${customerName}
- Số điện thoại/Zalo: ${phone}
- Email nhận phản hồi: ${email || "Không cung cấp"}
- Số người tham gia gia hạn: ${members?.length || 0} thành viên
- Thời gian đóng: ${durationMonths} tháng
- Danh sách thành viên:\n${membersListText}
- Tổng số tiền cần thanh toán: ${new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(totalFee || 0)}
- Số tiền tiết kiệm do giảm trừ hộ gia đình: ${new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(discountAmount || 0)}
- Ghi chú từ khách hàng: ${notes || "Không có"}

Email cần cấu trúc chuẩn, ấm áp như sau:
1. Gặp mặt thân mật chào hỏi (như Chào anh/chị, xưng hô tôn trọng lịch thiệp).
2. Bày tỏ lòng biết ơn khi họ chọn đăng ký BHYT qua Đại lý thu trực tuyến của Đại lý Hồ Thị Thắm tại Bưu điện VHX Tự Lập. Nhấn mạnh sự tiện lợi, an tâm, phát hành thẻ nhanh chóng trực tiếp.
3. Bản tổng kết rành mạch chi tiết số thành viên đóng, mức phí từng người, tổng phí đóng hộ gia đình và tổng số tiền tiết kiệm được nhờ chính sách giảm trừ hộ gia đình của Nhà nước.
4. Hướng dẫn khách hàng 2 phương thức thanh toán:
   - Phương thức 1: Chuyển khoản ngân hàng. Hãy bảo họ nhắn Zalo 0978.333.963 để chị gửi thông tin số tài khoản của bưu điện hoặc cá nhân nhanh nhất, bảo đảm khớp tiền và quét mã QR chuyển khoản chính xác nhất.
   - Phương thức 2: Nộp tiền mặt trực tiếp tại Bưu điện Văn hóa Xã Tự Lập (Địa chỉ: thôn Phú Mỹ, xã Tiến Thắng, Mê Linh, Hà Nội). Gặp trực tiếp chị Hồ Thị Thắm.
5. Sau khi thanh toán, chụp ảnh màn hình chuyển khoản qua Zalo 0978.333.963 để chị lập biên bản thu tiền (hóa đơn chính thức) và nộp tiền vào hệ thống BHXH ngay lập tức, gia hạn thẻ ngay trong ngày!
6. Lời chúc sức khoẻ cho cả gia đình. Ký tên: Hồ Thị Thắm - Đại lý thu BHXH, BHYT bưu điện VHX Tự Lập.

Hãy dùng định dạng Markdown chuyên nghiệp, ngắt dòng đẹp đẽ, trình bày rõ ràng, không sử dụng code blocks trong thư. Hãy viết trực tiếp toàn bộ email.`;

        const response = await aiClient.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
        });
        
        if (response && response.text) {
          draftEmail = response.text;
        }
      } catch (aiErr) {
        console.error("Gemini call failed, defaulting to template:", aiErr);
      }
    }

    const newSubmission = {
      id: newId,
      customerName,
      phone,
      email: email || "",
      address: address || "",
      durationMonths,
      members: members || [],
      totalFee: totalFee || 0,
      discountAmount: discountAmount || 0,
      notes: notes || "",
      status: "pending",
      createdAt: new Date().toISOString(),
      draftEmail
    };

    submissions.push(newSubmission);
    writeSubmissions(submissions);

    res.status(201).json(newSubmission);
  } catch (error: any) {
    console.error("Error creating submission:", error);
    res.status(500).json({ error: "Có lỗi xảy ra trên hệ thống." });
  }
});

// API: Update submission status
app.post("/api/submissions/:id/status", requireAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!["pending", "processed", "cancelled"].includes(status)) {
      return res.status(400).json({ error: "Trạng thái không hợp lệ" });
    }

    const submissions = readSubmissions();
    const index = submissions.findIndex((s) => s.id === id);

    if (index === -1) {
      return res.status(404).json({ error: "Không tìm thấy bộ hồ sơ" });
    }

    submissions[index].status = status;
    writeSubmissions(submissions);

    res.json(submissions[index]);
  } catch (error) {
    console.error("Error updating status:", error);
    res.status(500).json({ error: "Có lỗi xảy ra" });
  }
});

// API: Delete submission
app.delete("/api/submissions/:id", requireAdmin, (req, res) => {

  try {
    const { id } = req.params;
    const submissions = readSubmissions();
    const filtered = submissions.filter((s) => s.id !== id);

    if (submissions.length === filtered.length) {
      return res.status(404).json({ error: "Không tìm thấy hồ sơ" });
    }

    writeSubmissions(filtered);
    res.json({ success: true, message: `Thành công xóa hồ sơ ${id}` });
  } catch (error) {
    console.error("Error deleting submission:", error);
    res.status(500).json({ error: "Có lỗi xảy ra" });
  }
});

// Setup Vite / Static Serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Server in progress running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
