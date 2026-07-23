// DOM tài khoản - không gọi API
function lay_form_dang_nhap() {
  return {
    ten: (document.getElementById('dn_ten')?.value || '').trim(),
    mk: (document.getElementById('dn_mk')?.value || '').trim(),
  };
}

function lay_form_dang_ky() {
  return {
    ho_ten: (document.getElementById('dk_ho_ten')?.value || '').trim(),
    ten: chuan_hoa_ten_dang_nhap(document.getElementById('dk_ten')?.value || ''),
    mk: (document.getElementById('dk_mk')?.value || '').trim(),
  };
}

function toggle_menu_tai_khoan(e) {
  if (e) e.stopPropagation();
  const m = document.getElementById('menu_tai_khoan');
  if (m) m.classList.toggle('mo');
}

function dong_menu_tai_khoan() {
  const m = document.getElementById('menu_tai_khoan');
  if (m) m.classList.remove('mo');
}

document.addEventListener('click', function(e) {
  const m = document.getElementById('menu_tai_khoan');
  if (m && !m.contains(e.target) && !e.target.closest('.menu-wrap')) dong_menu_tai_khoan();
});

function doi_hien_mat_khau(id, nut) {
  const o = document.getElementById(id);
  if (!o) return;
  const da_an = o.type === 'password';
  o.type = da_an ? 'text' : 'password';
  nut.textContent = da_an ? 'Ẩn' : 'Hiện';
}

function hien_thi_trang_thai_ten_dang_nhap(kieu, noiDung) {
  const el = document.getElementById('dk_ten_trang_thai');
  if (!el) return;
  el.className = `trang-thai-ten ${kieu}`;
  el.textContent = noiDung;
}
