const { getDb, nextId } = require('../Database/db');
const { chuanHoaTenDangNhap } = require('./van_ban_dich_vu');
const { taoThongBao } = require('./thong_bao_dich_vu');
const { themThanhVienVaoNhom } = require('./thanh_vien_dich_vu');

function thanhCong(body, status = 200) {
  return { status, body };
}

function thatBai(status, loi) {
  return { status, body: { loi } };
}

async function layLoiMoiCuaToi({ user }) {
  const db = await getDb();
  const ds = await db.collection('loi_moi').find({ nguoi_nhan: user, trang_thai: 'cho_phan_hoi' }).sort({ ngay_gui: -1 }).toArray();
  const result = await Promise.all(ds.map(async lm => {
    const nhom = await db.collection('nhom').findOne({ id: lm.nhom_id });
    const nguoiGui = await db.collection('nguoi_dung').findOne({ ten_dang_nhap: lm.nguoi_gui });
    const { _id, ...lmClean } = lm;
    return { ...lmClean, ten_nhom: nhom?.ten || '', ho_ten_nguoi_gui: nguoiGui?.ho_ten || '' };
  }));
  return thanhCong(result);
}

async function phanHoiLoiMoi({ id, user, hanhDong }) {
  if (!['chap_nhan', 'tu_choi'].includes(hanhDong)) return thatBai(400, "Hành động phải là 'chap_nhan' hoặc 'tu_choi'");

  const db = await getDb();
  const loiMoi = await db.collection('loi_moi').findOne({ id });
  if (!loiMoi) return thatBai(404, 'Không tìm thấy lời mời');
  if (loiMoi.nguoi_nhan !== user) return thatBai(403, 'Không phải lời mời của bạn');
  if (loiMoi.trang_thai !== 'cho_phan_hoi') return thatBai(409, 'Lời mời này đã được xử lý');

  const now = new Date().toISOString();
  const nguoiNhan = await db.collection('nguoi_dung').findOne({ ten_dang_nhap: user });
  const nhom = await db.collection('nhom').findOne({ id: loiMoi.nhom_id });

  if (hanhDong === 'chap_nhan' && loiMoi.can_duyet) {
    await db.collection('loi_moi').updateOne({ id: loiMoi.id }, { $set: { trang_thai: 'cho_duyet', ngay_phan_hoi: now } });
    await taoThongBao(db, {
      nhomId: loiMoi.nhom_id,
      nguoiNhan: nhom?.truong_nhom,
      noiDung: `${nguoiNhan?.ho_ten || user} đã đồng ý lời mời. Hãy duyệt để thêm vào nhóm "${nhom?.ten}".`,
      now,
    });
    return thanhCong({ thong_bao: 'Đã chấp nhận lời mời. Vui lòng chờ trưởng nhóm duyệt.' });
  }

  await db.collection('loi_moi').updateOne({ id: loiMoi.id }, { $set: { trang_thai: hanhDong, ngay_phan_hoi: now } });

  if (hanhDong === 'chap_nhan') {
    await themThanhVienVaoNhom(db, { nhomId: loiMoi.nhom_id, tenDangNhap: user, now });
  }

  await taoThongBao(db, {
    nhomId: loiMoi.nhom_id,
    nguoiNhan: loiMoi.nguoi_gui,
    noiDung: `${nguoiNhan?.ho_ten || user} đã ${hanhDong === 'chap_nhan' ? 'chấp nhận' : 'từ chối'} lời mời.`,
    now,
  });

  return thanhCong({ thong_bao: hanhDong === 'chap_nhan' ? 'Đã tham gia nhóm' : 'Đã từ chối lời mời' });
}

