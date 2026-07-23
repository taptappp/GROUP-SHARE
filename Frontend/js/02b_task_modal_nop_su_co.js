// Task - modal nop task va bao su co
// Render modal nộp task
function mo_nop_task(baiId, nhomId = giao_dien.nhom_hien_tai, nopLai = false) {
  let modal = document.getElementById('modal_nop_task');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'modal_nop_task';
    modal.className = 'modal-overlay';
    modal.onclick = e => { if(e.target===modal) modal.remove(); };
    document.body.appendChild(modal);
  }
  modal.innerHTML = `<div class="modal-card" onclick="event.stopPropagation()">
    <div class="modal-head"><strong>${nopLai ? 'Nộp lại task' : 'Nộp task'}</strong><button class="nut-icon" onclick="document.getElementById('modal_nop_task').remove()">✕</button></div>
    ${nopLai ? '<div class="mini" style="margin-top:8px">Bạn có thể gửi lại ghi chú hoặc file mới. Lần nộp lại sẽ được lưu thành một phản hồi mới.</div>' : ''}
    <textarea id="ghi_chu_nop" class="o" rows="3" placeholder="Ghi chú kết quả (không bắt buộc)..." style="width:100%;margin-top:12px;resize:vertical"></textarea>
    <label class="task-submit-label">File hoàn thành</label>
    <div class="task-submit-file-ui">
      <button type="button" class="nut-tep task-submit-file-btn" onclick="document.getElementById('tep_nop_task').click()" title="Chọn tệp">${ICON_TEP}</button>
      <div id="tep_nop_task_info" class="task-submit-file-name">Chưa chọn tệp</div>
      <input id="tep_nop_task" class="an" type="file" multiple onchange="hien_thi_file_nop_task(this)" />
    </div>
    <div style="display:flex;gap:8px;margin-top:12px;justify-content:flex-end">
      <button class="nut-phu" onclick="document.getElementById('modal_nop_task').remove()">Hủy</button>
      <button class="nut-chinh" onclick="nop_task_voi_file(${baiId},${nhomId})">Xác nhận nộp</button>
    </div>
  </div>`;
  modal.style.display = 'flex';
}

function mo_bao_su_co(baiId, nhomId = giao_dien.nhom_hien_tai) {
  let modal = document.getElementById('modal_su_co');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'modal_su_co';
    modal.className = 'modal-overlay';
    modal.onclick = e => { if(e.target===modal) modal.remove(); };
    document.body.appendChild(modal);
  }
  modal.innerHTML = `<div class="modal-card" onclick="event.stopPropagation()">
    <div class="modal-head"><strong>Báo sự cố</strong><button class="nut-icon" onclick="document.getElementById('modal_su_co').remove()">✕</button></div>
    <textarea id="ly_do_su_co" class="o" rows="3" placeholder="Mô tả sự cố..." style="width:100%;margin-top:12px;resize:vertical"></textarea>
    <div style="display:flex;gap:8px;margin-top:12px;justify-content:flex-end">
      <button class="nut-phu" onclick="document.getElementById('modal_su_co').remove()">Hủy</button>
      <button class="nut-chinh" onclick="cap_nhat_task(${baiId},'su_co',document.getElementById('ly_do_su_co').value,[],${nhomId})">Gửi báo cáo</button>
    </div>
  </div>`;
  modal.style.display = 'flex';
}
