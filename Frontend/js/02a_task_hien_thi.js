// Task - hien thi va phan quyen
// ── TASK STATUS HELPERS ──────────────────────
const TASK_TRANG_THAI = {
  chua_nhan:  { nhan: 'Chưa nhận',   mau: '#4F6F9F', bg: '#EEF4FF' },
  dang_lam:   { nhan: 'Đang làm',    mau: '#3F68A8', bg: '#EEF4FF' },
  lam_lai:    { nhan: 'Làm lại',     mau: '#9A5B00', bg: '#FFF7E6' },
  da_nop:     { nhan: 'Đã nộp',      mau: '#53627D', bg: '#F4F7FC' },
  hoan_thanh: { nhan: 'Hoàn thành',  mau: '#3F68A8', bg: '#EEF4FF' },
  tre_han:    { nhan: 'Trễ hạn',     mau: '#dc3f3f', bg: '#fff1f1' },
  su_co:      { nhan: 'Sự cố',       mau: '#6B7280', bg: '#F3F6FB' },
  giao_lai:   { nhan: 'Giao lại',    mau: '#51627a', bg: '#f3f6fb' },
};

function render_task_badge(trang_thai) {
  const tt = TASK_TRANG_THAI[trang_thai] || { nhan: trang_thai, mau: '#888', bg: '#f3f4f6' };
  return `<span class="task-badge" style="background:${tt.bg};color:${tt.mau};border:1px solid ${tt.mau}33">${tt.nhan}</span>`;
}

function deadline_con_lai(deadline) {
  if (!deadline) return '';
  const end = new Date(deadline);
  const now = new Date();
  const diff = end - now; // ms
  const coGio = deadline.includes('T') || deadline.includes(' ');
  if (diff < 0) {
    const treu = Math.abs(diff);
    if (coGio && treu < 3600000) return `<span style="color:var(--task-danger)">Trễ ${Math.round(treu/60000)} phút</span>`;
    if (coGio && treu < 86400000) return `<span style="color:var(--task-danger)">Trễ ${Math.round(treu/3600000)} giờ</span>`;
    return `<span style="color:var(--task-danger)">Trễ ${Math.ceil(treu/86400000)} ngày</span>`;
  }
  if (coGio) {
    if (diff < 3600000)  return `<span style="color:var(--task-danger)">Còn ${Math.round(diff/60000)} phút</span>`;
    if (diff < 86400000) return `<span style="color:var(--task-warn)">Còn ${Math.round(diff/3600000)} giờ</span>`;
  }
  const ngay = Math.ceil(diff / 86400000);
  if (ngay === 0) return `<span style="color:var(--task-warn)">Hôm nay!</span>`;
  if (ngay === 1) return `<span style="color:var(--task-warn)">Còn 1 ngày</span>`;
  if (ngay <= 3) return `<span style="color:var(--task-warn)">Còn ${ngay} ngày</span>`;
  return `<span style="color:var(--text-2)">Còn ${ngay} ngày</span>`;
}

function render_deadline_hien_thi(dl) {
  if (!dl) return '<div class="deadline-lines"><div class="deadline-line deadline-empty">—</div></div>';
  const coGio = dl.includes('T') || dl.includes(' ');
  const d = new Date(dl);
  const hopLe = !Number.isNaN(d.getTime());
  const ngay = hopLe
    ? d.toLocaleDateString('vi-VN', { day:'2-digit', month:'2-digit', year:'numeric' })
    : dl;
  const gio = coGio && hopLe
    ? d.toLocaleTimeString('vi-VN', { hour:'2-digit', minute:'2-digit' })
    : 'Cả ngày';
  return '<div class="deadline-lines">'
    + '<div class="deadline-line deadline-date">' + escape_html(ngay) + '</div>'
    + '<div class="deadline-line deadline-time">' + escape_html(gio) + '</div>'
    + '</div>';
}