async function huyLoiMoi({ id, user }) {
  const db = await getDb();
  const loiMoi = await db.collection('loi_moi').findOne({ id });
  if (!loiMoi) return thatBai(404, 'Không tìm thấy lời mời');
  if (loiMoi.nguoi_gui !== user) return thatBai(403, 'Bạn không phải người gửi lời mời này');
  if (loiMoi.trang_thai !== 'cho_phan_hoi') return thatBai(409, 'Lời mời này đã được xử lý');
  await db.collection('loi_moi').updateOne({ id: loiMoi.id }, { $set: { trang_thai: 'da_huy', ngay_phan_hoi: new Date().toISOString() } });
  return thanhCong({ thong_bao: 'Đã hủy lời mời' });
}

async function guiLaiLoiMoi({ id, user }) {
  const db = await getDb();
  const loiMoi = await db.collection('loi_moi').findOne({ id });
  if (!loiMoi) return thatBai(404, 'Không tìm thấy lời mời');
  if (loiMoi.nguoi_gui !== user) return thatBai(403, 'Bạn không phải người gửi lời mời này');
  if (loiMoi.trang_thai === 'cho_phan_hoi') return thatBai(409, 'Lời mời đang chờ phản hồi');

  const nhom = await db.collection('nhom').findOne({ id: loiMoi.nhom_id });
  if (!nhom || nhom.truong_nhom !== user) return thatBai(403, 'Chỉ trưởng nhóm mới có thể gửi lại lời mời');

  const daLaTV = await db.collection('thanh_vien').findOne({ nhom_id: loiMoi.nhom_id, ten_dang_nhap: loiMoi.nguoi_nhan, trang_thai: 'dang_hoat_dong' });
  if (daLaTV) return thatBai(409, 'Người này đã là thành viên của nhóm');

  await db.collection('loi_moi').updateOne({ id: loiMoi.id }, { $set: { trang_thai: 'cho_phan_hoi', ngay_gui: new Date().toISOString(), ngay_phan_hoi: null } });
  return thanhCong({ thong_bao: 'Đã gửi lại lời mời' });
}

async function layLoiMoiCuaNhom({ nhomId, user, laTruong }) {
  const db = await getDb();
  const query = laTruong ? { nhom_id: nhomId } : { nhom_id: nhomId, nguoi_gui: user };
  const ds = await db.collection('loi_moi').find(query).sort({ ngay_gui: -1 }).toArray();
  const result = await Promise.all(ds.map(async lm => {
    const nd = await db.collection('nguoi_dung').findOne({ ten_dang_nhap: lm.nguoi_nhan });
    const nguoiGui = await db.collection('nguoi_dung').findOne({ ten_dang_nhap: lm.nguoi_gui });
    const { _id, ...lmClean } = lm;
    return { ...lmClean, ho_ten_nguoi_nhan: nd?.ho_ten || '', ho_ten_nguoi_gui: nguoiGui?.ho_ten || '' };
  }));
  return thanhCong(result);
}

async function taoLoiMoi({ nhomId, user, vaiTroThanhVien, nguoiNhanRaw }) {
  const nguoiNhan = chuanHoaTenDangNhap(nguoiNhanRaw);
  if (!nguoiNhan) return thatBai(400, 'Thiếu người nhận');
  if (nguoiNhan === user) return thatBai(400, 'Không thể mời chính mình');

  const db = await getDb();
  const laTruong = vaiTroThanhVien === 'truong_nhom';

  const userNhan = await db.collection('nguoi_dung').findOne({ ten_dang_nhap: nguoiNhan });
  if (!userNhan) return thatBai(404, 'Người dùng không tồn tại');

  const daLaTV = await db.collection('thanh_vien').findOne({ nhom_id: nhomId, ten_dang_nhap: nguoiNhan, trang_thai: 'dang_hoat_dong' });
  if (daLaTV) return thatBai(409, 'Người dùng đã là thành viên');

  const daCoLoiMoi = await db.collection('loi_moi').findOne({ nhom_id: nhomId, nguoi_nhan: nguoiNhan, trang_thai: { $in: ['cho_phan_hoi', 'cho_duyet'] } });
  if (daCoLoiMoi) return thatBai(409, 'Đã có lời mời đang chờ xử lý');

  const loiMoi = {
    id: await nextId(db, 'loi_moi'),
    nhom_id: nhomId,
    nguoi_gui: user,
    nguoi_nhan: nguoiNhan,
    trang_thai: 'cho_phan_hoi',
    can_duyet: !laTruong,
    ngay_gui: new Date().toISOString(),
    ngay_phan_hoi: null,
  };
  await db.collection('loi_moi').insertOne(loiMoi);

  const nhom = await db.collection('nhom').findOne({ id: nhomId });
  await taoThongBao(db, {
    nhomId,
    nguoiNhan,
    noiDung: `Bạn có lời mời tham gia nhóm "${nhom?.ten}".`,
    now: loiMoi.ngay_gui,
  });

  const { _id, ...loiMoiClean } = loiMoi;
  return thanhCong(loiMoiClean, 201);
}

