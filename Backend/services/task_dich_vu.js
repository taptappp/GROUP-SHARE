const { getDb, nextId } = require('../Database/db');
const {
  layBaiViet,
  tinhTrangThaiTongHop,
  layDanhSachNguoiNhanThucTe,
} = require('./bai_viet_dich_vu');
const { themTepDinhKem } = require('./dinh_kem_dich_vu');
const { taoThongBao } = require('./thong_bao_dich_vu');
const { thoatHtml } = require('./van_ban_dich_vu');

function thanhCong(body, status = 200, realtime = null) {
  return { status, body, realtime };
}

function thatBai(status, loi) {
  return { status, body: { loi } };
}

function deadlineHieuLucCaNhan(row, bai) {
  return row?.deadline_ca_nhan || bai?.deadline || bai?.deadline_goc || '';
}

function kiemTraTaskTreDeadline(bai, mocSoSanh = new Date(), dsCaNhan = null) {
  if (!bai) return false;
  const rows = Array.isArray(dsCaNhan) ? dsCaNhan : (Array.isArray(bai.trang_thai_ca_nhan) ? bai.trang_thai_ca_nhan : []);
  if (rows.length) {
    return rows.some(row => {
      const tt = row?.trang_thai || 'chua_nhan';
      if (['hoan_thanh', 'da_nop'].includes(tt)) return false;
      const ngayDeadline = new Date(deadlineHieuLucCaNhan(row, bai));
      return !Number.isNaN(ngayDeadline.getTime()) && mocSoSanh > ngayDeadline;
    });
  }
  const deadline = bai.deadline || bai.deadline_goc;
  const ngayDeadline = new Date(deadline);
  if (Number.isNaN(ngayDeadline.getTime())) return false;
  if ((bai.trang_thai_task || '') === 'hoan_thanh') {
    return bai.ngay_hoan_thanh ? new Date(bai.ngay_hoan_thanh) > ngayDeadline : false;
  }
  if (['hoan_thanh', 'da_nop'].includes(bai.trang_thai_task || '')) return false;
  return mocSoSanh > ngayDeadline;
}

function laNguoiQuanLyTask({ vaiTroThanhVien, tenDangNhap }, bai) {
  // Người tạo/giao task là người quản lý task đó. Trưởng nhóm không tự động quản lý task do người khác tạo.
  return !!tenDangNhap && bai.tac_gia === tenDangNhap;
}

async function laNguoiNhanTask(db, bai, tenDangNhap) {
  if (bai.gui_toan_nhom) return true;
  const row = await db.collection('bai_nguoi_nhan').findOne({ bai_id: bai.id, ten_dang_nhap: tenDangNhap });
  return row !== null;
}

async function layHoTen(db, tenDangNhap) {
  const nguoiDung = await db.collection('nguoi_dung').findOne({ ten_dang_nhap: tenDangNhap });
  return nguoiDung?.ho_ten || tenDangNhap;
}

async function taoBinhLuanHeThong(db, { nhomId, baiId, tacGia, noiDung, trangThaiTask, now }) {
  const blId = await nextId(db, 'binh_luan');
  await db.collection('binh_luan').insertOne({
    id: blId,
    nhom_id: nhomId,
    bai_id: baiId,
    tac_gia: tacGia,
    noi_dung: noiDung,
    noi_dung_html: `<p>${thoatHtml(noiDung)}</p>`,
    reply_id: null,
    loai_binh_luan: 'task_update',
    trang_thai_task: trangThaiTask,
    da_sua: false,
    ngay_tao: now,
    ngay_cap_nhat: now,
  });
  return blId;
}

async function capNhatTrangThaiTongHop(db, { bai, baiId, trangThaiYeuCau, now }) {
  const rows = await db.collection('task_trang_thai_ca_nhan').find({ bai_id: baiId }).toArray();
  const tongHop = tinhTrangThaiTongHop(rows);
  const setBai = { trang_thai_task: tongHop, ngay_cap_nhat: now };
  const unsetBai = {};

  if (tongHop === 'da_nop') setBai.ngay_nop = now;
  if (tongHop === 'hoan_thanh') {
    setBai.ngay_hoan_thanh = now;
  } else {
    unsetBai.ngay_hoan_thanh = '';
  }

  const baiDeKiemTraTreHan = { ...(bai || {}), ...setBai };
  setBai.da_tre_deadline = kiemTraTaskTreDeadline(baiDeKiemTraTreHan, new Date(now), rows);

  const update = { $set: setBai };
  if (Object.keys(unsetBai).length) update.$unset = unsetBai;
  await db.collection('bai_viet').updateOne({ id: baiId }, update);
  return { rows, tongHop, trangThaiYeuCau };
}

