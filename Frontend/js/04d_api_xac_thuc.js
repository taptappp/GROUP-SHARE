// API xác thực - không thao tác DOM
function api_dang_nhap(tenDangNhap, matKhau) {
  return apiPost('/auth/dang-nhap', { ten_dang_nhap: tenDangNhap, mat_khau: matKhau });
}

function api_dang_ky(tenDangNhap, matKhau, hoTen) {
  return apiPost('/auth/dang-ky', { ten_dang_nhap: tenDangNhap, mat_khau: matKhau, ho_ten: hoTen });
}

function api_xoa_tai_khoan() {
  return apiDelete('/auth/account');
}

function api_kiem_tra_ten_dang_nhap(tenDangNhap) {
  return apiGet(`/auth/kiem-tra-ten-dang-nhap?ten_dang_nhap=${encodeURIComponent(tenDangNhap)}`);
}
