// Tai du lieu cho drawer - khong thao tac DOM
async function tai_du_lieu_drawer_binh_luan(id) {
  const dangMoBaiKhac = !giao_dien.drawer || giao_dien.drawer.kieu !== 'binh_luan' || giao_dien.drawer.id !== id;
  if (!dangMoBaiKhac) return;
  dat_lai_loc_binh_luan();
  if (!giao_dien.binh_luan[id]) await tai_binh_luan(id);
}

function tai_du_lieu_drawer_thanh_vien() {
  if (!giao_dien.drawer || giao_dien.drawer.kieu !== 'thanh_vien') giao_dien.tim_thanh_vien = '';
}

async function tai_du_lieu_drawer_thong_bao() {
  try {
    giao_dien.thong_bao = await api_drawer_lay_thong_bao();
  } catch(e) {}
}

async function tai_du_lieu_drawer_loi_moi() {
  if (giao_dien.drawer?.kieu === 'loi_moi' && (giao_dien.loi_moi_nhan.length || giao_dien.loi_moi_gui.length || giao_dien.loi_moi_cho_duyet.length)) return;
  try {
    giao_dien.loi_moi_nhan = await api_drawer_lay_loi_moi_nhan();
    const nhomId = nhom_id_hien_tai();
    if (nhomId) giao_dien.loi_moi_gui = await api_drawer_lay_loi_moi_gui(nhomId);
  } catch(e) {}
}

async function chuan_bi_du_lieu_drawer(kieu, id) {
  if (kieu === 'binh_luan') await tai_du_lieu_drawer_binh_luan(id);
  if (kieu === 'thanh_vien') tai_du_lieu_drawer_thanh_vien();
  if (kieu === 'thong_bao') await tai_du_lieu_drawer_thong_bao();
  if (kieu === 'loi_moi') await tai_du_lieu_drawer_loi_moi();
}