function realtimeTask(nhomId, loai, baiId) {
  return { nhomId, suKien: 'group_updated', duLieu: { nhom_id: nhomId, loai, bai_id: baiId } };
}

async function taoThongBaoAnToan(db, payload) {
  try {
    await taoThongBao(db, payload);
  } catch (err) {
    console.error('[TASK] Lỗi tạo thông báo, không chặn thao tác task:', err.message || err);
  }
}


function danhSachTenHopLe(ds) {
  return [...new Set((Array.isArray(ds) ? ds : [])
    .map(x => String(x || '').trim())
    .filter(Boolean))];
}

async function layNguoiNhanTaskHienTai(db, bai) {
  if (bai.gui_toan_nhom) {
    const tvs = await db.collection('thanh_vien').find({ nhom_id: bai.nhom_id, trang_thai: 'dang_hoat_dong' }).toArray();
    return tvs.map(tv => tv.ten_dang_nhap);
  }
  const rows = await db.collection('bai_nguoi_nhan').find({ bai_id: bai.id }).toArray();
  return rows.map(row => row.ten_dang_nhap);
}

async function ghiDanhSachNguoiNhanTask(db, baiId, danhSachNguoiNhan) {
  await db.collection('bai_nguoi_nhan').deleteMany({ bai_id: baiId });
  for (const tdl of danhSachNguoiNhan) {
    const nnId = await nextId(db, 'bai_nguoi_nhan');
    await db.collection('bai_nguoi_nhan').insertOne({ id: nnId, bai_id: baiId, ten_dang_nhap: tdl });
  }
}

async function damBaoTrangThaiCaNhan(db, { baiId, tenDangNhap, now, trangThai = 'chua_nhan', deadlineCaNhan = '' }) {
  const row = await db.collection('task_trang_thai_ca_nhan').findOne({ bai_id: baiId, ten_dang_nhap: tenDangNhap });
  const setFields = { ngay_cap_nhat: now };
  if (deadlineCaNhan) setFields.deadline_ca_nhan = deadlineCaNhan;
  if (!row) {
    const rid = await nextId(db, 'task_trang_thai_ca_nhan');
    await db.collection('task_trang_thai_ca_nhan').insertOne({
      id: rid,
      bai_id: baiId,
      ten_dang_nhap: tenDangNhap,
      trang_thai: trangThai,
      ngay_cap_nhat: now,
      ...(deadlineCaNhan ? { deadline_ca_nhan: deadlineCaNhan } : {}),
    });
    return;
  }
  await db.collection('task_trang_thai_ca_nhan').updateOne(
    { bai_id: baiId, ten_dang_nhap: tenDangNhap },
    { $set: setFields }
  );
}

async function resetTrangThaiNguoiBiGiaoLai(db, { baiId, tenDangNhap, now, deadlineCaNhan = '', nguoiGiaoLai = '', lyDo = '' }) {
  const setFields = {
    trang_thai: 'chua_nhan',
    ngay_cap_nhat: now,
    nguoi_giao_lai: nguoiGiaoLai,
    ngay_giao_lai: now,
    ly_do_giao_lai: lyDo || '',
  };
  if (deadlineCaNhan) setFields.deadline_ca_nhan = deadlineCaNhan;
  await damBaoTrangThaiCaNhan(db, { baiId, tenDangNhap, now, deadlineCaNhan });
  await db.collection('task_trang_thai_ca_nhan').updateOne(
    { bai_id: baiId, ten_dang_nhap: tenDangNhap },
    {
      $set: setFields,
      $inc: { so_lan_giao_lai: 1 },
      $unset: {
        ngay_nop: '',
        nguoi_duyet: '',
        ngay_duyet: '',
        nguoi_yeu_cau_gui_lai: '',
        ngay_yeu_cau_gui_lai: '',
        ly_do_gui_lai: '',
      },
    }
  );
}

