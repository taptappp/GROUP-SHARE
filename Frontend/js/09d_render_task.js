// Render - task box
function trang_thai_task_hien_thi(b, u = nguoi_hien_tai()) {
  const rows = danh_sach_trang_thai_ca_nhan_hieu_luc(b);
  if (rows.length) {
    const dsHienThi = rows.map(row => trang_thai_ca_nhan_hien_thi(row, b));
    if (dsHienThi.every(t => t === 'hoan_thanh')) return 'hoan_thanh';
    if (dsHienThi.some(t => t === 'da_nop')) return 'da_nop';
    if (dsHienThi.some(t => t === 'tre_han')) return 'tre_han';
    if (dsHienThi.some(t => t === 'su_co')) return 'su_co';
    if (dsHienThi.some(t => ['dang_lam','lam_lai','hoan_thanh'].includes(t))) return 'dang_lam';
    return 'chua_nhan';
  }
  const tt = b.trang_thai_task || 'chua_nhan';
  if (tt === 'hoan_thanh') return 'hoan_thanh';
  const dl = deadline_hieu_luc_chinh_task(b, u);
  if (dl && new Date(dl) < new Date()) return 'tre_han';
  return tt === 'tre_han' ? 'dang_lam' : tt;
}

function toggle_task_ca_nhan(baiId) {
  const hienTai = giao_dien.mo_task_ca_nhan[baiId];
  giao_dien.mo_task_ca_nhan[baiId] = hienTai === undefined ? false : !hienTai;
  render();
}

function render_task_action_button({ cls, onclick, label, title, disabled }) {
  return `<button type="button" class="${cls}" onclick='${onclick}' title="${escape_html(title || label)}" aria-label="${escape_html(title || label)}" ${disabled ? 'disabled' : ''}>${label}</button>`;
}

function lay_ten_dang_nhap_tu_row_task(row) {
  if (!row) return '';
  if (typeof row === 'string') return row;
  const raw = row.ten_dang_nhap ?? row.nguoi_nhan ?? row.username ?? row.user ?? row.id ?? '';
  if (typeof raw === 'string') return raw;
  if (raw && typeof raw === 'object') return raw.ten_dang_nhap || raw.username || raw.user || raw.id || '';
  return String(raw || '');
}

function lay_ten_hien_thi_nguoi_nhan_task(row) {
  const tenDangNhap = lay_ten_dang_nhap_tu_row_task(row);
  const tuRow = (row && typeof row === 'object') ? (row.ho_ten || row.ten_hien_thi || row.ten) : '';
  const tuThanhVien = (giao_dien.thanh_vien_hien_tai || []).find(tv => tv.ten_dang_nhap === tenDangNhap);
  return tuRow || tuThanhVien?.ho_ten || tuThanhVien?.ten_hien_thi || tuThanhVien?.ten || lay_ten(tenDangNhap) || tenDangNhap || 'Chưa rõ người nhận';
}

