// Render kết quả tìm người mời - không gọi API
function render_ket_qua_tim_nguoi_moi(ds) {
  const el = document.getElementById('tim_moi_input_result');
  if (!el) return;
  el.innerHTML = ds.length
    ? ds.map(n => `<div class="invite-person-row"><div class="invite-person-name">${escape_html(n.ho_ten)} <span class="mini">@${escape_html(n.ten_dang_nhap)}</span></div><button class="nut-chinh" style="height:34px;padding:0 14px;font-size:12px" onclick="gui_loi_moi('${escape_attr_js(n.ten_dang_nhap)}')">Gửi lời mời</button></div>`).join('')
    : '<div class="mini" style="padding:8px">Không tìm thấy người dùng phù hợp.</div>';
}

function render_loi_tim_nguoi_moi() {
  const el = document.getElementById('tim_moi_input_result');
  if (el) el.innerHTML = '<div class="mini" style="padding:8px">Lỗi tìm kiếm.</div>';
}

function xoa_ket_qua_tim_nguoi_moi() {
  const el = document.getElementById('tim_moi_input_result');
  if (el) el.innerHTML = '';
}