async function giaHanDeadlineCaNhan(db, { baiId, tenDangNhap, now, deadlineMoi, user, lyDo }) {
  const rowHienTai = await db.collection('task_trang_thai_ca_nhan').findOne({ bai_id: baiId, ten_dang_nhap: tenDangNhap });
  if (rowHienTai?.trang_thai === 'hoan_thanh') return;
  await damBaoTrangThaiCaNhan(db, { baiId, tenDangNhap, now, deadlineCaNhan: deadlineMoi });
  await db.collection('task_trang_thai_ca_nhan').updateOne(
    { bai_id: baiId, ten_dang_nhap: tenDangNhap },
    {
      $set: {
        deadline_ca_nhan: deadlineMoi,
        ngay_cap_nhat: now,
        nguoi_gia_han: user,
        ngay_gia_han: now,
        ly_do_gia_han: lyDo || '',
      },
      $inc: { so_lan_gia_han: 1 },
    }
  );
}

async function giaHanDeadlineToanTask(db, { baiId, danhSachNguoiNhan, now, user, lyDo }) {
  for (const tdl of danhSachNguoiNhan) {
    await damBaoTrangThaiCaNhan(db, { baiId, tenDangNhap: tdl, now });
    const rowHienTai = await db.collection('task_trang_thai_ca_nhan').findOne({ bai_id: baiId, ten_dang_nhap: tdl });
    if (rowHienTai?.trang_thai === 'hoan_thanh') continue;
    await db.collection('task_trang_thai_ca_nhan').updateOne(
      { bai_id: baiId, ten_dang_nhap: tdl },
      {
        $set: {
          ngay_cap_nhat: now,
          nguoi_gia_han: user,
          ngay_gia_han: now,
          ly_do_gia_han: lyDo || '',
        },
        $unset: { deadline_ca_nhan: '' },
        $inc: { so_lan_gia_han: 1 },
      }
    );
  }
}

