const express = require('express');
const router = express.Router({ mergeParams: true });
const {
  capNhatTrangThaiTask,
  giaoLaiTask,
  layLichSuGiaoTask,
} = require('../services/task_dich_vu');

function guiKetQua(req, res, ketQua) {
  if (ketQua.realtime) {
    const { nhomId, suKien, duLieu } = ketQua.realtime;
    req.app.locals.realtimeHub?.emitToGroup(nhomId, suKien, duLieu);
  }
  return res.status(ketQua.status || 200).json(ketQua.body);
}

// PATCH /:bai_id/trang-thai-task
router.patch('/:bai_id/trang-thai-task', async (req, res) => {
  try {
    const ketQua = await capNhatTrangThaiTask({
      nhomId: Number(req.params.nhom_id),
      baiId: Number(req.params.bai_id),
      user: req.user.ten_dang_nhap,
      vaiTroThanhVien: req.thanhVien?.vai_tro,
      body: req.body || {},
    });
    return guiKetQua(req, res, ketQua);
  } catch (err) {
    console.error('[API]', req.method, req.originalUrl, err);
    return res.status(err.status || 500).json({ loi: err.message || 'Lỗi server nội bộ' });
  }
});

// POST /:bai_id/giao-lai
router.post('/:bai_id/giao-lai', async (req, res) => {
  try {
    const ketQua = await giaoLaiTask({
      nhomId: Number(req.params.nhom_id),
      baiId: Number(req.params.bai_id),
      user: req.user.ten_dang_nhap,
      vaiTroThanhVien: req.thanhVien?.vai_tro,
      body: req.body || {},
    });
    return guiKetQua(req, res, ketQua);
  } catch (err) {
    console.error('[API]', req.method, req.originalUrl, err);
    return res.status(err.status || 500).json({ loi: err.message || 'Lỗi server nội bộ' });
  }
});

// GET /:bai_id/lich-su-giao
router.get('/:bai_id/lich-su-giao', async (req, res) => {
  try {
    const ketQua = await layLichSuGiaoTask({
      nhomId: Number(req.params.nhom_id),
      baiId: Number(req.params.bai_id),
    });
    return guiKetQua(req, res, ketQua);
  } catch (err) {
    console.error('[API]', req.method, req.originalUrl, err);
    return res.status(err.status || 500).json({ loi: err.message || 'Lỗi server nội bộ' });
  }
});

module.exports = router;
