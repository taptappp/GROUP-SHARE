// Task - giao lai / gia han task
// Modal chỉ xử lý nghiệp vụ giao lại hoặc gia hạn, không chỉnh sửa nội dung task.
async function mo_giao_lai_task(baiId, nhomId = giao_dien.nhom_hien_tai, nguoiApDung = null, kieuMacDinh = 'giao_lai') {
  nhomId = Number(nhomId || giao_dien.nhom_hien_tai);
  const b = giao_dien.bai_viet.find(x => Number(x.id) === Number(baiId));
  if (!b) return toast('Không tìm thấy task');
  const dsApDung = nguoiApDung ? [String(nguoiApDung)] : [];
  const kieu = kieuMacDinh === 'gia_han' ? 'gia_han' : 'giao_lai';
  giao_dien.menu_giao_lai_nguoi_nhan = false;
  giao_dien.giao_lai_nhap = {
    bai_id: baiId,
    nhom_id: nhomId,
    nguoi_nhan: [],
    nguoi_ap_dung: dsApDung,
    pham_vi: 'ca_nhan',
    kieu_giao_lai: kieu,
    deadline: nguoiApDung ? (deadline_hieu_luc_cho_nguoi(b, nguoiApDung) || b.deadline || '') : '',
    tim_nguoi_nhan: '',
    mo_tu_dong_thanh_vien: !!nguoiApDung,
  };

  let modal = document.getElementById('modal_giao_lai');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'modal_giao_lai';
    modal.className = 'modal-overlay';
    modal.onclick = e => { if(e.target===modal) dong_modal_giao_lai(); };
    document.body.appendChild(modal);
  }
  modal.style.display = 'flex';
  render_modal_giao_lai();
}

function dong_modal_giao_lai() {
  giao_dien.menu_giao_lai_nguoi_nhan = false;
  document.getElementById('modal_giao_lai')?.remove();
}

function cap_nhat_nhap_giao_lai(k, v) {
  giao_dien.giao_lai_nhap[k] = v;
  if (k === 'kieu_giao_lai') {
    giao_dien.menu_giao_lai_nguoi_nhan = false;
    giao_dien.giao_lai_nhap.pham_vi = 'ca_nhan';
    if (v === 'gia_han') giao_dien.giao_lai_nhap.nguoi_nhan = [];
  }
  if (k === 'pham_vi' && v === 'toan_task') {
    giao_dien.giao_lai_nhap.nguoi_ap_dung = [];
  }
  if (['kieu_giao_lai','pham_vi'].includes(k)) render_modal_giao_lai();
}

function cap_nhat_pham_vi_giao_lai(value) {
  giao_dien.giao_lai_nhap.pham_vi = value === 'toan_task' ? 'toan_task' : 'ca_nhan';
  if (giao_dien.giao_lai_nhap.pham_vi === 'toan_task') giao_dien.giao_lai_nhap.nguoi_ap_dung = [];
  render_modal_giao_lai();
}

function nhan_nguoi_nhan_giao_lai() {
  const ds = Array.isArray(giao_dien.giao_lai_nhap.nguoi_nhan) ? giao_dien.giao_lai_nhap.nguoi_nhan : [];
  if (!ds.length) return 'Chọn người nhận mới';
  if (ds.length === 1) return lay_ten(ds[0]) || ds[0];
  return `${ds.length} thành viên`;
}

function nhan_nguoi_ap_dung_giao_lai() {
  const ds = Array.isArray(giao_dien.giao_lai_nhap.nguoi_ap_dung) ? giao_dien.giao_lai_nhap.nguoi_ap_dung : [];
  if (!ds.length) return 'Chọn người cần xử lý';
  if (ds.length === 1) return lay_ten(ds[0]) || ds[0];
  return `${ds.length} người được xử lý`;
}

function toggle_nguoi_ap_dung_giao_lai(value) {
  const h = Array.isArray(giao_dien.giao_lai_nhap.nguoi_ap_dung) ? [...giao_dien.giao_lai_nhap.nguoi_ap_dung] : [];
  const co = h.includes(value);
  giao_dien.giao_lai_nhap.nguoi_ap_dung = co ? h.filter(x => x !== value) : [...h, value];
  render_modal_giao_lai();
}

function toggle_nguoi_nhan_giao_lai(value) {
  const h = Array.isArray(giao_dien.giao_lai_nhap.nguoi_nhan) ? [...giao_dien.giao_lai_nhap.nguoi_nhan] : [];
  const co = h.includes(value);
  giao_dien.giao_lai_nhap.nguoi_nhan = co ? h.filter(x => x !== value) : [...h, value];
  render_modal_giao_lai();
}

