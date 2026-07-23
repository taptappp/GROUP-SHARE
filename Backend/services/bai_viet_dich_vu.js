const { nextId } = require('../Database/db');
const { rutGonTepDinhKem } = require('./dinh_kem_dich_vu');

// ──────────────────────────────────────────────
// Helper: lấy danh sách username thực tế của người nhận task
// (khi gui_toan_nhom=true thì lấy từ thanh_vien của nhóm)
async function layDanhSachNguoiNhanThucTe(db, bai) {
  if (bai.gui_toan_nhom) {
    const tvs = await db.collection('thanh_vien').find({ nhom_id: bai.nhom_id, trang_thai: 'dang_hoat_dong' }).toArray();
    return tvs.map(t => t.ten_dang_nhap);
  }
  const rows = await db.collection('bai_nguoi_nhan').find({ bai_id: bai.id }).toArray();
  return rows.map(r => r.ten_dang_nhap);
}

// Helper: đặt/reset trạng thái cá nhân cho tất cả người nhận về chua_nhan
async function resetTrangThaiCaNhan(db, bai, now) {
  const danhSach = await layDanhSachNguoiNhanThucTe(db, bai);
  await db.collection('task_trang_thai_ca_nhan').deleteMany({ bai_id: bai.id });
  for (const tdl of danhSach) {
    const rid = await nextId(db, 'task_trang_thai_ca_nhan');
    await db.collection('task_trang_thai_ca_nhan').insertOne({
      id: rid, bai_id: bai.id, ten_dang_nhap: tdl,
      trang_thai: 'chua_nhan', ngay_cap_nhat: now,
    });
  }
  return danhSach;
}

// Helper: tính trang_thai_task tổng hợp từ các trạng thái cá nhân
function tinhTrangThaiTongHop(dsCaNhan) {
  if (!dsCaNhan.length) return 'chua_nhan';
  const ds = dsCaNhan.map(x => x.trang_thai);
  if (ds.every(t => t === 'hoan_thanh')) return 'hoan_thanh';
  if (ds.every(t => t === 'da_nop' || t === 'hoan_thanh')) return 'da_nop';
  if (ds.some(t => t === 'su_co')) return 'su_co';
  if (ds.some(t => t === 'dang_lam' || t === 'da_nop' || t === 'hoan_thanh')) return 'dang_lam';
  return 'chua_nhan';
}

async function capNhatTrangThaiTaskTongHopNeuCan(db, baiId, rowsCoSan = null) {
  const bai = await db.collection('bai_viet').findOne({ id: baiId, loai_bai: 'task' });
  if (!bai) return null;

  const rows = rowsCoSan || await db.collection('task_trang_thai_ca_nhan').find({ bai_id: baiId }).toArray();
  if (!rows.length) return bai.trang_thai_task || 'chua_nhan';

  const tongHop = tinhTrangThaiTongHop(rows);
  if (tongHop !== bai.trang_thai_task) {
    await db.collection('bai_viet').updateOne({ id: baiId }, { $set: { trang_thai_task: tongHop } });
  }
  return tongHop;
}

async function demBinhLuanCap1HienThi(db, baiId) {
  const taskLogIds = (await db.collection('binh_luan').find({
    bai_id: baiId,
    $or: [
      { loai_binh_luan: 'task_update' },
      { trang_thai_task: { $exists: true } },
      { loai: { $in: ['task_update', 'task_submission', 'task_action', 'nop_task', 'giao_lai', 'gia_han'] } },
      { type: { $in: ['task_update', 'task_submission', 'task_action', 'nop_task', 'giao_lai', 'gia_han'] } },
    ],
  }).project({ id: 1, _id: 0 }).toArray()).map(x => x.id);

  const filter = {
    bai_id: baiId,
    $nor: [
      { loai_binh_luan: 'task_update' },
      { trang_thai_task: { $exists: true } },
      { loai: { $in: ['task_update', 'task_submission', 'task_action', 'nop_task', 'giao_lai', 'gia_han'] } },
      { type: { $in: ['task_update', 'task_submission', 'task_action', 'nop_task', 'giao_lai', 'gia_han'] } },
    ],
  };
  if (taskLogIds.length) filter.reply_id = { $nin: taskLogIds };
  return db.collection('binh_luan').countDocuments(filter);
}



