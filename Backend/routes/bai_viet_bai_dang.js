const express = require('express');
const router = express.Router({ mergeParams: true });
const {
  layDanhSachBaiViet,
  taoBaiViet,
  layNguoiXemBai,
  danhDauDaXemBai,
  thichBaiViet,
  layChiTietBaiViet,
  capNhatBaiViet,
  xoaBaiViet,
} = require('../services/bai_dang_dich_vu');

function guiKetQua(req, res, ketQua) {
  if (ketQua.realtime) {
    const { nhomId, suKien, duLieu } = ketQua.realtime;
    req.app.locals.realtimeHub?.emitToGroup(nhomId, suKien, duLieu);
  }
  return res.status(ketQua.status || 200).json(ketQua.body);
}

// GET /api/nhom/:nhom_id/bai-viet
router.get('/', async (req, res) => {
  try {
    const ketQua = await layDanhSachBaiViet({
      nhomId: Number(req.params.nhom_id),
      user: req.user.ten_dang_nhap,
      vaiTroThanhVien: req.thanhVien?.vai_tro,
    });
    return guiKetQua(req, res, ketQua);
  } catch (err) {
    console.error('[API]', req.method, req.originalUrl, err);
    return res.status(err.status || 500).json({ loi: err.message || 'Lỗi server nội bộ' });
  }
});

// POST /api/nhom/:nhom_id/bai-viet
router.post('/', async (req, res) => {
  try {
    const ketQua = await taoBaiViet({
      nhomId: Number(req.params.nhom_id),
      user: req.user.ten_dang_nhap,
      body: req.body || {},
    });
    return guiKetQua(req, res, ketQua);
  } catch (err) {
    console.error('[API]', req.method, req.originalUrl, err);
    return res.status(err.status || 500).json({ loi: err.message || 'Lỗi server nội bộ' });
  }
});

// GET /:bai_id/nguoi-xem
router.get('/:bai_id/nguoi-xem', async (req, res) => {
  try {
    const ketQua = await layNguoiXemBai({
      nhomId: Number(req.params.nhom_id),
      baiId: Number(req.params.bai_id),
      user: req.user.ten_dang_nhap,
      vaiTroThanhVien: req.thanhVien?.vai_tro,
    });
    return guiKetQua(req, res, ketQua);
  } catch (err) {
    console.error('[API]', req.method, req.originalUrl, err);
    return res.status(err.status || 500).json({ loi: err.message || 'Lỗi server nội bộ' });
  }
});

// POST /:bai_id/xem
router.post('/:bai_id/xem', async (req, res) => {
  try {
    const ketQua = await danhDauDaXemBai({
      nhomId: Number(req.params.nhom_id),
      baiId: Number(req.params.bai_id),
      user: req.user.ten_dang_nhap,
      vaiTroThanhVien: req.thanhVien?.vai_tro,
    });
    return guiKetQua(req, res, ketQua);
  } catch (err) {
    console.error('[API]', req.method, req.originalUrl, err);
    return res.status(err.status || 500).json({ loi: err.message || 'Lỗi server nội bộ' });
  }
});

// POST /:bai_id/thich
router.post('/:bai_id/thich', async (req, res) => {
  try {
    const ketQua = await thichBaiViet({
      nhomId: Number(req.params.nhom_id),
      baiId: Number(req.params.bai_id),
      user: req.user.ten_dang_nhap,
      vaiTroThanhVien: req.thanhVien?.vai_tro,
    });
    return guiKetQua(req, res, ketQua);
  } catch (err) {
    console.error('[API]', req.method, req.originalUrl, err);
    return res.status(err.status || 500).json({ loi: err.message || 'Lỗi server nội bộ' });
  }
});

// GET /api/nhom/:nhom_id/bai-viet/:bai_id
router.get('/:bai_id', async (req, res) => {
  try {
    const ketQua = await layChiTietBaiViet({
      nhomId: Number(req.params.nhom_id),
      baiId: Number(req.params.bai_id),
      user: req.user.ten_dang_nhap,
      vaiTroThanhVien: req.thanhVien?.vai_tro,
    });
    return guiKetQua(req, res, ketQua);
  } catch (err) {
    console.error('[API]', req.method, req.originalUrl, err);
    return res.status(err.status || 500).json({ loi: err.message || 'Lỗi server nội bộ' });
  }
});

// PATCH /api/nhom/:nhom_id/bai-viet/:bai_id
router.patch('/:bai_id', async (req, res) => {
  try {
    const ketQua = await capNhatBaiViet({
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

// DELETE /api/nhom/:nhom_id/bai-viet/:bai_id
router.delete('/:bai_id', async (req, res) => {
  try {
    const ketQua = await xoaBaiViet({
      nhomId: Number(req.params.nhom_id),
      baiId: Number(req.params.bai_id),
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