function toggle_menu_giao_lai_nguoi_nhan(event) {
  if (event) event.stopPropagation();
  giao_dien.menu_giao_lai_nguoi_nhan = !giao_dien.menu_giao_lai_nguoi_nhan;
  render_modal_giao_lai();
}

function cap_nhat_tim_nguoi_nhan_giao_lai(value) {
  giao_dien.giao_lai_nhap.tim_nguoi_nhan = value;
  render_modal_giao_lai();
  const input = document.getElementById('giao_lai_tim_nguoi_nhan');
  if (input) { input.focus(); const pos = value.length; if (input.setSelectionRange) input.setSelectionRange(pos, pos); }
}

function render_popup_giao_lai_nguoi_nhan() {
  if (!giao_dien.menu_giao_lai_nguoi_nhan) return '';
  const d = giao_dien.giao_lai_nhap;
  const ds = ds_thanh_vien_hien_tai().filter(t => t.trang_thai === 'dang_hoat_dong').map(t => t.ten_dang_nhap);
  const daChon = Array.isArray(d.nguoi_nhan) ? d.nguoi_nhan : [];
  const q = String(d.tim_nguoi_nhan || '').trim().toLowerCase();
  const dsHT = ds.filter(tdl => { if (!q) return true; return (lay_ten(tdl)||tdl).toLowerCase().includes(q) || tdl.toLowerCase().includes(q); });
  return `<div class="loc-popup" onclick="event.stopPropagation()"><div class="loc-popup-title">Chọn người nhận mới</div><div class="tao-loc-search"><span class="icon-inline">${ICON_TIM_KIEM}</span><input id="giao_lai_tim_nguoi_nhan" placeholder="Tìm thành viên" value="${escape_html(d.tim_nguoi_nhan||'')}" oninput="cap_nhat_tim_nguoi_nhan_giao_lai(this.value)"/></div><div class="loc-popup-list">${dsHT.map(tdl=>`<button type="button" class="loc-popup-btn ${daChon.includes(tdl)?'on':''}" onclick="toggle_nguoi_nhan_giao_lai('${tdl}')"><span>${escape_html(lay_ten(tdl)||tdl)}</span></button>`).join('')}${!dsHT.length?'<div class="nguoi-nhan-empty">Không tìm thấy thành viên.</div>':''}</div></div>`;
}

function danh_sach_nguoi_xu_ly_giao_lai() {
  const b = giao_dien.bai_viet.find(x => Number(x.id) === Number(giao_dien.giao_lai_nhap.bai_id));
  if (!b) return [];
  const tuNguoiNhan = lay_ds_nguoi_nhan(b).filter(x => x && x !== 'toan_nhom');
  const tuTrangThai = Array.isArray(b.trang_thai_ca_nhan)
    ? b.trang_thai_ca_nhan.map(r => r.ten_dang_nhap).filter(Boolean)
    : [];
  const tuThanhVien = la_gui_toan_nhom(b)
    ? ds_thanh_vien_hien_tai().filter(t => t.trang_thai === 'dang_hoat_dong').map(t => t.ten_dang_nhap)
    : [];
  return [...new Set([...tuNguoiNhan, ...tuTrangThai, ...tuThanhVien].filter(Boolean))];
}

function cap_nhat_nguoi_ap_dung_giao_lai(value) {
  giao_dien.giao_lai_nhap.nguoi_ap_dung = value ? [value] : [];
  if (value && Array.isArray(giao_dien.giao_lai_nhap.nguoi_nhan) && giao_dien.giao_lai_nhap.nguoi_nhan.includes(value)) {
    giao_dien.giao_lai_nhap.nguoi_nhan = [];
  }
  render_modal_giao_lai();
}

function cap_nhat_nguoi_nhan_moi_giao_lai(value) {
  giao_dien.giao_lai_nhap.nguoi_nhan = value ? [value] : [];
}

function render_select_nguoi_ap_dung_giao_lai() {
  const d = giao_dien.giao_lai_nhap;
  const ds = danh_sach_nguoi_xu_ly_giao_lai();
  const daChon = Array.isArray(d.nguoi_ap_dung) ? d.nguoi_ap_dung[0] || '' : '';
  return `<select class="o giao-lai-select" onchange="cap_nhat_nguoi_ap_dung_giao_lai(this.value)">
    <option value="">Chọn người cần xử lý</option>
    ${ds.map(tdl => `<option value="${escape_html(tdl)}" ${tdl === daChon ? 'selected' : ''}>${escape_html(lay_ten(tdl)||tdl)}</option>`).join('')}
  </select>`;
}

