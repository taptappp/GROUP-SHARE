// ──────────────────────────────────────────────
// CRON JOB: Kiểm tra deadline task mỗi 5 phút
// ──────────────────────────────────────────────
const { getDb, nextId } = require('../Database/db');
const { tinhTrangThaiTongHop } = require('../services/bai_viet_dich_vu');

let deadlineJobDaKhoiDong = false;
let deadlineJobInterval = null;

function deadlineHieuLucCaNhan(row, task) {
  return row?.deadline_ca_nhan || task?.deadline || task?.deadline_goc || '';
}

function taskDangTreTheoDeadlineHieuLuc(task, rows, now) {
  if (rows.length) {
    return rows.some(row => {
      const tt = row?.trang_thai || 'chua_nhan';
      if (['hoan_thanh', 'da_nop'].includes(tt)) return false;
      const d = new Date(deadlineHieuLucCaNhan(row, task));
      return !Number.isNaN(d.getTime()) && d < now;
    });
  }
  if (['hoan_thanh', 'da_nop'].includes(task.trang_thai_task || '')) return false;
  const d = new Date(task.deadline || task.deadline_goc || '');
  return !Number.isNaN(d.getTime()) && d < now;
}

async function guiThongBaoTaskTreHan(db, task, now, realtimeHub) {
  if (task.da_tre_deadline === true) return;
  const tieude = task.tieu_de || `Task #${task.id}`;
  const tbId = await nextId(db, 'thong_bao');
  await db.collection('thong_bao').insertOne({
    id: tbId,
    nhom_id: task.nhom_id,
    nguoi_nhan: task.tac_gia,
    noi_dung: `⚠️ Task "${tieude}" đã trễ deadline (${task.deadline || task.deadline_goc || ''}). Hãy kiểm tra và xử lý.`,
    loai: 'task_tre_han',
    bai_id: task.id,
    da_doc: false,
    ngay_tao: now.toISOString(),
  });
  realtimeHub?.emitToGroup(task.nhom_id, 'group_updated', { nhom_id: task.nhom_id, loai: 'task_tre_han', bai_id: task.id });
}

async function kiem_tra_deadline_task(realtimeHub) {
  const batDau = Date.now();
  try {
    const db = await getDb();
    const now = new Date();

    const taskCandidates = await db.collection('bai_viet').find({
      loai_bai: 'task',
      trang_thai_task: { $in: ['chua_nhan', 'dang_lam', 'su_co', 'tre_han'] },
    }).project({
      id: 1, nhom_id: 1, tac_gia: 1, tieu_de: 1, deadline: 1, deadline_goc: 1,
      trang_thai_task: 1, da_tre_deadline: 1,
    }).toArray();

    let soTreHanMoi = 0;
    let soTreHan = 0;
    for (const task of taskCandidates) {
      const rows = await db.collection('task_trang_thai_ca_nhan')
        .find({ bai_id: task.id })
        .project({ ten_dang_nhap: 1, trang_thai: 1, deadline_ca_nhan: 1 })
        .toArray();
      const dangTre = taskDangTreTheoDeadlineHieuLuc(task, rows, now);
      if (dangTre) {
        soTreHan += 1;
        if (task.da_tre_deadline !== true) soTreHanMoi += 1;
        await db.collection('bai_viet').updateOne(
          { id: task.id },
          { $set: { trang_thai_task: 'tre_han', ngay_cap_nhat: now.toISOString(), da_tre_deadline: true } }
        );
        await guiThongBaoTaskTreHan(db, task, now, realtimeHub);
      } else if (task.trang_thai_task === 'tre_han') {
        await db.collection('bai_viet').updateOne(
          { id: task.id },
          { $set: { trang_thai_task: tinhTrangThaiTongHop(rows), ngay_cap_nhat: now.toISOString(), da_tre_deadline: false } }
        );
      }
    }

    const sau24h = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const taskSapHanCandidates = await db.collection('bai_viet').find({
      loai_bai: 'task',
      trang_thai_task: { $in: ['chua_nhan', 'dang_lam'] },
      deadline: { $ne: null, $exists: true },
      canh_bao_sap_han: { $ne: true },
    }).project({ id: 1, nhom_id: 1, tieu_de: 1, deadline: 1 }).toArray();

    let soSapHan = 0;
    for (const task of taskSapHanCandidates) {
      const d = new Date(task.deadline);
      if (Number.isNaN(d.getTime()) || d < now || d > sau24h) continue;
      soSapHan += 1;
      const nguoiNhan = await db.collection('bai_nguoi_nhan').find({ bai_id: task.id }).project({ ten_dang_nhap: 1 }).toArray();
      const tieude = task.tieu_de || `Task #${task.id}`;
      for (const nn of nguoiNhan) {
        const tbId = await nextId(db, 'thong_bao');
        await db.collection('thong_bao').insertOne({
          id: tbId,
          nhom_id: task.nhom_id,
          nguoi_nhan: nn.ten_dang_nhap,
          noi_dung: `⏰ Task "${tieude}" sắp đến hạn vào ${task.deadline}. Hãy nộp sớm!`,
          loai: 'task_sap_han',
          bai_id: task.id,
          da_doc: false,
          ngay_tao: now.toISOString(),
        });
      }
      await db.collection('bai_viet').updateOne({ id: task.id }, { $set: { canh_bao_sap_han: true } });
    }

    if (soTreHanMoi || soSapHan) {
      console.log(`[CRON] Deadline task: trễ mới ${soTreHanMoi}/${soTreHan}, sắp hạn ${soSapHan}, ${Date.now() - batDau}ms`);
    }
  } catch (err) {
    console.error('[CRON] Lỗi kiểm tra deadline:', err.message || err);
  }
}

function bat_dau_kiem_tra_deadline_task(realtimeHub) {
  if (deadlineJobDaKhoiDong) return;
  deadlineJobDaKhoiDong = true;
  setTimeout(() => kiem_tra_deadline_task(realtimeHub), 5000);
  deadlineJobInterval = setInterval(() => kiem_tra_deadline_task(realtimeHub), 5 * 60 * 1000);
  if (deadlineJobInterval?.unref) deadlineJobInterval.unref();
}

module.exports = { bat_dau_kiem_tra_deadline_task, kiem_tra_deadline_task };