function render_trang_thai_ca_nhan_list(b, u) {
  const nguoiNhan = lay_ds_nguoi_nhan(b).filter(x => x !== 'toan_nhom');
  const ds = danh_sach_trang_thai_ca_nhan_hieu_luc(b);

  if (!ds.length) return '';

  const dangMo = ds.length === 1 ? true : giao_dien.mo_task_ca_nhan[b.id] !== false;
  const tongNguoi = ds.length;
  const baiNhomId = Number(b.nhom_id) || nhom_id_hien_tai();
  const coQuyenDuyet = la_nguoi_quan_ly_task(b, u);
  const coChoDuyet = ds.some(row => (row.trang_thai || 'chua_nhan') === 'da_nop');
  const coTheYeuCauNopLai = ds.some(row => ['da_nop', 'hoan_thanh'].includes(row.trang_thai || 'chua_nhan'));
  const dangXuLyTask = dang_xu_ly_key(`task_${b.id}_hoan_thanh_all`) || dang_xu_ly_key(`task_${b.id}_dang_lam_all`);
  const nutDuyetTatCa = dangMo && coQuyenDuyet && (coChoDuyet || coTheYeuCauNopLai)
    ? `<span class="task-ca-nhan-bulk-actions" title="Thao tác nhanh với các bài đã nộp/đã duyệt">`
      + (coChoDuyet ? render_task_action_button({ cls:'task-bulk-icon task-bulk-approve', onclick:`cap_nhat_task(${b.id},"hoan_thanh","",[],${baiNhomId})`, label:'✓✓', title:'Duyệt tất cả', disabled:dangXuLyTask }) : '')
      + (coTheYeuCauNopLai ? render_task_action_button({ cls:'task-bulk-icon task-bulk-reject', onclick:`mo_yeu_cau_lam_lai_task(${b.id},${baiNhomId},null,true)`, label:'↶', title:'Yêu cầu nộp lại', disabled:dangXuLyTask }) : '')
      + `</span>`
    : '';
  const taskMotNguoi = ds.length === 1;
  return '<div class="task-ca-nhan-collapse">'
    + `<div class="task-ca-nhan-head">`
    + (ds.length > 1
      ? `<button type="button" class="task-ca-nhan-toggle ${dangMo ? 'open' : ''}" onclick="toggle_task_ca_nhan(${b.id})" aria-expanded="${dangMo ? 'true' : 'false'}"><span class="icon-inline task-ca-nhan-chevron">${ICON_MUI_TEN}</span><span>${tongNguoi} người nhận</span></button>`
      : `<div class="task-ca-nhan-toggle open"><span>1 người nhận</span></div>`)
    + `</div>`
    + (dangMo ? '<div class="task-ca-nhan-list task-ca-nhan-list-actions">'
      + `<div class="task-ca-nhan-list-head"><span>Người nhận</span><span class="task-ca-nhan-head-status"><span>Trạng thái</span>${nutDuyetTatCa}</span><span>Deadline</span></div>`
      + ds.map(row => {
          const tt = row.trang_thai || 'chua_nhan';
          const ttHienThi = trang_thai_ca_nhan_hien_thi(row, b);
          const cfg = TASK_TRANG_THAI[ttHienThi] || TASK_TRANG_THAI['chua_nhan'];
          const tenDangNhap = lay_ten_dang_nhap_tu_row_task(row);
          const ten = lay_ten_hien_thi_nguoi_nhan_task(row);
          const tenDangNhapJs = JSON.stringify(tenDangNhap);
          const daDuocDuyet = tt === 'hoan_thanh';
          const dlHieuLuc = deadline_hieu_luc_cho_row_task(row, b);
          const deadlineChung = typeof deadline_chung_task === 'function' ? deadline_chung_task(b) : (b.deadline || '');
          const coDeadlineRieng = !!row.deadline_ca_nhan && String(row.deadline_ca_nhan) !== String(deadlineChung || '') && !taskMotNguoi;
          const hienThiDeadlineDong = !!dlHieuLuc;
          const deadlineLabel = hienThiDeadlineDong ? dinh_dang_deadline_ngan(dlHieuLuc) : '';
          const deadlineConLai = hienThiDeadlineDong && dlHieuLuc && !daDuocDuyet ? deadline_con_lai(dlHieuLuc) : '';
          const deadlineHtml = `<span class="task-ca-nhan-deadline ${coDeadlineRieng ? 'deadline-rieng' : ''} ${!hienThiDeadlineDong ? 'deadline-empty-inline' : ''}" title="Deadline hiệu lực của ${escape_html(ten)}">${deadlineLabel ? `<span>${escape_html(deadlineLabel)}</span>` : `<span aria-hidden="true">—</span>`}${deadlineConLai ? `<span class="task-ca-nhan-deadline-time">${deadlineConLai}</span>` : ''}</span>`;
          const hienThiTrangThaiCaNhan = daDuocDuyet
            ? `<span class="task-ca-nhan-approved-label" title="Đã được duyệt" aria-label="Đã được duyệt">Đã duyệt</span>`
            : `<span class="task-badge task-badge-sm" style="color:${cfg.mau};background:${cfg.bg}">${cfg.nhan}</span>`;
          const dangXuLyNguoi = dang_xu_ly_key(`task_${b.id}_hoan_thanh_${tenDangNhap}`) || dang_xu_ly_key(`task_${b.id}_dang_lam_${tenDangNhap}`) || dang_xu_ly_key(`task_${b.id}_da_nop_${tenDangNhap}`) || dang_xu_ly_key(`giao_lai_${b.id}`);
          const canQuanLyBaiNop = coQuyenDuyet && (tt === 'da_nop' || tt === 'hoan_thanh');
          const canMoGiaHanGiaoLai = coQuyenDuyet && !!tenDangNhap;
          const nutGiaHanGiaoLai = canMoGiaHanGiaoLai
            ? render_task_action_button({
                cls:'task-row-action-icon task-row-manage-icon',
                onclick:`mo_giao_lai_task(${b.id},${baiNhomId},${tenDangNhapJs},"gia_han")`,
                label:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17 1l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="M7 23l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>',
                title:`Gia hạn / Giao lại phần việc của ${ten}`,
                disabled:dangXuLyNguoi
              })
            : '';
          const nutDuyet = (canQuanLyBaiNop || nutGiaHanGiaoLai)
            ? `<div class="task-ca-nhan-actions" title="Quản lý phần việc của ${escape_html(ten)}">`
              + (tt === 'da_nop' ? render_task_action_button({ cls:'task-icon-approve', onclick:`cap_nhat_task(${b.id},"hoan_thanh","",[],${baiNhomId},${tenDangNhapJs})`, label:'✓', title:`Duyệt bài nộp của ${ten}`, disabled:dangXuLyNguoi }) : '')
              + (canQuanLyBaiNop ? render_task_action_button({ cls:'task-icon-reject', onclick:`mo_yeu_cau_lam_lai_task(${b.id},${baiNhomId},${tenDangNhapJs})`, label:'↶', title:`Không chấp nhận / yêu cầu ${ten} nộp lại`, disabled:dangXuLyNguoi }) : '')
              + nutGiaHanGiaoLai
              + `</div>`
            : '';
          return `<div class="task-ca-nhan-row task-ca-nhan-row-actionable" data-nguoi-nhan="${escape_html(tenDangNhap)}">`
            + `<span class="task-ca-nhan-info"><span class="task-ca-nhan-ten" title="${escape_html(ten)}">${escape_html(ten)}</span></span>`
            + `<span class="task-ca-nhan-status-wrap">${hienThiTrangThaiCaNhan}${nutDuyet || ''}</span>`
            + deadlineHtml
            + `</div>`;
        }).join('')
      + '</div>' : '')
    + '</div>';
}

