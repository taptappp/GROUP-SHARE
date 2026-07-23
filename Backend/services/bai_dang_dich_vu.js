const { getDb, nextId } = require('../Database/db');
const { layBaiViet, resetTrangThaiCaNhan } = require('./bai_viet_dich_vu');
const { thayTheTepDinhKem } = require('./dinh_kem_dich_vu');
const { xoaBaiVietVaBaiCon } = require('./xoa_du_lieu_lien_quan');
const { taoThongBao } = require('./thong_bao_dich_vu');

function thanhCong(body, status = 200, realtime = null) {
  return { status, body, realtime };
}

function thatBai(status, loi) {
  return { status, body: { loi } };
}

function laTruongNhom(vaiTroThanhVien) {
  return vaiTroThanhVien === 'truong_nhom';
}

function coQuyenXemBai({ vaiTroThanhVien, tenDangNhap }, bai) {
  // Router đã qua requireThanhVien; mọi thành viên đang hoạt động trong nhóm được xem bảng tin chung.
  // Người nhận chỉ xác định ai được giao làm task, không giới hạn quyền xem bài/task.
  if (vaiTroThanhVien) return true;
  return !!(bai?.tac_gia && bai.tac_gia === tenDangNhap);
}

function layNguoiNhanRieng(nguoiNhan = []) {
  if (!Array.isArray(nguoiNhan)) return [];
  return [...new Set(nguoiNhan.filter(tdl => tdl && tdl !== 'toan_nhom'))];
}

async function taoThongBaoNguoiNhan(db, { nhomId, nguoiNhan, nguoiGui, now }) {
  for (const tdl of nguoiNhan.filter(tdl => tdl !== nguoiGui)) {
    await taoThongBao(db, {
      nhomId,
      nguoiNhan: tdl,
      noiDung: 'Bạn được thêm vào một nội dung mới.',
      now,
    });
  }
}

async function luuNguoiNhanRieng(db, { baiId, nguoiNhan }) {
  for (const tdl of nguoiNhan) {
    const nnId = await nextId(db, 'bai_nguoi_nhan');
    await db.collection('bai_nguoi_nhan').insertOne({ id: nnId, bai_id: baiId, ten_dang_nhap: tdl });
  }
}

function realtimeBaiViet(nhomId, loai, baiId) {
  return { nhomId, suKien: 'group_updated', duLieu: { nhom_id: nhomId, loai, bai_id: baiId } };
}

async function layDanhSachBaiViet({ nhomId, user, vaiTroThanhVien }) {
  const db = await getDb();
  // Bảng tin nhóm là bảng tin chung: mọi thành viên trong nhóm đều thấy mọi bài/task của nhóm.
  // requireThanhVien ở route đã chặn người ngoài nhóm.
  const bais = await db.collection('bai_viet').find({ nhom_id: nhomId }).sort({ ngay_tao: -1 }).toArray();

  const result = await Promise.all(bais.map(bai => layBaiViet(db, bai.id, user)));
  return thanhCong(result.filter(Boolean));
}

