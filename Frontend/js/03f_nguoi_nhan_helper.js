// Helper người nhận/lời mời - không gọi API
function lay_ds_nguoi_nhan(item) {
  const ds = Array.isArray(item?.nguoi_nhan) ? item.nguoi_nhan : (item?.nguoi_nhan ? [item.nguoi_nhan] : ['toan_nhom']);
  return ds.length ? ds : ['toan_nhom'];
}

function la_gui_toan_nhom(item) {
  return lay_ds_nguoi_nhan(item).includes('toan_nhom');
}

function nhan_nguoi_nhan(item) {
  const ds = lay_ds_nguoi_nhan(item);
  if (ds.includes('toan_nhom')) return 'Toàn nhóm';
  return ds.map(lay_ten).join(', ');
}

function ds_loi_moi_nhan_duoc() {
  return giao_dien.loi_moi_nhan || [];
}

function ds_loi_moi_gui_di() {
  const u = nguoi_hien_tai();
  return (giao_dien.loi_moi_gui || []).filter(l => l.trang_thai === 'cho_phan_hoi' && (!u || l.nguoi_gui === u.ten_dang_nhap));
}

function ds_loi_moi_cho_duyet() {
  return (giao_dien.loi_moi_gui || []).filter(l => l.trang_thai === 'cho_duyet');
}

function co_loi_moi_cho(tdl) {
  return (giao_dien.loi_moi_nhan || []).some(l => l.nguoi_nhan === tdl && l.trang_thai === 'cho_phan_hoi');
}
