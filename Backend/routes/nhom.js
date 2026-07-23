const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const loiMoiNhomRouter = require('./loi_moi_nhom');
const thanhVienNhomRouter = require('./thanh_vien_nhom');
const nhomCoBanRouter = require('./nhom_co_ban');

router.use(authMiddleware);
router.use('/', loiMoiNhomRouter);
router.use('/', thanhVienNhomRouter);
router.use('/', nhomCoBanRouter);

module.exports = router;
