const express = require('express');
const router = express.Router({ mergeParams: true });
const { authMiddleware, requireThanhVien } = require('../middleware/auth');
const {
  layDanhSachBinhLuan,
  taoBinhLuan,
  capNhatBinhLuan,
  xoaBinhLuan,
} = require('../services/binh_luan_dich_vu');

router.use(authMiddleware);
router.use(requireThanhVien);

function guiKetQua(req, res, ketQua) {
  if (ketQua.realtime) {
    const { nhomId, suKien, duLieu } = ketQua.realtime;
    req.app.locals.realtimeHub?.emitToGroup(nhomId, suKien, duLieu);
  }
  return res.status(ketQua.status || 200).json(ketQua.body);
}

// GET /api/nhom/:nhom_id/bai-viet/:bai_id/binh-luan
router.get('/', async (req, res) => {
  try {
    const ketQua = await layDanhSachBinhLuan({
      nhomId: Number(req.params.nhom_id),
      baiId: Number(req.params.bai_id),
    });
    return guiKetQua(req, res, ketQua);
  } catch (err) {
    console.error('[API]', req.method, req.originalUrl, err);
    return res.status(err.status || 500).json({ loi: err.message || 'Lỗi server nội bộ' });
  }
});

// POST /api/nhom/:nhom_id/bai-viet/:bai_id/binh-luan
router.post('/', async (req, res) => {
  try {
    const ketQua = await taoBinhLuan({
      nhomId: Number(req.params.nhom_id),
      baiId: Number(req.params.bai_id),
      user: req.user.ten_dang_nhap,
      body: req.body || {},
    });
    return guiKetQua(req, res, ketQua);
  } catch (err) {
    console.error('[API]', req.method, req.originalUrl, err);
    return res.status(err.status || 500).json({ loi: err.message || 'Lỗi server nội bộ' });
  }
});

// PATCH /api/nhom/:nhom_id/bai-viet/:bai_id/binh-luan/:bl_id
router.patch('/:bl_id', async (req, res) => {
  try {
    const ketQua = await capNhatBinhLuan({
      nhomId: Number(req.params.nhom_id),
      baiId: Number(req.params.bai_id),
      blId: Number(req.params.bl_id),
      user: req.user.ten_dang_nhap,
      body: req.body || {},
    });
    return guiKetQua(req, res, ketQua);
  } catch (err) {
    console.error('[API]', req.method, req.originalUrl, err);
    return res.status(err.status || 500).json({ loi: err.message || 'Lỗi server nội bộ' });
  }
});

// DELETE /api/nhom/:nhom_id/bai-viet/:bai_id/binh-luan/:bl_id
router.delete('/:bl_id', async (req, res) => {
  try {
    const ketQua = await xoaBinhLuan({
      baiId: Number(req.params.bai_id),
      blId: Number(req.params.bl_id),
      user: req.user.ten_dang_nhap,
      vaiTroThanhVien: req.thanhVien?.vai_tro,
    });
    return guiKetQua(req, res, ketQua);
  } catch (err) {
    console.error('[API]', req.method, req.originalUrl, err);
    return res.status(err.status || 500).json({ loi: err.message || 'Lỗi server nội bộ' });
  }
});

module.exports = router;
