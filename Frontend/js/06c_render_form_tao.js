// Render modal tạo bài viết - không gọi API
function mo_modal_tao() {
  giao_dien.tao_anh = [];
  giao_dien.tao_tep = [];
  giao_dien.menu_tao_nguoi_nhan = false;
  dat_lai_nhap_tao();
  document.getElementById('modal_tao').classList.add('mo');
  render_form_tao();
}

function yeu_cau_dong_modal_tao(event) {
  if (event) {
    event.preventDefault();
    event.stopPropagation();
  }
  giao_dien.menu_tao_nguoi_nhan = false;
  an_popup_mention();
  try {
    const e = document.getElementById('tao_noi_dung_editor');
    if (e) {
      dong_bo_rich_text('tao_noi_dung_editor');
      e.blur();
    }
  } catch(e) {}
  dong_modal_tao(false);
}

function dong_modal_tao(force = false) {
  if (!force && co_du_lieu_tao() && !confirm('Bạn có nội dung chưa lưu. Đóng sẽ mất dữ liệu.')) return;
  an_popup_mention();
  giao_dien.tao_anh = [];
  giao_dien.tao_tep = [];
  giao_dien.menu_tao_nguoi_nhan = false;
  dat_lai_nhap_tao();
  document.getElementById('modal_tao').classList.remove('mo');
}

function render_form_tao() {
  const form = document.getElementById('form_tao');
  if (!form) return;
  const deadlineValue = (() => {
    const dl = giao_dien.tao_nhap.deadline || '';
    return escape_html(dl.length === 10 ? dl + 'T00:00' : dl);
  })();
  const tepBtn = `<button type="button" class="nut-tep" onclick="document.getElementById('tao_tep').click()" title="Thêm tệp">${ICON_TEP}</button><input class="an" id="tao_tep" type="file" multiple onchange="them_file_tao(this,'tep')"/>`;
  form.innerHTML = `
    <div class="form-field">
      <div class="truong">Tiêu đề <span class="muted">(không bắt buộc)</span></div>
      <input class="o" id="tao_tieu_de" placeholder="Tiêu đề bài viết..." value="${escape_html(giao_dien.tao_nhap.tieu_de || '')}" oninput="cap_nhat_nhap_tao('tieu_de',this.value)"/>
    </div>
    <div class="form-field">
      <div class="truong">Nội dung</div>
      <div class="rt-compose">${render_rich_text('tao_noi_dung_editor','tao','noi_dung',giao_dien.tao_nhap.noi_dung_html || '','Bạn đang nghĩ gì?',tepBtn)}<div class="rt-inline-preview">${render_preview_tao()}</div></div>
    </div>
    <div class="form-field">
      <div class="truong">Người nhận</div>
      ${render_chon_nguoi_nhan_tao()}
    </div>
    <div class="form-field">
      <div class="truong">Deadline <span class="muted">(mặc định: none)</span></div>
      <input class="o" id="tao_deadline" type="datetime-local" value="${deadlineValue}" oninput="cap_nhat_nhap_tao('deadline',this.value)"/>
    </div>`;
}
