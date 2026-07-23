// State helper cho nhom
function dat_lai_tao_nhom() {
  giao_dien.tao_nhom = { ten: '', mo_ta: '' };
}

function cap_nhat_nhap_tao_nhom(truong, gia_tri) {
  giao_dien.tao_nhom[truong] = gia_tri;
}

function lay_du_lieu_tao_nhom() {
  return {
    ten: (giao_dien.tao_nhom.ten || '').trim(),
    mo_ta: (giao_dien.tao_nhom.mo_ta || '').trim(),
  };
}

function co_du_lieu_tao_nhom() {
  const d = giao_dien.tao_nhom || {};
  return !!((d.ten || '').trim() || (d.mo_ta || '').trim());
}

function them_nhom_moi_vao_state(nhomMoi) {
  giao_dien.nhoms.push(nhomMoi);
}

function cap_nhat_state_nhom_sau_luu_tru(updated) {
  giao_dien.nhom_hien_tai = { ...giao_dien.nhom_hien_tai, ...updated };
  const idx = giao_dien.nhoms.findIndex(n => n.id === giao_dien.nhom_hien_tai.id);
  if (idx >= 0) giao_dien.nhoms[idx] = { ...giao_dien.nhoms[idx], ...updated };
}

function lay_thanh_vien_cua_minh_trong_nhom() {
  const u = nguoi_hien_tai();
  if (!u) return null;
  return ds_thanh_vien_hien_tai().find(x => x.ten_dang_nhap === u.ten_dang_nhap && x.trang_thai === 'dang_hoat_dong') || null;
}

function lay_thanh_vien_khac_dang_hoat_dong(tenDangNhap) {
  return ds_thanh_vien_hien_tai().filter(x => x.ten_dang_nhap !== tenDangNhap && x.trang_thai === 'dang_hoat_dong');
}

function goi_y_chon_truong_nhom_moi(thanhViens) {
  return thanhViens.map((item, idx) => `${idx + 1}. ${lay_ten(item.ten_dang_nhap)} (@${item.ten_dang_nhap})`).join('\n');
}

function xoa_nhom_hien_tai_khoi_state(gid) {
  giao_dien.nhom_hien_tai = null;
  giao_dien.nhoms = giao_dien.nhoms.filter(n => n.id !== gid);
  giao_dien.bai_viet = [];
  giao_dien.thanh_vien_hien_tai = [];
}