async function duyetLoiMoi({ nhomId, id, hanhDong }) {
  const db = await getDb();
  const loiMoi = await db.collection('loi_moi').findOne({ id, nhom_id: nhomId });
  if (!loiMoi) return thatBai(404, 'Không tìm thấy lời mời');
  if (loiMoi.trang_thai !== 'cho_duyet') return thatBai(409, 'Lời mời không ở trạng thái chờ duyệt');

  const hd = hanhDong || 'chap_nhan';
  if (!['chap_nhan', 'tu_choi'].includes(hd)) return thatBai(400, "Hành động phải là 'chap_nhan' hoặc 'tu_choi'");

  const now = new Date().toISOString();
  if (hd === 'tu_choi') {
    await db.collection('loi_moi').updateOne({ id: loiMoi.id }, { $set: { trang_thai: 'tu_choi', ngay_duyet: now } });
    return thanhCong({ thong_bao: 'Đã từ chối lời mời' });
  }

  await themThanhVienVaoNhom(db, { nhomId, tenDangNhap: loiMoi.nguoi_nhan, now });
  await db.collection('loi_moi').updateOne({ id: loiMoi.id }, { $set: { trang_thai: 'chap_nhan', ngay_duyet: now } });

  const nhom = await db.collection('nhom').findOne({ id: nhomId });
  await taoThongBao(db, {
    nhomId,
    nguoiNhan: loiMoi.nguoi_nhan,
    noiDung: `Trưởng nhóm đã duyệt bạn vào nhóm "${nhom?.ten}".`,
    now,
  });

  return thanhCong({ thong_bao: 'Đã duyệt, thành viên mới đã vào nhóm' });
}

async function duyetTatCaLoiMoi({ nhomId }) {
  const db = await getDb();
  const dsCho = await db.collection('loi_moi').find({ nhom_id: nhomId, trang_thai: 'cho_duyet' }).toArray();
  if (!dsCho.length) return thanhCong({ thong_bao: 'Không có lời mời nào chờ duyệt', so_luong: 0 });

  const nhom = await db.collection('nhom').findOne({ id: nhomId });
  const now = new Date().toISOString();
  for (const lm of dsCho) {
    await themThanhVienVaoNhom(db, { nhomId, tenDangNhap: lm.nguoi_nhan, now });
    await db.collection('loi_moi').updateOne({ id: lm.id }, { $set: { trang_thai: 'chap_nhan', ngay_duyet: now } });
    await taoThongBao(db, {
      nhomId,
      nguoiNhan: lm.nguoi_nhan,
      noiDung: `Trưởng nhóm đã duyệt bạn vào nhóm "${nhom?.ten}".`,
      now,
    });
  }
  return thanhCong({ thong_bao: `Đã duyệt ${dsCho.length} thành viên vào nhóm`, so_luong: dsCho.length });
}

module.exports = {
  layLoiMoiCuaToi,
  phanHoiLoiMoi,
  huyLoiMoi,
  guiLaiLoiMoi,
  layLoiMoiCuaNhom,
  taoLoiMoi,
  duyetLoiMoi,
  duyetTatCaLoiMoi,
};