async function xuLyDuyetCaNhan({ db, bai, nhomId, baiId, user, now, trangThai, ghiChu, nguoiDuyetTask }) {
  const nguoiCanDuyet = String(nguoiDuyetTask || '').trim();
  if (!nguoiCanDuyet) return thatBai(400, 'Thiếu người cần xử lý bài nộp');

  const rowCaNhan = await db.collection('task_trang_thai_ca_nhan').findOne({ bai_id: baiId, ten_dang_nhap: nguoiCanDuyet });
  if (!rowCaNhan) return thatBai(404, 'Không tìm thấy trạng thái của người nhận này');
  if (!['da_nop', 'hoan_thanh'].includes(rowCaNhan.trang_thai)) return thatBai(400, 'Chỉ xử lý bài đã nộp hoặc đã duyệt');

  const laDuyet = trangThai === 'hoan_thanh';
  const laYeuCauNopLai = ['dang_lam', 'can_lam_lai', 'yeu_cau_nop_lai'].includes(trangThai)
    || (trangThai === 'da_nop' && rowCaNhan.trang_thai === 'hoan_thanh');
  if (!laDuyet && !laYeuCauNopLai) return thatBai(400, 'Trạng thái duyệt cá nhân không hợp lệ');
  if (laDuyet && rowCaNhan.trang_thai !== 'da_nop') return thatBai(400, 'Chỉ duyệt bài đang ở trạng thái đã nộp');

  const daDuocDuyetTruocDo = rowCaNhan.trang_thai === 'hoan_thanh';
  let capNhatCaNhan;
  if (laDuyet) {
    capNhatCaNhan = {
      $set: { trang_thai: 'hoan_thanh', ngay_cap_nhat: now, nguoi_duyet: user, ngay_duyet: now },
      $inc: { so_lan_duyet: 1 },
      $unset: {
        nguoi_yeu_cau_gui_lai: '',
        ngay_yeu_cau_gui_lai: '',
        ly_do_gui_lai: '',
        nguoi_huy_duyet: '',
        ngay_huy_duyet: '',
      },
    };
  } else {
    capNhatCaNhan = {
      $set: {
        trang_thai: 'dang_lam',
        ngay_cap_nhat: now,
        nguoi_yeu_cau_gui_lai: user,
        ngay_yeu_cau_gui_lai: now,
        ly_do_gui_lai: ghiChu || '',
        ...(daDuocDuyetTruocDo ? { nguoi_huy_duyet: user, ngay_huy_duyet: now } : {}),
      },
      $inc: {
        so_lan_gui_lai: 1,
        ...(daDuocDuyetTruocDo ? { so_lan_huy_duyet: 1 } : {}),
      },
      $unset: { nguoi_duyet: '', ngay_duyet: '', ngay_nop: '' },
    };
  }
  await db.collection('task_trang_thai_ca_nhan').updateOne({ bai_id: baiId, ten_dang_nhap: nguoiCanDuyet }, capNhatCaNhan);

  await capNhatTrangThaiTongHop(db, { bai, baiId, trangThaiYeuCau: laDuyet ? 'hoan_thanh' : 'yeu_cau_nop_lai', now });
  const tenNguoi = await layHoTen(db, user);
  const tenNguoiNhan = await layHoTen(db, nguoiCanDuyet);
  const tieude = bai.tieu_de || `Task #${baiId}`;
  const ndBL = laDuyet
    ? `${tenNguoi} đã duyệt bài nộp của ${tenNguoiNhan}`
    : `${tenNguoi} không chấp nhận bài nộp của ${tenNguoiNhan} và yêu cầu nộp lại${ghiChu ? ': ' + ghiChu : ''}`;

  await taoBinhLuanHeThong(db, { nhomId, baiId, tacGia: user, noiDung: ndBL, trangThaiTask: laDuyet ? 'hoan_thanh' : 'yeu_cau_nop_lai', now });

  if (nguoiCanDuyet !== user) {
    const msgTB = laDuyet
      ? `Bài nộp task "${tieude}" của bạn đã được duyệt`
      : `Bài nộp task "${tieude}" chưa được chấp nhận, vui lòng nộp lại`;
    await taoThongBaoAnToan(db, { nhomId, nguoiNhan: nguoiCanDuyet, noiDung: msgTB, loai: 'task', baiId, now });
  }

  return thanhCong(await layBaiViet(db, baiId, user), 200, realtimeTask(nhomId, 'task_updated', baiId));
}