function laTaskCoDeadline(bai) {
  const dl = bai?.deadline || bai?.deadline_goc || '';
  if (!String(dl || '').trim()) return false;
  const d = new Date(dl);
  return !Number.isNaN(d.getTime());
}

async function demPhanHoiNopTask(db, baiId) {
  return db.collection('binh_luan').countDocuments({
    bai_id: baiId,
    $or: [
      { trang_thai_task: 'da_nop' },
      { loai: { $in: ['task_submission', 'nop_task'] } },
      { type: { $in: ['task_submission', 'nop_task'] } },
    ],
  });
}

async function layBaiViet(db, baiId, userHienTai = null) {
  const bai = await db.collection('bai_viet').findOne({ id: baiId });
  if (!bai) return null;
  const nguoi_nhan = bai.gui_toan_nhom
    ? ['toan_nhom']
    : (await db.collection('bai_nguoi_nhan').find({ bai_id: baiId }).toArray()).map(r => r.ten_dang_nhap);
  const thich = (await db.collection('thich_bai').find({ bai_id: baiId }).toArray()).map(r => r.ten_dang_nhap);
  const so_binh_luan = await demBinhLuanCap1HienThi(db, baiId);
  const laTaskWorkflow = laTaskCoDeadline(bai);
  const so_phan_hoi_task = laTaskWorkflow ? await demPhanHoiNopTask(db, baiId) : 0;
  const da_xem = (await db.collection('luot_xem').find({ bai_id: baiId }).toArray()).map(r => r.ten_dang_nhap);
  const anh_dinh_kem = await db.collection('dinh_kem')
    .find({ loai_chu: 'bai_viet', chu_id: baiId, loai_file: 'anh' })
    .project({ du_lieu: 0 })
    .toArray();
  const tep_dinh_kem = await db.collection('dinh_kem')
    .find({ loai_chu: 'bai_viet', chu_id: baiId, loai_file: 'tep' })
    .project({ du_lieu: 0 })
    .toArray();

  // Trạng thái cá nhân (chỉ cho task). Hàm đọc này không tự ghi/cập nhật bai_viet nữa.
  let trang_thai_ca_nhan = [];
  let trang_thai_cua_toi = null;
  if (laTaskWorkflow) {
    const rows = await db.collection('task_trang_thai_ca_nhan').find({ bai_id: baiId }).toArray();
    trang_thai_ca_nhan = rows.map(({ _id, ...r }) => r);
    if (userHienTai) {
      const mine = rows.find(r => r.ten_dang_nhap === userHienTai);
      trang_thai_cua_toi = mine ? mine.trang_thai : null;
      if (mine?.deadline_ca_nhan) bai.deadline_cua_toi = mine.deadline_ca_nhan;
    }
  }

  const { _id, ...baiClean } = bai;
  return {
    ...baiClean, nguoi_nhan, thich, da_xem, so_binh_luan, so_phan_hoi_task,
    anh_dinh_kem: anh_dinh_kem.map(({_id,...x})=>rutGonTepDinhKem(x)),
    tep_dinh_kem: tep_dinh_kem.map(({_id,...x})=>rutGonTepDinhKem(x)),
    trang_thai_ca_nhan,
    trang_thai_cua_toi,
  };
}

module.exports = {
  layDanhSachNguoiNhanThucTe,
  resetTrangThaiCaNhan,
  tinhTrangThaiTongHop,
  capNhatTrangThaiTaskTongHopNeuCan,
  layBaiViet,
};
