// State xác thực - không gọi API, không thao tác DOM
function cap_nhat_state_sau_xac_thuc(data) {
  luu_phien(data.token, data.nguoi_dung);
  dang_xu_ly_token_loi = false;
  render_shell_key = '';
  da_hydrate_cache = false;
  giao_dien.nguoi_dung_cache[data.nguoi_dung.ten_dang_nhap] = data.nguoi_dung.ho_ten;
  giao_dien.nhom_hien_tai = null;
  giao_dien.nhoms = [];
}

function xoa_state_sau_dang_xuat() {
  xoa_phien();
  giao_dien.nhom_hien_tai = null;
  giao_dien.nhoms = [];
  giao_dien.bai_viet = [];
  giao_dien.thanh_vien_hien_tai = [];
  giao_dien.thong_bao = [];
  giao_dien.loi_moi_nhan = [];
  giao_dien.loi_moi_gui = [];
  giao_dien.drawer = null;
  render_shell_key = '';
  da_hydrate_cache = false;
}
