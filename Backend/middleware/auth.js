const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'groupshare_secret_dev';

function authMiddleware(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ loi: 'Chưa đăng nhập hoặc token không hợp lệ' });
  }
  const token = authHeader.slice(7);
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ loi: 'Token hết hạn hoặc không hợp lệ' });
  }
}

async function requireTruongNhom(req, res, next) {
  const { getDb } = require('../Database/db');
  const db = await getDb();
  const nhomId = Number(req.params.nhom_id);
  if (!nhomId) return res.status(400).json({ loi: 'nhom_id không hợp lệ' });
  const nhom = await db.collection('nhom').findOne({ id: nhomId });
  if (!nhom) return res.status(404).json({ loi: 'Không tìm thấy nhóm' });
  if (nhom.truong_nhom !== req.user.ten_dang_nhap) {
    return res.status(403).json({ loi: 'Chỉ trưởng nhóm mới có quyền này' });
  }
  req.nhom = nhom;
  next();
}

async function requireThanhVien(req, res, next) {
  const { getDb } = require('../Database/db');
  const db = await getDb();
  const nhomId = Number(req.params.nhom_id);
  const tv = await db.collection('thanh_vien').findOne({
    nhom_id: nhomId,
    ten_dang_nhap: req.user.ten_dang_nhap,
    trang_thai: 'dang_hoat_dong'
  });
  if (!tv) return res.status(403).json({ loi: 'Bạn không phải thành viên của nhóm này' });
  req.thanhVien = tv;
  next();
}

module.exports = { authMiddleware, requireTruongNhom, requireThanhVien, JWT_SECRET };
