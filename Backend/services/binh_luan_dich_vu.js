const { getDb, nextId } = require('../Database/db');
const { themTepDinhKem, thayTheTepDinhKem, rutGonTepDinhKem } = require('./dinh_kem_dich_vu');
const { xoaBinhLuanVaReply } = require('./xoa_du_lieu_lien_quan');
const { taoThongBao } = require('./thong_bao_dich_vu');

function thanhCong(body, status = 200, realtime = null) {
  return { status, body, realtime };
}

function thatBai(status, loi) {
  return { status, body: { loi } };
}

function realtimeBinhLuan(nhomId, loai, baiId, binhLuanId) {
  return { nhomId, suKien: 'group_updated', duLieu: { nhom_id: nhomId, loai, bai_id: baiId, binh_luan_id: binhLuanId } };
}

async function layBinhLuan(db, blId) {
  const bl = await db.collection('binh_luan').findOne({ id: blId });
  if (!bl) return null;
  const anh = await db.collection('dinh_kem')
    .find({ loai_chu: 'binh_luan', chu_id: blId, loai_file: 'anh' })
    .project({ du_lieu: 0 })
    .toArray();
  const tep = await db.collection('dinh_kem')
    .find({ loai_chu: 'binh_luan', chu_id: blId, loai_file: 'tep' })
    .project({ du_lieu: 0 })
    .toArray();
  const so_reply = await db.collection('binh_luan').countDocuments({ reply_id: blId });
  const { _id, ...blClean } = bl;
  return { ...blClean, anh_dinh_kem: anh.map(({ _id, ...x }) => rutGonTepDinhKem(x)), tep_dinh_kem: tep.map(({ _id, ...x }) => rutGonTepDinhKem(x)), so_reply };
}

async function layDanhSachBinhLuan({ nhomId, baiId }) {
  const db = await getDb();
  const bai = await db.collection('bai_viet').findOne({ id: baiId, nhom_id: nhomId });
  if (!bai) return thatBai(404, 'Không tìm thấy bài viết');

  const bls = await db.collection('binh_luan').find({ bai_id: baiId }).sort({ ngay_tao: 1 }).limit(300).toArray();
  const result = await Promise.all(bls.map(async bl => {
    const nd = await db.collection('nguoi_dung').findOne({ ten_dang_nhap: bl.tac_gia });
    const data = await layBinhLuan(db, bl.id);
    return { ...data, ho_ten: nd?.ho_ten || '' };
  }));
  return thanhCong(result.filter(Boolean));
}

