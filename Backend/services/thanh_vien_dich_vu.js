const { getDb, nextId } = require('../Database/db');
const { taoThongBao } = require('./thong_bao_dich_vu');
const { chuyenTruongNhom, roiNhomVaXuLyQuyenTruong } = require('./phan_quyen_nhom_dich_vu');

function thanhCong(body, status = 200) {
  return { status, body };
}

function thatBai(status, loi) {
  return { status, body: { loi } };
}

async function themThanhVienVaoNhom(db, { nhomId, tenDangNhap, now }) {
  const daCoTV = await db.collection('thanh_vien').findOne({ nhom_id: nhomId, ten_dang_nhap: tenDangNhap });
  if (daCoTV) {
    await db.collection('thanh_vien').updateOne(
      { nhom_id: nhomId, ten_dang_nhap: tenDangNhap },
      { $set: { trang_thai: 'dang_hoat_dong', vai_tro: 'thanh_vien' } }
    );
    return;
  }

  const tvId = await nextId(db, 'thanh_vien');
  await db.collection('thanh_vien').insertOne({
    id: tvId,
    nhom_id: nhomId,
    ten_dang_nhap: tenDangNhap,
    vai_tro: 'thanh_vien',
    trang_thai: 'dang_hoat_dong',
    ngay_tham_gia: now,
  });
}

async function layDanhSachThanhVien({ nhomId }) {
  const db = await getDb();
  const tvList = await db.collection('thanh_vien').find({ nhom_id: nhomId, trang_thai: 'dang_hoat_dong' }).toArray();
  const result = await Promise.all(tvList.map(async tv => {
    const nd = await db.collection('nguoi_dung').findOne({ ten_dang_nhap: tv.ten_dang_nhap });
    const { _id, ...tvClean } = tv;
    return { ...tvClean, ho_ten: nd?.ho_ten || '' };
  }));
  return thanhCong(result);
}

async function xoaThanhVienKhoiNhom({ nhomId, tenDangNhap, user }) {
  const db = await getDb();
  if (tenDangNhap === user) return thatBai(400, 'Dùng route /roi-nhom để rời nhóm');

  const tv = await db.collection('thanh_vien').findOne({ nhom_id: nhomId, ten_dang_nhap: tenDangNhap, trang_thai: 'dang_hoat_dong' });
  if (!tv) return thatBai(404, 'Không tìm thấy thành viên');
  if (tv.vai_tro === 'truong_nhom') return thatBai(403, 'Không thể xóa trưởng nhóm');

  await db.collection('thanh_vien').updateOne({ nhom_id: nhomId, ten_dang_nhap: tenDangNhap }, { $set: { trang_thai: 'da_roi_nhom' } });
  await db.collection('loi_moi').updateMany({ nhom_id: nhomId, nguoi_nhan: tenDangNhap, trang_thai: 'cho_phan_hoi' }, { $set: { trang_thai: 'tu_choi' } });
  await taoThongBao(db, { nhomId, nguoiNhan: tenDangNhap, noiDung: 'Bạn đã bị xóa khỏi nhóm.', now: new Date().toISOString() });
  return thanhCong({ thong_bao: 'Đã xóa thành viên' });
}

async function chuyenQuyenTruongNhom({ nhomId, tenDangNhapMoi, user }) {
  const db = await getDb();
  if (!tenDangNhapMoi) return thatBai(400, 'Thiếu thành viên nhận quyền');
  if (tenDangNhapMoi === user) return thatBai(400, 'Bạn đã là trưởng nhóm');

  const tvMoi = await db.collection('thanh_vien').findOne({ nhom_id: nhomId, ten_dang_nhap: tenDangNhapMoi, trang_thai: 'dang_hoat_dong' });
  if (!tvMoi) return thatBai(404, 'Thành viên không tồn tại trong nhóm');

  await chuyenTruongNhom(db, { nhomId, tenDangNhapMoi });
  return thanhCong({ thong_bao: 'Đã chuyển quyền trưởng nhóm' });
}

async function roiNhom({ nhomId, tenDangNhap, vaiTro, tenDangNhapMoi }) {
  const db = await getDb();
  const ketQua = await roiNhomVaXuLyQuyenTruong(db, { nhomId, tenDangNhap, vaiTro, tenDangNhapMoi });
  if (ketQua.loi) return thatBai(ketQua.status, ketQua.loi);
  return thanhCong({ thong_bao: ketQua.thong_bao });
}

module.exports = {
  themThanhVienVaoNhom,
  layDanhSachThanhVien,
  xoaThanhVienKhoiNhom,
  chuyenQuyenTruongNhom,
  roiNhom,
};
