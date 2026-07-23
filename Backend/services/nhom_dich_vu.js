const { getDb, nextId } = require('../Database/db');
const { taoThongBao } = require('./thong_bao_dich_vu');
const { xoaNhomVaDuLieuLienQuan } = require('./xoa_du_lieu_lien_quan');

function thanhCong(body, status = 200) {
  return { status, body };
}

function thatBai(status, loi) {
  return { status, body: { loi } };
}

async function layThanhVienKemHoTen(db, nhomId) {
  const tvList = await db.collection('thanh_vien')
    .find({ nhom_id: nhomId, trang_thai: 'dang_hoat_dong' })
    .toArray();

  return Promise.all(tvList.map(async tv => {
    const nd = await db.collection('nguoi_dung').findOne({ ten_dang_nhap: tv.ten_dang_nhap });
    const { _id, ...tvClean } = tv;
    return { ...tvClean, ho_ten: nd?.ho_ten || '' };
  }));
}

async function layDanhSachNhom({ user }) {
  const db = await getDb();
  const tvList = await db.collection('thanh_vien').find({
    ten_dang_nhap: user,
    trang_thai: 'dang_hoat_dong',
  }).toArray();

  const nhomIds = tvList.map(tv => tv.nhom_id);
  const nhoms = await db.collection('nhom')
    .find({ id: { $in: nhomIds } })
    .sort({ ngay_tao: -1 })
    .toArray();

  const result = await Promise.all(nhoms.map(async nhom => {
    const so_thanh_vien = await db.collection('thanh_vien')
      .countDocuments({ nhom_id: nhom.id, trang_thai: 'dang_hoat_dong' });
    const { _id, ...n } = nhom;
    return { ...n, so_thanh_vien };
  }));

  return thanhCong(result);
}

async function taoNhom({ user, body }) {
  const { ten, mo_ta } = body || {};
  if (!ten?.trim()) return thatBai(400, 'Vui lòng nhập tên nhóm');

  const db = await getDb();
  const id = await nextId(db, 'nhom');
  const now = new Date().toISOString();
  const tenNhom = ten.trim();
  const nhom = {
    id,
    ten: tenNhom,
    mo_ta: (mo_ta || '').trim(),
    trang_thai: 'dang_hoat_dong',
    truong_nhom: user,
    ngay_tao: now,
    ngay_cap_nhat: now,
  };

  await db.collection('nhom').insertOne(nhom);

  const tvId = await nextId(db, 'thanh_vien');
  await db.collection('thanh_vien').insertOne({
    id: tvId,
    nhom_id: id,
    ten_dang_nhap: user,
    vai_tro: 'truong_nhom',
    trang_thai: 'dang_hoat_dong',
    ngay_tham_gia: now,
  });

  await taoThongBao(db, {
    nhomId: id,
    nguoiNhan: user,
    noiDung: `Nhóm "${tenNhom}" đã được tạo thành công.`,
    now,
  });

  const { _id, ...nhomPublic } = nhom;
  return thanhCong(nhomPublic, 201);
}

async function layChiTietNhom({ nhomId }) {
  const db = await getDb();
  const nhom = await db.collection('nhom').findOne({ id: nhomId });
  if (!nhom) return thatBai(404, 'Không tìm thấy nhóm');

  const thanh_vien = await layThanhVienKemHoTen(db, nhom.id);
  const { _id, ...nhomClean } = nhom;
  return thanhCong({ ...nhomClean, thanh_vien });
}

async function capNhatNhom({ nhomId, body }) {
  const { ten, mo_ta, trang_thai } = body || {};
  const db = await getDb();
  const update = { ngay_cap_nhat: new Date().toISOString() };

  if (ten?.trim()) update.ten = ten.trim();
  if (mo_ta !== undefined) update.mo_ta = mo_ta;
  if (trang_thai && ['dang_hoat_dong', 'luu_tru'].includes(trang_thai)) update.trang_thai = trang_thai;
  if (Object.keys(update).length === 1) return thatBai(400, 'Không có trường nào để cập nhật');

  await db.collection('nhom').updateOne({ id: nhomId }, { $set: update });
  const nhom = await db.collection('nhom').findOne({ id: nhomId });
  const { _id, ...nhomClean } = nhom;
  return thanhCong(nhomClean);
}

async function xoaNhom({ nhomId }) {
  const db = await getDb();
  await xoaNhomVaDuLieuLienQuan(db, nhomId);
  return thanhCong({ thong_bao: 'Đã xóa nhóm' });
}

module.exports = {
  layDanhSachNhom,
  taoNhom,
  layChiTietNhom,
  capNhatNhom,
  xoaNhom,
};