async function taoBinhLuan({ nhomId, baiId, user, body }) {
  const db = await getDb();
  const { noi_dung, noi_dung_html, reply_id, tep = [] } = body;
  if (!noi_dung?.trim() && !noi_dung_html?.trim() && !(Array.isArray(tep) && tep.length)) return thatBai(400, 'Nội dung bình luận không được trống');

  const bai = await db.collection('bai_viet').findOne({ id: baiId, nhom_id: nhomId });
  if (!bai) return thatBai(404, 'Không tìm thấy bài viết');
  const nhom = await db.collection('nhom').findOne({ id: nhomId });
  if (nhom?.trang_thai !== 'dang_hoat_dong') return thatBai(403, 'Nhóm đang ở chế độ chỉ đọc');

  let replyIdVal = null;
  if (reply_id) {
    const blCha = await db.collection('binh_luan').findOne({ id: Number(reply_id), bai_id: baiId });
    if (!blCha) return thatBai(404, 'Không tìm thấy bình luận để trả lời');
    replyIdVal = blCha.id;
  }

  const id = await nextId(db, 'binh_luan');
  const now = new Date().toISOString();
  await db.collection('binh_luan').insertOne({
    id,
    nhom_id: nhomId,
    bai_id: baiId,
    tac_gia: user,
    noi_dung: (noi_dung || '').trim(),
    noi_dung_html: (noi_dung_html || '').trim(),
    reply_id: replyIdVal,
    da_sua: false,
    ngay_tao: now,
    ngay_cap_nhat: now,
  });
  await themTepDinhKem(db, { loaiChu: 'binh_luan', chuId: id, tep, now });

  if (bai.tac_gia !== user) {
    await taoThongBao(db, { nhomId, nguoiNhan: bai.tac_gia, noiDung: 'Có bình luận mới vào bài của bạn.', now });
  }

  if (replyIdVal) {
    const blCha = await db.collection('binh_luan').findOne({ id: replyIdVal });
    if (blCha && blCha.tac_gia !== user && blCha.tac_gia !== bai.tac_gia) {
      const nguoiReply = await db.collection('nguoi_dung').findOne({ ten_dang_nhap: user });
      await taoThongBao(db, {
        nhomId,
        nguoiNhan: blCha.tac_gia,
        noiDung: `${nguoiReply?.ho_ten || user} đã trả lời bình luận của bạn.`,
        now,
      });
    }
  }

  const binhLuanMoi = await layBinhLuan(db, id);
  const nd = await db.collection('nguoi_dung').findOne({ ten_dang_nhap: user });
  return thanhCong({ ...binhLuanMoi, ho_ten: nd?.ho_ten || '' }, 201, realtimeBinhLuan(nhomId, 'binh_luan_created', baiId, id));
}

async function capNhatBinhLuan({ nhomId, baiId, blId, user, body }) {
  const db = await getDb();
  const nhom = await db.collection('nhom').findOne({ id: nhomId });
  if (nhom?.trang_thai !== 'dang_hoat_dong') return thatBai(403, 'Nhóm đang ở chế độ chỉ đọc');

  const bl = await db.collection('binh_luan').findOne({ id: blId });
  if (!bl) return thatBai(404, 'Không tìm thấy bình luận');
  if (bl.bai_id !== baiId) return thatBai(404, 'Bình luận không thuộc bài viết này');
  if (bl.tac_gia !== user) return thatBai(403, 'Không phải bình luận của bạn');

  const { noi_dung, noi_dung_html, tep } = body;
  if (!noi_dung?.trim() && !noi_dung_html?.trim() && !(Array.isArray(tep) && tep.length)) return thatBai(400, 'Nội dung không được trống');
  const now = new Date().toISOString();
  await db.collection('binh_luan').updateOne({ id: blId }, { $set: {
    noi_dung: (noi_dung || '').trim(),
    noi_dung_html: (noi_dung_html || '').trim(),
    da_sua: true,
    ngay_cap_nhat: now,
  } });
  if (Array.isArray(tep)) {
    await thayTheTepDinhKem(db, { loaiChu: 'binh_luan', chuId: blId, tep, now });
  }

  return thanhCong(await layBinhLuan(db, blId), 200, realtimeBinhLuan(nhomId, 'binh_luan_updated', bl.bai_id, blId));
}

async function xoaBinhLuan({ baiId, blId, user, vaiTroThanhVien }) {
  const db = await getDb();
  const bl = await db.collection('binh_luan').findOne({ id: blId });
  if (!bl) return thatBai(404, 'Không tìm thấy bình luận');
  if (bl.bai_id !== baiId) return thatBai(404, 'Bình luận không thuộc bài viết này');
  if (bl.tac_gia !== user && vaiTroThanhVien !== 'truong_nhom') return thatBai(403, 'Không có quyền xóa');

  await xoaBinhLuanVaReply(db, blId);
  return thanhCong({ thong_bao: 'Đã xóa bình luận' }, 200, realtimeBinhLuan(bl.nhom_id, 'binh_luan_deleted', bl.bai_id, blId));
}

module.exports = {
  layDanhSachBinhLuan,
  taoBinhLuan,
  capNhatBinhLuan,
  xoaBinhLuan,
  layBinhLuan,
};
