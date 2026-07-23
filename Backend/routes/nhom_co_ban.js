const express = require('express');
const router = express.Router();
const { requireTruongNhom, requireThanhVien } = require('../middleware/auth');
const {
  layDanhSachNhom,
  taoNhom,
  layChiTietNhom,
  capNhatNhom,
  xoaNhom,
} = require('../services/nhom_dich_vu');

function guiKetQua(res, ketQua) {
  return res.status(ketQua.status || 200).json(ketQua.body);
}

// GET /api/nhom
router.get('/', async (req, res) => {
  try {
    const ketQua = await layDanhSachNhom({ user: req.user.ten_dang_nhap });
    return guiKetQua(res, ketQua);
  } catch (err) {
    return res.status(500).json({ loi: err.message });
  }
});

// POST /api/nhom
router.post('/', async (req, res) => {
  try {
    const ketQua = await taoNhom({ user: req.user.ten_dang_nhap, body: req.body || {} });
    return guiKetQua(res, ketQua);
  } catch (err) {
    return res.status(500).json({ loi: err.message });
  }
});

// GET /api/nhom/:nhom_id
router.get('/:nhom_id', requireThanhVien, async (req, res) => {
  try {
    const ketQua = await layChiTietNhom({ nhomId: Number(req.params.nhom_id) });
    return guiKetQua(res, ketQua);
  } catch (err) {
    return res.status(500).json({ loi: err.message });
  }
});

// PATCH /api/nhom/:nhom_id
router.patch('/:nhom_id', requireTruongNhom, async (req, res) => {
  try {
    const ketQua = await capNhatNhom({ nhomId: Number(req.params.nhom_id), body: req.body || {} });
    return guiKetQua(res, ketQua);
  } catch (err) {
    return res.status(500).json({ loi: err.message });
  }
});

// DELETE /api/nhom/:nhom_id
router.delete('/:nhom_id', requireTruongNhom, async (req, res) => {
  try {
    const ketQua = await xoaNhom({ nhomId: Number(req.params.nhom_id) });
    return guiKetQua(res, ketQua);
  } catch (err) {
    return res.status(500).json({ loi: err.message });
  }
});

module.exports = router;
