// DOM cập nhật task - không gọi API
function hien_thi_file_nop_task(input) {
  const info = document.getElementById('tep_nop_task_info');
  if (!info) return;
  const files = Array.from(input?.files || []);
  info.textContent = files.length ? files.map(f => f.name).join(', ') : 'Chưa chọn tệp';
}

function lay_ghi_chu_nop_task() {
  return document.getElementById('ghi_chu_nop')?.value || '';
}

function lay_files_nop_task() {
  const input = document.getElementById('tep_nop_task');
  return Array.from(input?.files || []);
}

function dong_modal_cap_nhat_task() {
  document.getElementById('modal_nop_task')?.remove();
  document.getElementById('modal_su_co')?.remove();
  dong_modal_yeu_cau_lam_lai();
}

function mo_yeu_cau_lam_lai_task(baiId, nhomId = giao_dien.nhom_hien_tai, nguoiDuyetTask = null, laHangLoat = false) {
  nhomId = Number(nhomId || giao_dien.nhom_hien_tai);
  let modal = document.getElementById('modal_yeu_cau_lam_lai');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'modal_yeu_cau_lam_lai';
    modal.className = 'modal-overlay';
    modal.onclick = e => { if (e.target === modal) dong_modal_yeu_cau_lam_lai(); };
    document.body.appendChild(modal);
  }
  const nguoiArg = nguoiDuyetTask ? JSON.stringify(String(nguoiDuyetTask)) : 'null';
  const canhBao = laHangLoat
    ? '<div class="giao-lai-canh-bao" style="margin-top:12px">Chỉ áp dụng cho người đã nộp hoặc đã duyệt. Người chưa nộp không bị ảnh hưởng.</div>'
    : '';
  modal.innerHTML = `<div class="modal-card modal-lam-lai-card" onclick="event.stopPropagation()">
    <div class="modal-head"><strong>Yêu cầu nộp lại</strong><button class="nut-icon" onclick="dong_modal_yeu_cau_lam_lai()">✕</button></div>
    ${canhBao}
    <textarea id="ly_do_lam_lai_task" class="o" rows="3" placeholder="Lý do (không bắt buộc)" style="width:100%;margin-top:12px;resize:vertical"></textarea>
    <div style="display:flex;gap:8px;margin-top:12px;justify-content:flex-end">
      <button class="nut-phu" onclick="dong_modal_yeu_cau_lam_lai()">Hủy</button>
      <button class="nut-chinh" onclick='cap_nhat_task(${Number(baiId)},"dang_lam",document.getElementById("ly_do_lam_lai_task")?.value||"",[],${nhomId},${nguoiArg},${laHangLoat?'true':'false'})'>Gửi yêu cầu</button>
    </div>
  </div>`;
  modal.style.display = 'flex';
  setTimeout(() => document.getElementById('ly_do_lam_lai_task')?.focus(), 0);
}

function dong_modal_yeu_cau_lam_lai() {
  document.getElementById('modal_yeu_cau_lam_lai')?.remove();
}

function lay_du_lieu_giao_lai_tu_dom() {
  const d = giao_dien.giao_lai_nhap || {};
  const textEl = document.getElementById('giao_lai_noi_dung_text');
  if (textEl) {
    d.noi_dung = textEl.value || '';
    d.noi_dung_html = escape_html(d.noi_dung).replace(/\n/g, '<br>');
  }
  return {
    du_lieu: d,
    ly_do: document.getElementById('ly_do_giao_lai')?.value || '',
  };
}