async function taoBaiViet({ nhomId, user, body }) {
  const db = await getDb();
  const { tieu_de, noi_dung, noi_dung_html, nguoi_nhan, deadline } = body;
  const nhom = await db.collection('nhom').findOne({ id: nhomId });
  if (nhom?.trang_thai !== 'dang_hoat_dong') return thatBai(403, 'Nhóm đang ở chế độ chỉ đọc');
  if (!noi_dung?.trim() && !noi_dung_html?.trim()) return thatBai(400, 'Viết nội dung trước khi đăng');

  const loaiBai = deadline ? 'task' : 'bai_viet';
  const guiToanNhom = !Array.isArray(nguoi_nhan) || nguoi_nhan.includes('toan_nhom');
  const danhSachNguoiNhan = guiToanNhom ? [] : layNguoiNhanRieng(nguoi_nhan);
  const id = await nextId(db, 'bai_viet');
  const now = new Date().toISOString();
  const taskFields = loaiBai === 'task' ? {
    trang_thai_task: 'chua_nhan',
    deadline_goc: deadline || null,
    lan_giao: 1,
    lich_su_giao: [{
      nguoi_giao: user,
      nguoi_nhan_task: guiToanNhom ? ['toan_nhom'] : danhSachNguoiNhan,
      thoi_gian: now,
      ly_do: 'Giao lần đầu',
    }],
  } : {};
  const bai = {
    id,
    nhom_id: nhomId,
    tac_gia: user,
    tieu_de: (tieu_de || '').trim(),
    noi_dung: (noi_dung || '').trim(),
    noi_dung_html: (noi_dung_html || '').trim(),
    gui_toan_nhom: guiToanNhom,
    deadline: deadline || null,
    parent_task_id: null,
    loai_bai: loaiBai,
    da_sua: false,
    ngay_tao: now,
    ngay_cap_nhat: now,
    ...taskFields,
  };
  await db.collection('bai_viet').insertOne(bai);

  if (!guiToanNhom) {
    await luuNguoiNhanRieng(db, { baiId: id, nguoiNhan: danhSachNguoiNhan });
    await taoThongBaoNguoiNhan(db, { nhomId, nguoiNhan: danhSachNguoiNhan, nguoiGui: user, now });
  }

  if (loaiBai === 'task') {
    await resetTrangThaiCaNhan(db, bai, now);
  }

  return thanhCong(await layBaiViet(db, id, user), 201, realtimeBaiViet(nhomId, 'bai_viet_created', id));
}

async function layNguoiXemBai({ nhomId, baiId, user, vaiTroThanhVien }) {
  const db = await getDb();
  const bai = await layBaiViet(db, baiId, user);
  if (!bai || bai.nhom_id !== nhomId) return thatBai(404, 'Không tìm thấy bài viết');
  if (!coQuyenXemBai({ vaiTroThanhVien, tenDangNhap: user }, bai)) return thatBai(403, 'Bạn không có quyền xem bài này');

  const ds = await db.collection('luot_xem').find({ bai_id: baiId }).sort({ ngay_xem: -1 }).toArray();
  const result = await Promise.all(ds.map(async row => {
    const nd = await db.collection('nguoi_dung').findOne({ ten_dang_nhap: row.ten_dang_nhap });
    return { ten_dang_nhap: row.ten_dang_nhap, ho_ten: nd?.ho_ten || row.ten_dang_nhap, ngay_xem: row.ngay_xem };
  }));
  return thanhCong(result);
}

async function danhDauDaXemBai({ nhomId, baiId, user, vaiTroThanhVien }) {
  const db = await getDb();
  const bai = await layBaiViet(db, baiId, user);
  if (!bai || bai.nhom_id !== nhomId) return thatBai(404, 'Không tìm thấy bài viết');
  if (!coQuyenXemBai({ vaiTroThanhVien, tenDangNhap: user }, bai)) return thatBai(403, 'Bạn không có quyền xem bài này');

  const daXem = await db.collection('luot_xem').findOne({ bai_id: baiId, ten_dang_nhap: user });
  if (!daXem) {
    const xemId = await nextId(db, 'luot_xem');
    await db.collection('luot_xem').insertOne({ id: xemId, bai_id: baiId, nhom_id: nhomId, ten_dang_nhap: user, ngay_xem: new Date().toISOString() });
  }
  const so_xem = await db.collection('luot_xem').countDocuments({ bai_id: baiId });
  return thanhCong({ so_xem });
}

async function thichBaiViet({ nhomId, baiId, user, vaiTroThanhVien }) {
  const db = await getDb();
  const bai = await layBaiViet(db, baiId, user);
  if (!bai || bai.nhom_id !== nhomId) return thatBai(404, 'Không tìm thấy bài viết');
  if (!coQuyenXemBai({ vaiTroThanhVien, tenDangNhap: user }, bai)) return thatBai(403, 'Bạn không có quyền xem bài này');

  const daThich = await db.collection('thich_bai').findOne({ bai_id: baiId, ten_dang_nhap: user });
  if (daThich) {
    await db.collection('thich_bai').deleteOne({ bai_id: baiId, ten_dang_nhap: user });
  } else {
    const thichId = await nextId(db, 'thich_bai');
    await db.collection('thich_bai').insertOne({ id: thichId, bai_id: baiId, ten_dang_nhap: user, ngay_thich: new Date().toISOString() });
  }
  const so_thich = await db.collection('thich_bai').countDocuments({ bai_id: baiId });
  return thanhCong({ da_thich: !daThich, so_thich }, 200, realtimeBaiViet(nhomId, 'bai_viet_liked', baiId));
}

