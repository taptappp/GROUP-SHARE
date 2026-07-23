// Xu ly token het han - cap nhat state va UI
function dat_lai_state_sau_loi_token() {
  giao_dien.nhom_hien_tai = null;
  giao_dien.nhoms = [];
  giao_dien.bai_viet = [];
  giao_dien.thanh_vien_hien_tai = [];
  giao_dien.thong_bao = [];
  giao_dien.loi_moi_nhan = [];
  giao_dien.loi_moi_gui = [];
  giao_dien.drawer = null;
  giao_dien.dang_tai = false;
  render_shell_key = '';
  da_hydrate_cache = false;
}

function xu_ly_token_khong_hop_le(thongBao = 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.') {
  if (dang_xu_ly_token_loi) return;
  dang_xu_ly_token_loi = true;
  if (typeof dung_realtime_nhom === 'function') dung_realtime_nhom();
  xoa_phien();
  dat_lai_state_sau_loi_token();
  if (typeof render === 'function') render();
  if (typeof toast === 'function') toast(thongBao);
  setTimeout(() => { dang_xu_ly_token_loi = false; }, 800);
}