async function xuLyDuyetTatCa({ db, bai, nhomId, baiId, user, now, trangThai, ghiChu }) {
  const laDuyetTatCa = trangThai === 'hoan_thanh';
  const ttMoi = laDuyetTatCa ? 'hoan_thanh' : 'dang_lam';
  const rowsHienTai = await db.collection('task_trang_thai_ca_nhan').find({ bai_id: baiId }).toArray();
  const rowsXuLy = rowsHienTai.filter(row => laDuyetTatCa
    ? row.trang_thai === 'da_nop'
    : ['da_nop', 'hoan_thanh'].includes(row.trang_thai));
  if (!rowsXuLy.length) {
    return thatBai(400, laDuyetTatCa
      ? 'Không có bài nộp nào đang chờ duyệt'
      : 'Không có bài nộp/duyệt nào để yêu cầu nộp lại');
  }

  for (const row of rowsXuLy) {
    const daDuocDuyetTruocDo = row.trang_thai === 'hoan_thanh';
    const capNhatTungNguoi = laDuyetTatCa
      ? {
          $set: { trang_thai: ttMoi, ngay_cap_nhat: now, nguoi_duyet: user, ngay_duyet: now },
          $inc: { so_lan_duyet: 1 },
          $unset: { nguoi_yeu_cau_gui_lai: '', ngay_yeu_cau_gui_lai: '', ly_do_gui_lai: '', nguoi_huy_duyet: '', ngay_huy_duyet: '' },
        }
      : {
          $set: {
            trang_thai: ttMoi,
            ngay_cap_nhat: now,
            nguoi_yeu_cau_gui_lai: user,
            ngay_yeu_cau_gui_lai: now,
            ly_do_gui_lai: ghiChu || '',
            ...(daDuocDuyetTruocDo ? { nguoi_huy_duyet: user, ngay_huy_duyet: now } : {}),
          },
          $inc: {
            so_lan_gui_lai: 1,
            ...(daDuocDuyetTruocDo ? { so_lan_huy_duyet: 1 } : {}),
          },
          $unset: { nguoi_duyet: '', ngay_duyet: '', ngay_nop: '' },
        };
    await db.collection('task_trang_thai_ca_nhan').updateOne({ bai_id: baiId, ten_dang_nhap: row.ten_dang_nhap }, capNhatTungNguoi);
  }

  await capNhatTrangThaiTongHop(db, { bai, baiId, trangThaiYeuCau: trangThai, now });

  const tenNguoi = await layHoTen(db, user);
  const tieude = bai.tieu_de || `Task #${baiId}`;
  const ndBL = laDuyetTatCa
    ? `${tenNguoi} đã duyệt ${rowsXuLy.length} bài nộp task`
    : `${tenNguoi} đã yêu cầu ${rowsXuLy.length} thành viên nộp lại${ghiChu ? ': ' + ghiChu : ''}`;
  await taoBinhLuanHeThong(db, { nhomId, baiId, tacGia: user, noiDung: ndBL, trangThaiTask: trangThai, now });

  for (const row of rowsXuLy.filter(r => r.ten_dang_nhap !== user)) {
    const msgTB = laDuyetTatCa
      ? `Bài nộp task "${tieude}" của bạn đã được duyệt`
      : `Bài nộp task "${tieude}" chưa được chấp nhận, vui lòng nộp lại`;
    await taoThongBaoAnToan(db, { nhomId, nguoiNhan: row.ten_dang_nhap, noiDung: msgTB, loai: 'task', baiId, now });
  }

  return thanhCong(await layBaiViet(db, baiId, user), 200, realtimeTask(nhomId, 'task_updated', baiId));
}

async function xuLyThanhVienCapNhat({ db, bai, nhomId, baiId, user, now, trangThai, ghiChu, tep }) {
  let rowCaNhan = await db.collection('task_trang_thai_ca_nhan').findOne({ bai_id: baiId, ten_dang_nhap: user });
  if (!rowCaNhan) {
    const rid = await nextId(db, 'task_trang_thai_ca_nhan');
    const ttGoc = bai.trang_thai_task || 'chua_nhan';
    rowCaNhan = { id: rid, bai_id: baiId, ten_dang_nhap: user, trang_thai: ttGoc, ngay_cap_nhat: now };
    await db.collection('task_trang_thai_ca_nhan').insertOne(rowCaNhan);
  }

  const hienTaiCaNhan = rowCaNhan.trang_thai;
  const chuyenHopLe = {
    chua_nhan: ['dang_lam'],
    dang_lam: ['da_nop', 'su_co'],
    su_co: ['dang_lam'],
    da_nop: ['da_nop'],
    can_lam_lai: ['da_nop', 'dang_lam'],
    yeu_cau_nop_lai: ['da_nop', 'dang_lam'],
    tre_han: ['dang_lam', 'da_nop'],
  };
  if (!(chuyenHopLe[hienTaiCaNhan] || []).includes(trangThai)) {
    return thatBai(400, `Không thể chuyển từ "${hienTaiCaNhan}" sang "${trangThai}"`);
  }

  const updateCaNhan = { trang_thai: trangThai, ngay_cap_nhat: now };
  const unsetCaNhan = {};
  if (trangThai === 'da_nop') {
    updateCaNhan.ngay_nop = now;
    unsetCaNhan.nguoi_duyet = '';
    unsetCaNhan.ngay_duyet = '';
    unsetCaNhan.nguoi_yeu_cau_gui_lai = '';
    unsetCaNhan.ngay_yeu_cau_gui_lai = '';
    unsetCaNhan.ly_do_gui_lai = '';
    unsetCaNhan.nguoi_huy_duyet = '';
    unsetCaNhan.ngay_huy_duyet = '';
  }
  const update = { $set: updateCaNhan };
  if (Object.keys(unsetCaNhan).length) update.$unset = unsetCaNhan;
  await db.collection('task_trang_thai_ca_nhan').updateOne({ bai_id: baiId, ten_dang_nhap: user }, update);
  await capNhatTrangThaiTongHop(db, { bai, baiId, trangThaiYeuCau: trangThai, now });

  const tenNguoi = await layHoTen(db, user);
  const tieude = bai.tieu_de || `Task #${baiId}`;
  const nhanTrangThai = {
    dang_lam: hienTaiCaNhan === 'su_co' ? 'tiếp tục làm task' : 'đã nhận task',
    da_nop: 'đã nộp task',
    su_co: 'đã báo sự cố task',
  }[trangThai] || 'đã cập nhật task';
  const ndBL = `${tenNguoi} ${nhanTrangThai}${ghiChu ? ': ' + ghiChu : ''}`;
  const blId = await taoBinhLuanHeThong(db, { nhomId, baiId, tacGia: user, noiDung: ndBL, trangThaiTask: trangThai, now });
  await themTepDinhKem(db, { loaiChu: 'binh_luan', chuId: blId, tep, now });

  const msgMap = {
    dang_lam: `${tenNguoi} đã nhận task "${tieude}"`,
    da_nop: `${tenNguoi} đã nộp task "${tieude}" — chờ duyệt`,
    su_co: `${tenNguoi} báo sự cố task "${tieude}"${ghiChu ? ': ' + ghiChu : ''}`,
  };
  if (bai.tac_gia !== user) {
    await taoThongBaoAnToan(db, { nhomId, nguoiNhan: bai.tac_gia, noiDung: msgMap[trangThai] || `Task "${tieude}" cập nhật trạng thái`, loai: 'task', baiId, now });
  }

  return thanhCong(await layBaiViet(db, baiId, user), 200, realtimeTask(nhomId, 'task_updated', baiId));
}