function dinh_dang_deadline_ngan(dl) {
  if (!dl) return '';
  const raw = String(dl);
  const coGio = raw.includes('T') || raw.includes(' ');
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return raw;
  const ngay = d.toLocaleDateString('vi-VN', { day:'2-digit', month:'2-digit', year:'numeric' });
  if (!coGio) return ngay;
  const gio = d.toLocaleTimeString('vi-VN', { hour:'2-digit', minute:'2-digit' });
  return `${ngay} ${gio}`;
}


function deadline_chung_task(b) {
  return b?.deadline || b?.deadline_goc || '';
}

function lay_ten_dang_nhap_row_task_hieu_luc(row) {
  if (!row) return '';
  if (typeof row === 'string') return row;
  const raw = row.ten_dang_nhap ?? row.nguoi_nhan ?? row.username ?? row.user ?? row.id ?? '';
  if (typeof raw === 'string') return raw;
  if (raw && typeof raw === 'object') return raw.ten_dang_nhap || raw.username || raw.user || raw.id || '';
  return String(raw || '');
}

function danh_sach_trang_thai_ca_nhan_hieu_luc(b) {
  if (!b) return [];
  const rowsCaNhanRaw = Array.isArray(b.trang_thai_ca_nhan) ? b.trang_thai_ca_nhan : [];
  const rowsCaNhan = rowsCaNhanRaw
    .map(r => (typeof r === 'string' ? { ten_dang_nhap: r, trang_thai: 'chua_nhan' } : (r || {})))
    .map(r => ({ ...r, ten_dang_nhap: lay_ten_dang_nhap_row_task_hieu_luc(r) }))
    .filter(r => r.ten_dang_nhap && r.ten_dang_nhap !== 'toan_nhom');
  const dsNguoiNhan = (typeof lay_ds_nguoi_nhan === 'function' ? lay_ds_nguoi_nhan(b) : (Array.isArray(b.nguoi_nhan) ? b.nguoi_nhan : []))
    .map(x => lay_ten_dang_nhap_row_task_hieu_luc(x))
    .filter(x => x && x !== 'toan_nhom');
  const mapRows = new Map(rowsCaNhan.map(r => [r.ten_dang_nhap, r]));
  const dsTen = dsNguoiNhan.length ? dsNguoiNhan : rowsCaNhan.map(r => r.ten_dang_nhap).filter(Boolean);
  const ds = [...new Set(dsTen)].map(tdl => {
    const row = mapRows.get(tdl) || {};
    return {
      ...row,
      ten_dang_nhap: tdl,
      trang_thai: row.trang_thai || 'chua_nhan',
    };
  });
  return ds.length ? ds : rowsCaNhan;
}

function la_task_mot_nguoi_nhan(b) {
  return danh_sach_trang_thai_ca_nhan_hieu_luc(b).length === 1;
}

function deadline_hieu_luc_chinh_task(b, tenDangNhap) {
  if (!b) return '';
  const rows = danh_sach_trang_thai_ca_nhan_hieu_luc(b);
  const deadlineChung = deadline_chung_task(b);
  if (rows.length === 1) return rows[0].deadline_ca_nhan || deadlineChung || '';

  // Task nhiều người: cột DEADLINE chính ưu tiên deadline chung để tránh hiểu nhầm.
  if (rows.length > 1 && deadlineChung) return deadlineChung;

  const user = typeof tenDangNhap === 'string' ? tenDangNhap : (tenDangNhap?.ten_dang_nhap || tenDangNhap?.username || '');
  if (!deadlineChung && user) return deadline_hieu_luc_cho_nguoi(b, user);

  const cacDeadline = rows
    .filter(row => !['hoan_thanh','da_nop'].includes(row?.trang_thai || 'chua_nhan'))
    .map(row => row?.deadline_ca_nhan || deadlineChung || '')
    .filter(Boolean)
    .map(dl => ({ dl, time: new Date(dl).getTime() }))
    .filter(x => !Number.isNaN(x.time))
    .sort((a, c) => a.time - c.time);
  return cacDeadline[0]?.dl || deadlineChung || '';
}

