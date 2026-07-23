const { xoaNhomVaDuLieuLienQuan } = require('./xoa_du_lieu_lien_quan');

async function chuyenTruongNhom(db, { nhomId, tenDangNhapMoi, now }) {
  const thoiGian = now || new Date().toISOString();
  await db.collection('thanh_vien').updateMany(
    { nhom_id: nhomId, trang_thai: 'dang_hoat_dong' },
    { $set: { vai_tro: 'thanh_vien' } }
  );
  await db.collection('thanh_vien').updateOne(
    { nhom_id: nhomId, ten_dang_nhap: tenDangNhapMoi },
    { $set: { vai_tro: 'truong_nhom' } }
  );
  await db.collection('nhom').updateOne(
    { id: nhomId },
    { $set: { truong_nhom: tenDangNhapMoi, ngay_cap_nhat: thoiGian } }
  );
}

async function layThanhVienHoatDongKhac(db, { nhomId, tenDangNhap }) {
  return db.collection('thanh_vien').find({
    nhom_id: nhomId,
    ten_dang_nhap: { $ne: tenDangNhap },
    trang_thai: 'dang_hoat_dong',
  }).toArray();
}

async function chuyenQuyenHoacXoaNhomKhiMatTruong(db, { nhom, tenDangNhap, now }) {
  const tvKhac = await db.collection('thanh_vien').findOne({
    nhom_id: nhom.id,
    ten_dang_nhap: { $ne: tenDangNhap },
    trang_thai: 'dang_hoat_dong',
  });

  if (!tvKhac) {
    await xoaNhomVaDuLieuLienQuan(db, nhom.id);
    return { daXoaNhom: true };
  }

  await chuyenTruongNhom(db, { nhomId: nhom.id, tenDangNhapMoi: tvKhac.ten_dang_nhap, now });
  return { daXoaNhom: false, truongNhomMoi: tvKhac.ten_dang_nhap };
}

async function roiNhomVaXuLyQuyenTruong(db, { nhomId, tenDangNhap, vaiTro, tenDangNhapMoi }) {
  if (vaiTro === 'truong_nhom') {
    const tvKhac = await layThanhVienHoatDongKhac(db, { nhomId, tenDangNhap });
    if (!tvKhac.length) {
      await xoaNhomVaDuLieuLienQuan(db, nhomId);
      return { thong_bao: 'Đã rời nhóm và xóa nhóm (không còn thành viên)' };
    }

    if (!tenDangNhapMoi) return { loi: 'Trưởng nhóm cần chỉ định người nhận quyền trước khi rời', status: 409 };
    const nguoiNhan = tvKhac.find(tv => tv.ten_dang_nhap === tenDangNhapMoi);
    if (!nguoiNhan) return { loi: 'Người nhận quyền không hợp lệ', status: 400 };
    await chuyenTruongNhom(db, { nhomId, tenDangNhapMoi });
  }

  await db.collection('thanh_vien').updateOne(
    { nhom_id: nhomId, ten_dang_nhap: tenDangNhap },
    { $set: { trang_thai: 'da_roi_nhom', vai_tro: 'thanh_vien' } }
  );
  return { thong_bao: 'Đã rời nhóm' };
}

module.exports = {
  chuyenTruongNhom,
  layThanhVienHoatDongKhac,
  chuyenQuyenHoacXoaNhomKhiMatTruong,
  roiNhomVaXuLyQuyenTruong,
};
