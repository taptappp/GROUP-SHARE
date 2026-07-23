const jwt = require('jsonwebtoken');
const { getDb } = require('../Database/db');
const { JWT_SECRET } = require('../middleware/auth');

async function xacThucKetNoiRealtime({ token, nhomId }) {
  const user = jwt.verify(token, JWT_SECRET);
  const db = await getDb();
  const thanhVien = await db.collection('thanh_vien').findOne({
    nhom_id: nhomId,
    ten_dang_nhap: user.ten_dang_nhap,
    trang_thai: 'dang_hoat_dong',
  });

  return { user, thanhVien };
}

module.exports = {
  xacThucKetNoiRealtime,
};
