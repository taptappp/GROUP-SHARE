// Action lượt xem
async function danh_dau_da_xem(baiId) {
  const nhomId = nhom_id_hien_tai();
  if (!nhomId) return;
  try {
    await api_danh_dau_da_xem(nhomId, baiId);
    const b = giao_dien.bai_viet.find(x => x.id === baiId);
    const u = nguoi_hien_tai();
    if (b && u) {
      if (!Array.isArray(b.da_xem)) b.da_xem = [];
      if (!b.da_xem.includes(u.ten_dang_nhap)) b.da_xem.push(u.ten_dang_nhap);
    }
  } catch(e) {}
}

function toggle_popup_xem(baiId, event) {
  if (event) event.stopPropagation();
  giao_dien.mo_popup_xem = giao_dien.mo_popup_xem === baiId ? null : baiId;
  danh_dau_da_xem(baiId);
  render_feed();
}

function dong_popup_xem() {
  if (!giao_dien.mo_popup_xem) return;
  giao_dien.mo_popup_xem = null;
  render_feed();
}
