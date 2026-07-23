// Du lieu - dong bo nen va chon nhom
function co_nen_bo_qua_dong_bo_nen(nhomId) {
  // Tránh reload toàn nhóm ngay sau thao tác do chính máy vừa cập nhật.
  if (Date.now() - lan_cap_nhat_cuc_bo_cuoi < 8000) return true;
  return !nhomId || !lay_token() || trang_dang_an() || dang_dong_bo_nen || co_tuong_tac_can_tranh_dong_bo();
}

async function refresh_du_lieu_nhom_hien_tai(nhomId) {
  await tai_du_lieu_nhom(nhomId);
}

async function refresh_drawer_binh_luan_dang_mo() {
  if (giao_dien.drawer?.kieu === 'binh_luan' && giao_dien.drawer.id) {
    await tai_binh_luan(giao_dien.drawer.id);
  }
}

async function dong_bo_du_lieu_nen() {
  const nhomId = nhom_id_hien_tai();
  if (co_nen_bo_qua_dong_bo_nen(nhomId)) return;
  dang_dong_bo_nen = true;
  try {
    await Promise.allSettled([
      refresh_du_lieu_nhom_hien_tai(nhomId),
      refresh_drawer_binh_luan_dang_mo(),
    ]);
    render();
  } catch (e) {
    console.error('Lỗi đồng bộ nền:', e);
  } finally {
    dang_dong_bo_nen = false;
  }
}

function bat_dau_chon_nhom(doRender) {
  giao_dien.dang_tai = true;
  danh_dau_loi_tai_du_lieu('');
  if (doRender) render();
}

function ket_thuc_chon_nhom(doRender) {
  giao_dien.dang_tai = false;
  giao_dien.drawer = null;
  if (doRender) render();
}

async function chon_nhom_api(nhomId, doRender = true) {
  bat_dau_chon_nhom(doRender);
  try {
    await tai_du_lieu_nhom(nhomId);
    bat_dau_realtime_nhom(nhomId);
  } catch(e) {
    console.error('Không thể tải nhóm:', e);
    toast('Không thể tải nhóm: ' + e.message);
  } finally {
    ket_thuc_chon_nhom(doRender);
  }
}