async function layChiTietBaiViet({ nhomId, baiId, user, vaiTroThanhVien }) {
  const db = await getDb();
  const bai = await layBaiViet(db, baiId, user);
  if (!bai || bai.nhom_id !== nhomId) return thatBai(404, 'Không tìm thấy bài viết');
  if (!coQuyenXemBai({ vaiTroThanhVien, tenDangNhap: user }, bai)) return thatBai(403, 'Bạn không có quyền xem bài này');
  return thanhCong(bai);
}

async function capNhatBaiViet({ nhomId, baiId, user, body }) {
  const db = await getDb();
  const nhom = await db.collection('nhom').findOne({ id: nhomId });
  if (nhom?.trang_thai !== 'dang_hoat_dong') return thatBai(403, 'Nhóm đang ở chế độ chỉ đọc');

  const bai = await db.collection('bai_viet').findOne({ id: baiId, nhom_id: nhomId });
  if (!bai) return thatBai(404, 'Không tìm thấy bài viết');
  if (bai.tac_gia !== user) return thatBai(403, 'Không có quyền sửa bài này');

  const { tieu_de, noi_dung, noi_dung_html, tep_dinh_kem } = body;
  if (!noi_dung?.trim() && !noi_dung_html?.trim()) return thatBai(400, 'Nội dung không được trống');
  const now = new Date().toISOString();
  await db.collection('bai_viet').updateOne({ id: baiId }, { $set: {
    tieu_de: (tieu_de || '').trim(),
    noi_dung: (noi_dung || '').trim(),
    noi_dung_html: (noi_dung_html || '').trim(),
    da_sua: true,
    ngay_cap_nhat: now,
  } });

  await thayTheTepDinhKem(db, { loaiChu: 'bai_viet', chuId: baiId, tep: tep_dinh_kem, now });
  return thanhCong(await layBaiViet(db, baiId, user), 200, realtimeBaiViet(nhomId, 'bai_viet_updated', baiId));
}

async function xoaBaiViet({ nhomId, baiId, user, vaiTroThanhVien }) {
  const db = await getDb();
  const bai = await db.collection('bai_viet').findOne({ id: baiId, nhom_id: nhomId });
  if (!bai) return thatBai(404, 'Không tìm thấy bài viết');
  if (bai.tac_gia !== user && !laTruongNhom(vaiTroThanhVien)) return thatBai(403, 'Không có quyền xóa bài này');

  if (laTruongNhom(vaiTroThanhVien) && bai.tac_gia !== user) {
    const nguoiXoa = await db.collection('nguoi_dung').findOne({ ten_dang_nhap: user });
    const now = new Date().toISOString();
    await taoThongBao(db, {
      nhomId,
      nguoiNhan: bai.tac_gia,
      noiDung: `Trưởng nhóm ${nguoiXoa?.ho_ten || user} đã xóa bài viết của bạn${bai.tieu_de ? ` "${bai.tieu_de}"` : ''}.`,
      now,
    });
  }

  await xoaBaiVietVaBaiCon(db, baiId);
  return thanhCong({ thong_bao: 'Đã xóa bài viết' }, 200, realtimeBaiViet(nhomId, 'bai_viet_deleted', baiId));
}

module.exports = {
  layDanhSachBaiViet,
  taoBaiViet,
  layNguoiXemBai,
  danhDauDaXemBai,
  thichBaiViet,
  layChiTietBaiViet,
  capNhatBaiViet,
  xoaBaiViet,
  coQuyenXemBai,
};
