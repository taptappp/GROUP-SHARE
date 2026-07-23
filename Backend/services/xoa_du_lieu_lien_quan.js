function locTrungLap(ds) {
  return [...new Set((ds || []).map(Number).filter(Number.isFinite))];
}

async function xoaDuLieuCuaBaiViet(db, baiIdsRaw) {
  const baiIds = locTrungLap(baiIdsRaw);
  if (baiIds.length === 0) return [];

  const binhLuanIds = (await db.collection('binh_luan').find({ bai_id: { $in: baiIds } }).toArray()).map(bl => bl.id);
  if (binhLuanIds.length > 0) {
    await db.collection('dinh_kem').deleteMany({ loai_chu: 'binh_luan', chu_id: { $in: binhLuanIds } });
  }

  await db.collection('binh_luan').deleteMany({ bai_id: { $in: baiIds } });
  await db.collection('thich_bai').deleteMany({ bai_id: { $in: baiIds } });
  await db.collection('luot_xem').deleteMany({ bai_id: { $in: baiIds } });
  await db.collection('bai_nguoi_nhan').deleteMany({ bai_id: { $in: baiIds } });
  await db.collection('task_trang_thai_ca_nhan').deleteMany({ bai_id: { $in: baiIds } });
  await db.collection('dinh_kem').deleteMany({ loai_chu: 'bai_viet', chu_id: { $in: baiIds } });
  await db.collection('bai_viet').deleteMany({ id: { $in: baiIds } });

  return baiIds;
}

async function xoaBaiVietVaBaiCon(db, baiId) {
  const baiConIds = (await db.collection('bai_viet').find({ parent_task_id: Number(baiId) }).toArray()).map(bai => bai.id);
  return xoaDuLieuCuaBaiViet(db, [Number(baiId), ...baiConIds]);
}

async function xoaNhomVaDuLieuLienQuan(db, nhomId) {
  const baiIds = (await db.collection('bai_viet').find({ nhom_id: Number(nhomId) }).toArray()).map(bai => bai.id);
  await xoaDuLieuCuaBaiViet(db, baiIds);
  await db.collection('loi_moi').deleteMany({ nhom_id: Number(nhomId) });
  await db.collection('thong_bao').deleteMany({ nhom_id: Number(nhomId) });
  await db.collection('thanh_vien').deleteMany({ nhom_id: Number(nhomId) });
  await db.collection('nhom').deleteOne({ id: Number(nhomId) });
}

async function xoaBaiVietTheoTacGia(db, tenDangNhap) {
  const baiIds = (await db.collection('bai_viet').find({ tac_gia: tenDangNhap }).toArray()).map(bai => bai.id);
  return xoaDuLieuCuaBaiViet(db, baiIds);
}

async function xoaBinhLuanNopTask(db, { baiId, nguoiNhan }) {
  const query = {
    bai_id: Number(baiId),
    loai_binh_luan: 'task_update',
    trang_thai_task: 'da_nop',
  };
  if (Array.isArray(nguoiNhan)) query.tac_gia = { $in: nguoiNhan };
  else if (nguoiNhan) query.tac_gia = nguoiNhan;

  const binhLuans = await db.collection('binh_luan').find(query).toArray();
  const binhLuanIds = binhLuans.map(bl => bl.id);
  if (binhLuanIds.length > 0) {
    await db.collection('dinh_kem').deleteMany({ loai_chu: 'binh_luan', chu_id: { $in: binhLuanIds } });
    await db.collection('binh_luan').deleteMany({ id: { $in: binhLuanIds } });
  }
  return binhLuanIds;
}

async function xoaBinhLuanVaReply(db, blId) {
  const id = Number(blId);
  const replyIds = (await db.collection('binh_luan').find({ reply_id: id }).toArray()).map(r => r.id);
  const idsCanXoa = [id, ...replyIds];
  await db.collection('dinh_kem').deleteMany({ loai_chu: 'binh_luan', chu_id: { $in: idsCanXoa } });
  await db.collection('binh_luan').deleteMany({ id: { $in: idsCanXoa } });
  return idsCanXoa;
}

module.exports = {
  xoaDuLieuCuaBaiViet,
  xoaBaiVietVaBaiCon,
  xoaNhomVaDuLieuLienQuan,
  xoaBaiVietTheoTacGia,
  xoaBinhLuanNopTask,
  xoaBinhLuanVaReply,
};