function deadline_hieu_luc_cho_row_task(row, b) {
  return row?.deadline_ca_nhan || deadline_chung_task(b) || '';
}

function deadline_hieu_luc_cho_nguoi(b, tenDangNhap) {
  if (!b) return '';
  const user = typeof tenDangNhap === 'string' ? tenDangNhap : (tenDangNhap?.ten_dang_nhap || tenDangNhap?.username || '');
  if (user) {
    const row = danh_sach_trang_thai_ca_nhan_hieu_luc(b).find(r => r.ten_dang_nhap === user);
    if (row) return deadline_hieu_luc_cho_row_task(row, b);
  }
  if (user && b.deadline_cua_toi) return b.deadline_cua_toi;
  return deadline_chung_task(b) || '';
}

function trang_thai_ca_nhan_hien_thi(row, b) {
  const tt = row?.trang_thai || 'chua_nhan';
  const dl = deadline_hieu_luc_cho_row_task(row, b);
  if (dl && new Date(dl) < new Date() && !['hoan_thanh','da_nop'].includes(tt)) return 'tre_han';
  if (tt === 'dang_lam' && row?.ngay_yeu_cau_gui_lai) return 'lam_lai';
  return tt;
}

function deadline_tong_hop_theo_trang_thai_task(b, ttHienThi, u = nguoi_hien_tai()) {
  const rows = danh_sach_trang_thai_ca_nhan_hieu_luc(b);
  if (rows.length && ttHienThi === 'tre_han') {
    const quaHan = rows
      .filter(row => !['hoan_thanh', 'da_nop'].includes(row?.trang_thai || 'chua_nhan'))
      .map(row => deadline_hieu_luc_cho_row_task(row, b))
      .filter(Boolean)
      .map(dl => ({ dl, time: new Date(dl).getTime() }))
      .filter(x => !Number.isNaN(x.time) && x.time < Date.now())
      .sort((a, c) => a.time - c.time);
    if (quaHan.length) return quaHan[0].dl;
  }
  return typeof deadline_hieu_luc_chinh_task === 'function' ? deadline_hieu_luc_chinh_task(b, u) : deadline_hieu_luc_cho_nguoi(b, u);
}

function render_task_time_status(b, ttHienThi, u = nguoi_hien_tai()) {
  const dl = deadline_tong_hop_theo_trang_thai_task(b, ttHienThi, u);
  if (!dl) return '';
  if (ttHienThi === 'hoan_thanh') return '';
  return '<div class="task-status-time">' + deadline_con_lai(dl) + '</div>';
}

function render_task_reassign_icon(b, u) {
  // Không dùng nút thao tác tổng ở góc card nữa; thao tác Gia hạn/Giao lại nằm ở từng dòng người nhận.
  return '';
}

// Render phần task action buttons trong bài viết
function la_nguoi_quan_ly_task(b, u) {
  const user = typeof u === 'string' ? u : (u?.ten_dang_nhap || u?.username || u?.user || '');
  // Quyền quản lý task thuộc về người tạo/giao task đó.
  // Trưởng nhóm không tự động duyệt/gia hạn/yêu cầu nộp lại task do người khác tạo.
  return !!user && b?.tac_gia === user;
}

function la_nguoi_nhan_task(b, u) {
  const user = typeof u === 'string' ? u : (u?.ten_dang_nhap || u?.username || u?.user || '');
  const nguoiNhan = Array.isArray(b?.nguoi_nhan) ? b.nguoi_nhan : [];
  return !!(b?.gui_toan_nhom || nguoiNhan.includes(user));
}

// Lấy trạng thái cá nhân của user hiện tại với task này
function lay_row_trang_thai_ca_nhan_cua_toi(b, u) {
  const user = typeof u === 'string' ? u : (u?.ten_dang_nhap || u?.username || u?.user || '');
  if (!user || !Array.isArray(b?.trang_thai_ca_nhan)) return null;
  return b.trang_thai_ca_nhan.find(r => r.ten_dang_nhap === user) || null;
}

