// DOM helper cho dong bo nen
function modal_tao_dang_mo() {
  return document.getElementById('modal_tao')?.classList.contains('mo');
}

function modal_nhom_dang_mo() {
  return document.getElementById('modal_nhom')?.classList.contains('mo');
}

function trang_dang_an() {
  return document.hidden;
}

function co_tuong_tac_can_tranh_dong_bo() {
  if (Date.now() - lan_cap_nhat_cuc_bo_cuoi < 1500) return true;
  if (modal_tao_dang_mo()) return true;
  if (modal_nhom_dang_mo()) return true;
  if (giao_dien.bai_viet.some(b => b.dang_sua)) return true;
  return Object.values(giao_dien.binh_luan).some(ds => (ds || []).some(bl => bl.dang_sua));
}