function render_select_nguoi_nhan_giao_lai() {
  const d = giao_dien.giao_lai_nhap;
  const ds = ds_thanh_vien_hien_tai().filter(t => t.trang_thai === 'dang_hoat_dong').map(t => t.ten_dang_nhap);
  const nguoiCanXuLy = Array.isArray(d.nguoi_ap_dung) ? d.nguoi_ap_dung[0] || '' : '';
  const daChon = Array.isArray(d.nguoi_nhan) ? d.nguoi_nhan[0] || '' : '';
  const dsHT = ds.filter(tdl => tdl !== nguoiCanXuLy);
  return `<select class="o giao-lai-select" onchange="cap_nhat_nguoi_nhan_moi_giao_lai(this.value)">
    <option value="">Chọn người nhận mới</option>
    ${dsHT.map(tdl => `<option value="${escape_html(tdl)}" ${tdl === daChon ? 'selected' : ''}>${escape_html(lay_ten(tdl)||tdl)}</option>`).join('')}
  </select>`;
}

function render_modal_giao_lai() {
  const modal = document.getElementById('modal_giao_lai');
  if (!modal) return;
  const d = giao_dien.giao_lai_nhap;
  const dl = d.deadline || '';
  const laGiaHan = d.kieu_giao_lai === 'gia_han';
  const laToanTask = d.pham_vi === 'toan_task';
  const dangXuLy = dang_xu_ly_key(`giao_lai_${d.bai_id}`);
  modal.innerHTML = `<div class="modal-card giao-lai-card" onclick="event.stopPropagation()">
    <div class="modal-head"><strong>Gia hạn / Giao lại task</strong><button class="nut-icon" onclick="dong_modal_giao_lai()">✕</button></div>
    <div class="giao-lai-form">
      <label>Chọn thao tác
        <select class="o giao-lai-select" onchange="cap_nhat_nhap_giao_lai('kieu_giao_lai',this.value)">
          <option value="gia_han" ${laGiaHan ? 'selected' : ''}>Gia hạn deadline</option>
          <option value="giao_lai" ${!laGiaHan ? 'selected' : ''}>Giao lại task</option>
        </select>
      </label>
      ${laGiaHan ? `<label>Phạm vi áp dụng
        <select class="o giao-lai-select" onchange="cap_nhat_pham_vi_giao_lai(this.value)">
          <option value="ca_nhan" ${!laToanTask ? 'selected' : ''}>Một người cụ thể</option>
          <option value="toan_task" ${laToanTask ? 'selected' : ''}>Toàn task</option>
        </select>
      </label>` : ''}
      ${(laGiaHan && laToanTask) ? `<div class="giao-lai-canh-bao">Thao tác này áp dụng cho toàn bộ người nhận chưa hoàn thành. Người đã duyệt không bị reset.</div>` : `<label>${laGiaHan ? 'Người cần gia hạn' : 'Người/phần cần giao lại'}
        ${render_select_nguoi_ap_dung_giao_lai()}
      </label>`}
      ${!laGiaHan ? `<label>Người nhận mới
        ${render_select_nguoi_nhan_giao_lai()}
      </label>` : ''}
      <label>Deadline mới${laGiaHan ? '' : ' nếu cần'}
        <input class="o" id="deadline_giao_lai" type="datetime-local" value="${escape_html(dl.length===10?dl+'T00:00':dl)}" oninput="cap_nhat_nhap_giao_lai('deadline',this.value)"/>
      </label>
      <label>Lý do/ghi chú
        <textarea id="ly_do_giao_lai" class="o" rows="3" style="width:100%;resize:vertical"></textarea>
      </label>
    </div>
    <div class="giao-lai-actions">
      <button class="nut-phu" onclick="dong_modal_giao_lai()" ${dangXuLy?'disabled':''}>Hủy</button>
      <button class="nut-chinh" onclick="xac_nhan_giao_lai(${d.bai_id},${d.nhom_id})" ${dangXuLy?'disabled':''}>${dangXuLy ? 'Đang xử lý...' : (laGiaHan ? 'Gia hạn' : 'Giao lại')}</button>
    </div>
  </div>`;
}