async function capNhatTrangThaiTask({ nhomId, baiId, user, vaiTroThanhVien, body }) {
  const db = await getDb();
  const { trang_thai, ghi_chu, tep = [], nguoi_duyet_task, yeu_cau_nop_lai_tat_ca } = body;

  const bai = await db.collection('bai_viet').findOne({ id: baiId, nhom_id: nhomId });
  if (!bai || bai.loai_bai !== 'task') return thatBai(404, 'Không tìm thấy task');

  const nguoiQuanLyTask = laNguoiQuanLyTask({ vaiTroThanhVien, tenDangNhap: user }, bai);
  const nguoiNhanTask = await laNguoiNhanTask(db, bai, user);
  if (!nguoiQuanLyTask && !nguoiNhanTask) return thatBai(403, 'Bạn không có quyền cập nhật task này');

  const now = new Date().toISOString();
  const duLieuChung = { db, bai, nhomId, baiId, user, now, trangThai: trang_thai, ghiChu: ghi_chu };

  if (nguoiQuanLyTask && nguoi_duyet_task) {
    return xuLyDuyetCaNhan({ ...duLieuChung, nguoiDuyetTask: nguoi_duyet_task });
  }

  if (nguoiQuanLyTask && !nguoi_duyet_task && (trang_thai === 'hoan_thanh' || (trang_thai === 'dang_lam' && yeu_cau_nop_lai_tat_ca))) {
    return xuLyDuyetTatCa(duLieuChung);
  }

  if (!nguoiNhanTask) return thatBai(403, 'Bạn không phải người nhận task này');
  return xuLyThanhVienCapNhat({ ...duLieuChung, tep });
}