function render_task_box(b, u) {
  if (!la_task(b)) return '';

  // Với task, bảng người nhận bên dưới là nguồn hiển thị chính.
  // Không render lại cụm tổng quan Người nhận / Deadline / Trạng thái phía trên để tránh rối UI.
  if (la_task(b)) {
    const caNhanList = render_trang_thai_ca_nhan_list(b, u);
    const recipientActionsHtml = render_task_recipient_actions(b, u);
    const fallbackNguoiNhan = caNhanList ? '' : '<div class="task-recipient-fallback">' + escape_html(nhan_nguoi_nhan(b)) + '</div>';
    return '<div class="task-box task-box-v2 task-box-task-only">'
      + '<div class="task-task-body">'
      + (caNhanList || fallbackNguoiNhan)
      + (recipientActionsHtml ? '<div class="task-member-primary-actions">' + recipientActionsHtml + '</div>' : '')
      + '</div>'
      + '</div>';
  }

  const ttHienThi = trang_thai_task_hien_thi(b, u);
  const dlHieuLuc = deadline_hieu_luc_chinh_task(b, u) || (typeof deadline_chung_task === 'function' ? deadline_chung_task(b) : b.deadline);
  const deadlineHtml = render_deadline_hien_thi(dlHieuLuc);
  const badgeHtml = '';
  const actionsHtml = '';
  const deadlineTimeHtml = render_task_time_status(b, ttHienThi, u);
  const deadlineFullHtml = deadlineHtml.replace(/<\/div>$/, (deadlineTimeHtml ? deadlineTimeHtml : '') + '</div>');
  const statusHtml = '<div class="task-status-stack"><span class="task-status-wrap">' + badgeHtml + '</span></div>';
  const hasActions = !!actionsHtml;
  return '<div class="task-box task-box-v2">'
    + '<div class="task-grid task-grid-v2' + (hasActions ? ' task-grid-has-actions' : '') + '">'
    + '<div class="task-item task-recipient-item"><div class="k">Người nhận</div><div class="v">' + escape_html(nhan_nguoi_nhan(b)) + '</div></div>'
    + '<div class="task-item task-deadline-item"><div class="k">Deadline</div>' + deadlineFullHtml + '</div>'
    + '<div class="task-item task-status-item"><div class="k task-status-heading"><span>Trạng thái</span></div><div class="v task-status-cell">' + statusHtml + '</div></div>'
    + (hasActions ? '<div class="task-item task-actions-item">' + actionsHtml + '</div>' : '')
    + '</div>'
    + '</div>';
}
