const { getDb, nextId } = require('../Database/db');

function thanhCong(body, status = 200) {
  return { status, body };
}

async function taoThongBao(db, { nhomId, nguoiNhan, noiDung, loai, baiId, now }) {
  if (!nguoiNhan) return null;
  const tbId = await nextId(db, 'thong_bao');
  const thongBao = {
    id: tbId,
    nhom_id: nhomId,
    nguoi_nhan: nguoiNhan,
    noi_dung: noiDung,
    da_doc: false,
    ngay_tao: now || new Date().toISOString(),
  };
  if (loai) thongBao.loai = loai;
  if (baiId !== undefined && baiId !== null) thongBao.bai_id = baiId;
  await db.collection('thong_bao').insertOne(thongBao);
  return thongBao;
}

async function taoThongBaoChoNhieuNguoi(db, { nhomId, nguoiNhan, nguoiBoQua, noiDung, loai, baiId, now }) {
  const boQua = new Set(Array.isArray(nguoiBoQua) ? nguoiBoQua : [nguoiBoQua].filter(Boolean));
  const danhSach = [...new Set((nguoiNhan || []).filter(tdl => tdl && !boQua.has(tdl)))];
  for (const tdl of danhSach) {
    await taoThongBao(db, { nhomId, nguoiNhan: tdl, noiDung, loai, baiId, now });
  }
  return danhSach.length;
}

async function layDanhSachThongBao({ user }) {
  const db = await getDb();
  const ds = await db.collection('thong_bao')
    .find({ nguoi_nhan: user })
    .sort({ ngay_tao: -1 })
    .limit(50)
    .toArray();
  return thanhCong(ds.map(({ _id, ...x }) => x));
}

async function danhDauDocHetThongBao({ user }) {
  const db = await getDb();
  await db.collection('thong_bao').updateMany(
    { nguoi_nhan: user, da_doc: false },
    { $set: { da_doc: true } }
  );
  return thanhCong({ thong_bao: 'Đã đánh dấu tất cả đã đọc' });
}

async function danhDauDocThongBao({ id, user }) {
  const db = await getDb();
  await db.collection('thong_bao').updateOne(
    { id, nguoi_nhan: user },
    { $set: { da_doc: true } }
  );
  return thanhCong({ thong_bao: 'Đã đọc' });
}

async function xoaThongBaoCuaNguoiDung(db, tenDangNhap) {
  return db.collection('thong_bao').deleteMany({ nguoi_nhan: tenDangNhap });
}

module.exports = {
  taoThongBao,
  taoThongBaoChoNhieuNguoi,
  layDanhSachThongBao,
  danhDauDocHetThongBao,
  danhDauDocThongBao,
  xoaThongBaoCuaNguoiDung,
};