function trang_thai_ca_nhan_cua_toi(b, u) {
  // API trả về trang_thai_cua_toi (trạng thái cá nhân của user đang đăng nhập)
  if (b.trang_thai_cua_toi !== undefined && b.trang_thai_cua_toi !== null) return b.trang_thai_cua_toi;
  // Fallback: tìm trong mảng trang_thai_ca_nhan nếu có
  const row = lay_row_trang_thai_ca_nhan_cua_toi(b, u);
  if (row) return row.trang_thai;
  // Fallback cuối: dùng trang_thai_task chung (task cũ chưa có cá nhân)
  return b.trang_thai_task || 'chua_nhan';
}

function render_task_accept_action(b, u) {
  // Giữ lại tên hàm cũ để tránh ảnh hưởng nơi khác; nút người nhận được render dưới cột Trạng thái.
  return render_task_recipient_actions(b, u);
}

function render_task_recipient_actions(b, u) {
  if (!la_task(b)) return '';
  const baiNhomId = Number(b.nhom_id) || nhom_id_hien_tai();
  const canWork = la_nguoi_nhan_task(b, u);
  const btns = [];

  // Nút của NGƯỜI NHẬN nằm trong ô Trạng thái:
  // Chưa nhận -> Nhận task, đã nhận -> Nộp task, đã nộp -> Nộp lại.
  if (canWork) {
    const ttCaNhan = trang_thai_ca_nhan_cua_toi(b, u);
    const dangNhan = dang_xu_ly_key(`task_${b.id}_dang_lam_all`);
    const dangNop = dang_xu_ly_key(`task_${b.id}_da_nop_all`);
    if (ttCaNhan === 'chua_nhan') {
      btns.push(`<button class="nut-chinh task-btn task-accept-btn" ${dangNhan?'disabled':''} onclick="cap_nhat_task(${b.id},'dang_lam','Đã nhận task',[],${baiNhomId})">${dangNhan?'Đang nhận...':'Nhận task'}</button>`);
    }
    if (ttCaNhan === 'dang_lam') {
      const rowCaNhan = lay_row_trang_thai_ca_nhan_cua_toi(b, u);
      const biYeuCauNopLai = !!rowCaNhan?.ngay_yeu_cau_gui_lai;
      btns.push(`<button class="nut-chinh task-btn" onclick="mo_nop_task(${b.id},${baiNhomId},${biYeuCauNopLai?'true':'false'})">${biYeuCauNopLai?'Nộp lại':'Nộp task'}</button>`);
    }
    if (ttCaNhan === 'da_nop') {
      btns.push(`<button class="nut-phu task-btn" onclick="mo_nop_task(${b.id},${baiNhomId},true)">Nộp lại</button>`);
    }
    if (ttCaNhan === 'su_co') {
      btns.push(`<button class="nut-chinh task-btn" ${dangNhan?'disabled':''} onclick="cap_nhat_task(${b.id},'dang_lam','',[],${baiNhomId})">${dangNhan?'Đang xử lý...':'Tiếp tục'}</button>`);
    }
  }

  if (!btns.length) return '';
  return `<div class="task-recipient-actions">${btns.join('')}</div>`;
}

function render_task_actions(b, u) {
  if (!la_task(b)) return '';
  const baiNhomId = Number(b.nhom_id) || nhom_id_hien_tai();
  const canManage = la_nguoi_quan_ly_task(b, u);
  const ttTongHop = b.trang_thai_task || 'chua_nhan';

  let btns = [];

  // Nút duyệt/trả lại tất cả đã chuyển thành icon nhỏ nằm cạnh dòng người nhận.
  // Không render nút lớn ở cột riêng để tránh lệch bố cục.
  return '';
}
