// Render modal tao nhom - khong goi API
function hien_modal_tao_nhom() {
  document.getElementById('modal_nhom').classList.add('mo');
}

function an_modal_tao_nhom() {
  document.getElementById('modal_nhom').classList.remove('mo');
}

function render_form_tao_nhom_html() {
  const u = nguoi_hien_tai();
  const dangTrongNhom = !!u && la_thanh_vien(u.ten_dang_nhap);
  return `<label>Tên nhóm<input class="o" id="tao_ten_nhom" placeholder="Ví dụ: Team Marketing Q3" value="${escape_html(giao_dien.tao_nhom.ten || '')}" oninput="cap_nhat_nhap_tao_nhom('ten',this.value)"/></label><label>Mô tả <span style="font-weight:400;color:var(--text-2)">(không bắt buộc)</span><textarea class="o" id="tao_mo_ta_nhom" placeholder="Mô tả ngắn về nhóm này..." oninput="cap_nhat_nhap_tao_nhom('mo_ta',this.value)">${escape_html(giao_dien.tao_nhom.mo_ta || '')}</textarea></label>${dangTrongNhom ? '<div class="group-create-note">Nhóm mới sẽ được thêm vào danh sách nhóm của bạn. Nhóm cũ vẫn được giữ nguyên.</div>' : ''}`;
}

function render_form_tao_nhom() {
  const form = document.getElementById('form_tao_nhom');
  if (!form) return;
  form.innerHTML = render_form_tao_nhom_html();
}
