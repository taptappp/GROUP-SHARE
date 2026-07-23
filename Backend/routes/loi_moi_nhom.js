const express = require('express');
const router = express.Router();
const { requireTruongNhom, requireThanhVien } = require('../middleware/auth');
const {
  layLoiMoiCuaToi,
  phanHoiLoiMoi,
  huyLoiMoi,
  guiLaiLoiMoi,
  layLoiMoiCuaNhom,
  taoLoiMoi,
  duyetLoiMoi,
  duyetTatCaLoiMoi,
} = require('../services/loi_moi_dich_vu');

function guiKetQua(res, ketQua) {
  return res.status(ketQua.status || 200).json(ketQua.body);
}

// GET /api/nhom/loi-moi/cua-toi
router.get('/loi-moi/cua-toi', async (req, res) => {
  try {
    const ketQua = await layLoiMoiCuaToi({ user: req.user.ten_dang_nhap });
    return guiKetQua(res, ketQua);
  } catch (err) {
    return res.status(500).json({ loi: err.message });
  }
});

// PATCH /api/nhom/loi-moi/:id/phan-hoi
router.patch('/loi-moi/:id/phan-hoi', async (req, res) => {
  try {
    const ketQua = await phanHoiLoiMoi({
      id: Number(req.params.id),
      user: req.user.ten_dang_nhap,
      hanhDong: req.body.hanh_dong,
    });
    return guiKetQua(res, ketQua);
  } catch (err) {
    return res.status(500).json({ loi: err.message });
  }
});

// PATCH /api/nhom/loi-moi/:id/huy
router.patch('/loi-moi/:id/huy', async (req, res) => {
  try {
    const ketQua = await huyLoiMoi({ id: Number(req.params.id), user: req.user.ten_dang_nhap });
    return guiKetQua(res, ketQua);
  } catch (err) {
    return res.status(500).json({ loi: err.message });
  }
});

// PATCH /api/nhom/loi-moi/:id/gui-lai
router.patch('/loi-moi/:id/gui-lai', async (req, res) => {
  try {
    const ketQua = await guiLaiLoiMoi({ id: Number(req.params.id), user: req.user.ten_dang_nhap });
    return guiKetQua(res, ketQua);
  } catch (err) {
    return res.status(500).json({ loi: err.message });
  }
});

// GET /api/nhom/:nhom_id/loi-moi
router.get('/:nhom_id/loi-moi', requireThanhVien, async (req, res) => {
  try {
    const ketQua = await layLoiMoiCuaNhom({
      nhomId: Number(req.params.nhom_id),
      user: req.user.ten_dang_nhap,
      laTruong: req.thanhVien.vai_tro === 'truong_nhom',
    });
    return guiKetQua(res, ketQua);
  } catch (err) {
    return res.status(500).json({ loi: err.message });
  }
});

// POST /api/nhom/:nhom_id/loi-moi
router.post('/:nhom_id/loi-moi', requireThanhVien, async (req, res) => {
  try {
    const ketQua = await taoLoiMoi({
      nhomId: Number(req.params.nhom_id),
      user: req.user.ten_dang_nhap,
      vaiTroThanhVien: req.thanhVien?.vai_tro,
      nguoiNhanRaw: req.body.nguoi_nhan,
    });
    return guiKetQua(res, ketQua);
  } catch (err) {
    return res.status(500).json({ loi: err.message });
  }
});

// PATCH /api/nhom/:nhom_id/loi-moi/:id/duyet
router.patch('/:nhom_id/loi-moi/:id/duyet', requireTruongNhom, async (req, res) => {
  try {
    const ketQua = await duyetLoiMoi({
      nhomId: Number(req.params.nhom_id),
      id: Number(req.params.id),
      hanhDong: (req.body || {}).hanh_dong,
    });
    return guiKetQua(res, ketQua);
  } catch (err) {
    return res.status(500).json({ loi: err.message });
  }
});

// PATCH /api/nhom/:nhom_id/loi-moi/duyet-tat-ca/hanh-dong
router.patch('/:nhom_id/loi-moi/duyet-tat-ca/hanh-dong', requireTruongNhom, async (req, res) => {
  try {
    const ketQua = await duyetTatCaLoiMoi({ nhomId: Number(req.params.nhom_id) });
    return guiKetQua(res, ketQua);
  } catch (err) {
    return res.status(500).json({ loi: err.message });
  }
});

module.exports = router;
