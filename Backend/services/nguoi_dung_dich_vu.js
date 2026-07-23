const { getDb } = require('../Database/db');

function thanhCong(body, status = 200) {
  return { status, body };
}

async function timKiemNguoiDung({ tuKhoa, user }) {
  if (!tuKhoa?.trim() || tuKhoa.length < 2) return thanhCong([]);

  const db = await getDb();
  const regex = new RegExp(tuKhoa.trim(), 'i');
  const ds = await db.collection('nguoi_dung').find({
    $or: [{ ten_dang_nhap: regex }, { ho_ten: regex }],
    ten_dang_nhap: { $ne: user },
  }).limit(20).toArray();

  return thanhCong(ds.map(({ _id, mat_khau_hash, ...u }) => u));
}

module.exports = {
  timKiemNguoiDung,
};
