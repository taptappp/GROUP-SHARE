const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const { layDinhKemCoDuLieu } = require('../services/dinh_kem_dich_vu');

router.use(authMiddleware);

router.get('/:tep_id', async (req, res) => {
  try {
    const ketQua = await layDinhKemCoDuLieu({
      tepId: Number(req.params.tep_id),
      user: req.user.ten_dang_nhap,
    });
    return res.status(ketQua.status || 200).json(ketQua.body);
  } catch (err) {
    console.error('[DINH_KEM] Lỗi tải tệp:', err);
    return res.status(err.status || 500).json({ loi: err.message || 'Không tải được tệp' });
  }
});

module.exports = router;