async function giaoLaiTask({ nhomId, baiId, user, vaiTroThanhVien, body }) {
  const db = await getDb();
  const bai = await db.collection('bai_viet').findOne({ id: baiId, nhom_id: nhomId });
  if (!bai || bai.loai_bai !== 'task') return thatBai(404, 'Không tìm thấy task');
  if (!laNguoiQuanLyTask({ vaiTroThanhVien, tenDangNhap: user }, bai)) return thatBai(403, 'Chỉ người tạo/giao task mới được giao lại hoặc gia hạn task');

  const {
    nguoi_nhan_moi,
    nguoi_ap_dung,
    deadline_moi,
    ly_do,
    kieu_giao_lai,
    pham_vi,
  } = body;

  const now = new Date().toISOString();
  const kieu = kieu_giao_lai === 'gia_han' ? 'gia_han' : 'giao_lai';
  const phamVi = pham_vi === 'toan_task' ? 'toan_task' : 'ca_nhan';
  const nguoiHienTai = await layNguoiNhanTaskHienTai(db, bai);
  const nguoiApDung = phamVi === 'toan_task'
    ? [...nguoiHienTai]
    : danhSachTenHopLe(nguoi_ap_dung || nguoi_nhan_moi).filter(t => t !== 'toan_nhom');

  if (kieu === 'gia_han' && !deadline_moi) return thatBai(400, 'Cần chọn deadline mới để gia hạn');
  if (phamVi === 'ca_nhan' && nguoiApDung.length === 0) return thatBai(400, 'Cần chọn người cần xử lý');

  const setFields = { ngay_cap_nhat: now };
  const pushFields = {
    lich_su_giao: {
      nguoi_giao: user,
      nguoi_nhan_task: phamVi === 'toan_task' ? ['toan_task'] : nguoiApDung,
      nguoi_nhan_moi: danhSachTenHopLe(nguoi_nhan_moi || []).filter(t => t !== 'toan_nhom'),
      thoi_gian: now,
      ly_do: ly_do || (kieu === 'gia_han' ? 'Gia hạn deadline' : 'Giao lại'),
      kieu,
      pham_vi: phamVi,
    },
  };


  let nguoiCanBao = [];
  let moTaNguoiNhan = '';

  if (kieu === 'gia_han') {
    if (phamVi === 'toan_task') {
      setFields.deadline = deadline_moi;
      await giaHanDeadlineToanTask(db, { baiId, danhSachNguoiNhan: nguoiHienTai, now, user, lyDo: ly_do });
      moTaNguoiNhan = 'toàn task';
      nguoiCanBao = nguoiHienTai;
    } else {
      for (const tdl of nguoiApDung) {
        await giaHanDeadlineCaNhan(db, { baiId, tenDangNhap: tdl, now, deadlineMoi: deadline_moi, user, lyDo: ly_do });
      }
      moTaNguoiNhan = nguoiApDung.join(', ');
      nguoiCanBao = nguoiApDung;
    }
  } else {
    const rowsCaNhanHienTai = await db.collection('task_trang_thai_ca_nhan').find({ bai_id: baiId }).toArray();
    const trangThaiCaNhanMap = new Map(rowsCaNhanHienTai.map(row => [row.ten_dang_nhap, row.trang_thai]));
    const nguoiApDungGiaoLai = nguoiApDung.filter(tdl => trangThaiCaNhanMap.get(tdl) !== 'hoan_thanh');
    if (phamVi === 'ca_nhan' && nguoiApDung.length && !nguoiApDungGiaoLai.length) {
      return thatBai(400, 'Người đã duyệt không được giao lại');
    }
    const guiToanNhomMoi = Array.isArray(nguoi_nhan_moi) && nguoi_nhan_moi.includes('toan_nhom');
    let danhSachMoi;
    if (guiToanNhomMoi) {
      danhSachMoi = await layNguoiNhanTaskHienTai(db, { ...bai, gui_toan_nhom: true });
    } else {
      const dsMoi = danhSachTenHopLe(nguoi_nhan_moi).filter(t => t !== 'toan_nhom');
      if (dsMoi.length === 0) return thatBai(400, 'Cần chọn người nhận mới');
      danhSachMoi = phamVi === 'toan_task'
        ? dsMoi
        : [...new Set([...nguoiHienTai.filter(t => !nguoiApDungGiaoLai.includes(t)), ...dsMoi])];
    }

    await ghiDanhSachNguoiNhanTask(db, baiId, danhSachMoi);
    setFields.gui_toan_nhom = false;
    if (phamVi === 'toan_task' && guiToanNhomMoi) setFields.gui_toan_nhom = true;
    if (deadline_moi && phamVi === 'toan_task') setFields.deadline = deadline_moi;
    setFields.lan_giao = (bai.lan_giao || 1) + 1;

    const dsMoiThucTe = guiToanNhomMoi ? danhSachMoi : danhSachTenHopLe(nguoi_nhan_moi).filter(t => t !== 'toan_nhom');
    const nguoiReset = phamVi === 'toan_task'
      ? danhSachMoi
      : [...new Set([...nguoiApDungGiaoLai.filter(t => dsMoiThucTe.includes(t)), ...dsMoiThucTe])];

    for (const tdl of nguoiApDungGiaoLai) {
      if (!danhSachMoi.includes(tdl)) {
        const row = await db.collection('task_trang_thai_ca_nhan').findOne({ bai_id: baiId, ten_dang_nhap: tdl });
        if (row?.trang_thai !== 'hoan_thanh') {
          await db.collection('task_trang_thai_ca_nhan').deleteOne({ bai_id: baiId, ten_dang_nhap: tdl });
        }
      }
    }

    for (const tdl of nguoiReset) {
      const row = await db.collection('task_trang_thai_ca_nhan').findOne({ bai_id: baiId, ten_dang_nhap: tdl });
      if (row?.trang_thai === 'hoan_thanh') continue;
      await resetTrangThaiNguoiBiGiaoLai(db, { baiId, tenDangNhap: tdl, now, deadlineCaNhan: deadline_moi || '', nguoiGiaoLai: user, lyDo: ly_do });
    }

    moTaNguoiNhan = phamVi === 'toan_task'
      ? (guiToanNhomMoi ? 'mọi người' : danhSachMoi.join(', '))
      : `${nguoiApDungGiaoLai.join(', ')} → ${dsMoiThucTe.join(', ')}`;
    nguoiCanBao = phamVi === 'toan_task' ? danhSachMoi : [...new Set([...nguoiApDungGiaoLai, ...dsMoiThucTe])];
  }

  await db.collection('bai_viet').updateOne({ id: baiId }, { $set: setFields, $push: pushFields });

  const baiSauCapNhat = await db.collection('bai_viet').findOne({ id: baiId });
  await capNhatTrangThaiTongHop(db, { bai: baiSauCapNhat, baiId, trangThaiYeuCau: 'giao_lai', now });

  const tenTruong = await layHoTen(db, user);
  const tieude = bai.tieu_de || `Task #${baiId}`;
  const ndBL = kieu === 'gia_han'
    ? `${tenTruong} đã gia hạn deadline ${phamVi === 'toan_task' ? 'toàn task' : 'cho ' + moTaNguoiNhan}${deadline_moi ? ' đến ' + deadline_moi : ''}${ly_do ? ': ' + ly_do : ''}`
    : `${tenTruong} đã giao lại task ${phamVi === 'toan_task' ? 'cho ' : 'phần của '}${moTaNguoiNhan}${ly_do ? ': ' + ly_do : ''}`;
  await taoBinhLuanHeThong(db, { nhomId, baiId, tacGia: user, noiDung: ndBL, trangThaiTask: kieu === 'gia_han' ? 'gia_han' : 'giao_lai', now });

  for (const tdl of [...new Set(nguoiCanBao)].filter(t => t !== user)) {
    await taoThongBaoAnToan(db, {
      nhomId,
      nguoiNhan: tdl,
      noiDung: kieu === 'gia_han'
        ? `${tenTruong} đã gia hạn deadline task "${tieude}"${deadline_moi ? ' đến ' + deadline_moi : ''}`
        : `${tenTruong} đã giao lại task "${tieude}"${deadline_moi ? ' — deadline: ' + deadline_moi : ''}`,
      loai: 'task',
      baiId,
      now,
    });
  }

  return thanhCong(await layBaiViet(db, baiId, user), 200, realtimeTask(nhomId, kieu === 'gia_han' ? 'task_deadline_extended' : 'task_reassigned', baiId));
}

async function layLichSuGiaoTask({ nhomId, baiId }) {
  const db = await getDb();
  const bai = await db.collection('bai_viet').findOne({ id: baiId, nhom_id: nhomId });
  if (!bai || bai.loai_bai !== 'task') return thatBai(404, 'Không tìm thấy task');
  return thanhCong({ lich_su: bai.lich_su_giao || [], lan_giao: bai.lan_giao || 1 });
}

module.exports = {
  capNhatTrangThaiTask,
  giaoLaiTask,
  layLichSuGiaoTask,
  kiemTraTaskTreDeadline,
};
