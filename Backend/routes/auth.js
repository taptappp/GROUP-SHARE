const express = require('express');
const { authMiddleware } = require('../middleware/auth');
const {
  dangKyTaiKhoan,
  dangNhapTaiKhoan,
  kiemTraTenDangNhap,
  xoaTaiKhoan,
} = require('../services/tai_khoan_dich_vu');

const router = express.Router();

function guiKetQua(res, ketQua) {
  return res.status(ketQua.status || 200).json(ketQua.body);
}

// POST /api/auth/dang-ky
router.post('/dang-ky', async (req, res) => {
  try {
    const ketQua = await dangKyTaiKhoan({
      tenDangNhapRaw: req.body.ten_dang_nhap,
      matKhau: req.body.mat_khau,
      hoTen: req.body.ho_ten,
    });
    return guiKetQua(res, ketQua);
  } catch (err) {
    return res.status(500).json({ loi: 'Lỗi đăng ký', chi_tiet: err.message });
  }
});

// POST /api/auth/dang-nhap
router.post('/dang-nhap', async (req, res) => {
  try {
    const ketQua = await dangNhapTaiKhoan({
      tenDangNhapRaw: req.body.ten_dang_nhap,
      matKhau: req.body.mat_khau,
    });
    return guiKetQua(res, ketQua);
  } catch (err) {
    return res.status(500).json({ loi: 'Lỗi đăng nhập', chi_tiet: err.message });
  }
});

// GET /api/auth/kiem-tra-ten-dang-nhap
router.get('/kiem-tra-ten-dang-nhap', async (req, res) => {
  try {
    const ketQua = await kiemTraTenDangNhap({ tenDangNhapRaw: req.query.ten_dang_nhap });
    return guiKetQua(res, ketQua);
  } catch (err) {
    return res.status(500).json({ loi: 'Lỗi kiểm tra', chi_tiet: err.message });
  }
});

// DELETE /api/auth/account
router.delete('/account', authMiddleware, async (req, res) => {
  try {
    const ketQua = await xoaTaiKhoan({ tenDangNhap: req.user.ten_dang_nhap });
    return guiKetQua(res, ketQua);
  } catch (err) {
    return res.status(500).json({ loi: 'Không thể xóa tài khoản', chi_tiet: err.message });
  }
});

module.exports = router;
