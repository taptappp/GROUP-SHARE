const express = require('express');
const cors = require('cors');
const path = require('path');
const http = require('http');
const { authMiddleware } = require('./middleware/auth');
const { createRealtimeHub } = require('./realtime');
const { xacThucKetNoiRealtime } = require('./helpers/xac_thuc_realtime');
const { timKiemNguoiDung } = require('./services/nguoi_dung_dich_vu');

const app = express();
const PORT = process.env.PORT || 3000;
const realtimeHub = createRealtimeHub();
const server = http.createServer(app);

app.locals.realtimeHub = realtimeHub;

app.use(cors({
  origin: process.env.ALLOWED_ORIGIN || '*',
  methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json({ limit: process.env.JSON_BODY_LIMIT || '25mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '..', 'Frontend')));

function guiKetQua(res, ketQua) {
  return res.status(ketQua.status || 200).json(ketQua.body);
}

app.get('/api/realtime/stream', async (req, res) => {
  try {
    const token = String(req.query.token || '').trim();
    const nhomId = Number(req.query.nhom_id);
    if (!token) return res.status(401).json({ loi: 'Thiếu token realtime' });
    if (!nhomId) return res.status(400).json({ loi: 'Thiếu nhom_id hợp lệ' });

    const { thanhVien } = await xacThucKetNoiRealtime({ token, nhomId });
    if (!thanhVien) return res.status(403).json({ loi: 'Bạn không phải thành viên của nhóm này' });

    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    });
    res.write(`event: connected\ndata: ${JSON.stringify({ nhom_id: nhomId })}\n\n`);

    realtimeHub.addClient(nhomId, res);

    const cleanup = () => {
      clearInterval(heartbeat);
      realtimeHub.removeClient(nhomId, res);
    };

    const heartbeat = setInterval(() => {
      try {
        res.write(`event: ping\ndata: ${JSON.stringify({ time: new Date().toISOString() })}\n\n`);
      } catch (err) {
        cleanup();
      }
    }, 25000);

    req.on('close', cleanup);
    res.on('close', cleanup);
    res.on('error', cleanup);
  } catch (err) {
    return res.status(401).json({ loi: 'Kết nối realtime không hợp lệ', chi_tiet: err.message });
  }
});

app.use('/api/auth',      require('./routes/auth'));
app.use('/api/thong-bao', require('./routes/thong_bao'));
app.use('/api/dinh-kem',  require('./routes/dinh_kem'));
app.use('/api/nhom',      require('./routes/nhom'));

const baiVietRouter  = require('./routes/bai_viet');
const binhLuanRouter = require('./routes/binh_luan');
app.use('/api/nhom/:nhom_id/bai-viet',                   baiVietRouter);
app.use('/api/nhom/:nhom_id/bai-viet/:bai_id/binh-luan', binhLuanRouter);

// Tìm kiếm người dùng
app.get('/api/nguoi-dung/tim-kiem', authMiddleware, async (req, res) => {
  try {
    const ketQua = await timKiemNguoiDung({
      tuKhoa: req.query.q,
      user: req.user.ten_dang_nhap,
    });
    return guiKetQua(res, ketQua);
  } catch (err) {
    return res.status(500).json({ loi: err.message });
  }
});

// LƯU Ý: DELETE /api/auth/account đã được xử lý trong routes/auth.js
// Không định nghĩa lại ở đây để tránh trùng lặp

app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'Frontend', 'index.html'));
});

app.use((err, req, res, next) => {
  if (err?.type === 'entity.too.large') {
    console.error('[UPLOAD] Request body quá lớn:', err.message);
    return res.status(413).json({ loi: 'Tệp hoặc dữ liệu gửi lên quá lớn. Vui lòng chọn tệp nhỏ hơn.' });
  }
  console.error('[SERVER]', err.stack || err);
  res.status(err.status || 500).json({ loi: err.message || 'Lỗi server nội bộ' });
});

server.listen(PORT, () => {
  console.log(`GroupShare đang chạy tại http://localhost:${PORT}`);
});

const { bat_dau_kiem_tra_deadline_task } = require('./jobs/kiem_tra_deadline_task');

bat_dau_kiem_tra_deadline_task(realtimeHub);
