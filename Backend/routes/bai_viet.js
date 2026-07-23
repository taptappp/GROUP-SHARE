const express = require('express');
const router = express.Router({ mergeParams: true });
const { authMiddleware, requireThanhVien } = require('../middleware/auth');
const baiVietBaiDangRouter = require('./bai_viet_bai_dang');
const baiVietTaskRouter = require('./bai_viet_task');

router.use(authMiddleware);
router.use(requireThanhVien);
router.use('/', baiVietTaskRouter);
router.use('/', baiVietBaiDangRouter);

module.exports = router;
