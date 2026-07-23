const express = require('express');
const router = express.Router();
const { requireTruongNhom, requireThanhVien } = require('../middleware/auth');
const {
  layDanhSachThanhVien,
  xoaThanhVienKhoiNhom,
  chuyenQuyenTruongNhom,
  roiNhom,
} = require('../services/thanh_vien_dich_vu');

function guiKetQua(res, ketQua) {
  return res.status(ketQua.status || 200).json(ketQua.body);
}

// GET /api/nhom/:nhom_id/thanh-vien
router.get('/:nhom_id/thanh-vien', requireThanhVien, async (req, res) => {
  try {
    const ketQua = await layDanhSachThanhVien({ nhomId: Number(req.params.nhom_id) });
    return guiKetQua(res, ketQua);
  } catch (err) {
    return res.status(500).json({ loi: err.message });
  }
});

// DELETE /api/nhom/:nhom_id/thanh-vien/:ten_dang_nhap
router.delete('/:nhom_id/thanh-vien/:ten_dang_nhap', requireTruongNhom, async (req, res) => {
  try {
    const ketQua = await xoaThanhVienKhoiNhom({
      nhomId: Number(req.params.nhom_id),
      tenDangNhap: req.params.ten_dang_nhap,
      user: req.user.ten_dang_nhap,
    });
    return guiKetQua(res, ketQua);
  } catch (err) {
    return res.status(500).json({ loi: err.message });
  }
});

// POST /api/nhom/:nhom_id/chuyen-truong-nhom
router.post('/:nhom_id/chuyen-truong-nhom', requireTruongNhom, async (req, res) => {
  try {
    const ketQua = await chuyenQuyenTruongNhom({
      nhomId: Number(req.params.nhom_id),
      tenDangNhapMoi: req.body.ten_dang_nhap_moi,
      user: req.user.ten_dang_nhap,
    });
    return guiKetQua(res, ketQua);
  } catch (err) {
    return res.status(500).json({ loi: err.message });
  }
});

// POST /api/nhom/:nhom_id/roi-nhom
router.post('/:nhom_id/roi-nhom', requireThanhVien, async (req, res) => {
  try {
    const ketQua = await roiNhom({
      nhomId: Number(req.params.nhom_id),
      tenDangNhap: req.user.ten_dang_nhap,
      vaiTro: req.thanhVien.vai_tro,
      tenDangNhapMoi: req.body.ten_dang_nhap_moi,
    });
    return guiKetQua(res, ketQua);
  } catch (err) {
    return res.status(500).json({ loi: err.message });
  }
});

module.exports = router;
