const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const {
  layDanhSachThongBao,
  danhDauDocHetThongBao,
  danhDauDocThongBao,
} = require('../services/thong_bao_dich_vu');

router.use(authMiddleware);

function guiKetQua(res, ketQua) {
  return res.status(ketQua.status || 200).json(ketQua.body);
}

router.get('/', async (req, res) => {
  try {
    const ketQua = await layDanhSachThongBao({ user: req.user.ten_dang_nhap });
    return guiKetQua(res, ketQua);
  } catch (err) {
    return res.status(500).json({ loi: err.message });
  }
});

router.patch('/doc-het', async (req, res) => {
  try {
    const ketQua = await danhDauDocHetThongBao({ user: req.user.ten_dang_nhap });
    return guiKetQua(res, ketQua);
  } catch (err) {
    return res.status(500).json({ loi: err.message });
  }
});

router.patch('/:id/doc', async (req, res) => {
  try {
    const ketQua = await danhDauDocThongBao({
      id: Number(req.params.id),
      user: req.user.ten_dang_nhap,
    });
    return guiKetQua(res, ketQua);
  } catch (err) {
    return res.status(500).json({ loi: err.message });
  }
});

module.exports = router;
