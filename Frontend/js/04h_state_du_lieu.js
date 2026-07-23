// State helper cho du lieu nhom, bai viet, binh luan
function cap_nhat_state_du_lieu_ban_dau(nhoms, thongBao, loiMoiNhan) {
  giao_dien.nhoms = Array.isArray(nhoms) ? nhoms : [];
  giao_dien.thong_bao = Array.isArray(thongBao) ? thongBao : [];
  giao_dien.loi_moi_nhan = Array.isArray(loiMoiNhan) ? loiMoiNhan : [];
}

function cap_nhat_state_du_lieu_phu_ban_dau(thongBao, loiMoiNhan) {
  if (Array.isArray(thongBao)) giao_dien.thong_bao = thongBao;
  if (Array.isArray(loiMoiNhan)) giao_dien.loi_moi_nhan = loiMoiNhan;
}

function lay_id_nhom_cache_hop_le(nhoms) {
  const cacheNhomId = Number(giao_dien.nhom_hien_tai?.id);
  return cacheNhomId && nhoms.some(n => Number(n.id) === cacheNhomId) ? cacheNhomId : null;
}

function dat_state_khong_co_nhom() {
  giao_dien.nhom_hien_tai = null;
  giao_dien.thanh_vien_hien_tai = [];
  giao_dien.bai_viet = [];
  giao_dien.binh_luan = {};
  if (typeof danh_dau_thong_ke_can_tinh_lai === 'function') danh_dau_thong_ke_can_tinh_lai();
}

function luu_cache_ho_ten_thanh_vien(thanhVien) {
  (thanhVien || []).forEach(tv => {
    if (tv.ho_ten) giao_dien.nguoi_dung_cache[tv.ten_dang_nhap] = tv.ho_ten;
  });
}

function chuan_hoa_bai_viet_state(bai) {
  return {
    ...bai,
    thich: Array.isArray(bai.thich) ? bai.thich : [],
    nguoi_nhan: Array.isArray(bai.nguoi_nhan) ? bai.nguoi_nhan : (bai.gui_toan_nhom ? ['toan_nhom'] : []),
    da_xem: Array.isArray(bai.da_xem) ? bai.da_xem : [],
  };
}

function cap_nhat_state_du_lieu_nhom(nhomData, bais, loiMoiGui) {
  const idsCu = new Set((Array.isArray(giao_dien.bai_viet) ? giao_dien.bai_viet : [])
    .map(b => typeof lay_id_bai_state === 'function' ? lay_id_bai_state(b?.id) : Number(b?.id))
    .filter(id => Number.isFinite(id)));
  giao_dien.nhom_hien_tai = nhomData;
  giao_dien.thanh_vien_hien_tai = nhomData?.thanh_vien || [];
  luu_cache_ho_ten_thanh_vien(nhomData?.thanh_vien || []);
  giao_dien.bai_viet = Array.isArray(bais) ? bais.map(chuan_hoa_bai_viet_state) : [];
  const idsMoi = new Set(giao_dien.bai_viet
    .map(b => typeof lay_id_bai_state === 'function' ? lay_id_bai_state(b?.id) : Number(b?.id))
    .filter(id => Number.isFinite(id)));
  const coDoiDanhSach = idsCu.size !== idsMoi.size || [...idsCu].some(id => !idsMoi.has(id));
  const coDonBinhLuan = typeof don_dep_binh_luan_theo_bai_hien_co === 'function' ? don_dep_binh_luan_theo_bai_hien_co() : false;
  if (Array.isArray(loiMoiGui)) giao_dien.loi_moi_gui = loiMoiGui;
  luu_cache_nhom_cuoi();
  if (coDoiDanhSach || coDonBinhLuan) {
    if (typeof danh_dau_thong_ke_can_tinh_lai === 'function') danh_dau_thong_ke_can_tinh_lai();
    if (typeof len_lich_tinh_thong_ke_nen === 'function') len_lich_tinh_thong_ke_nen(900);
  }
}

function cap_nhat_state_du_lieu_nhom_chinh(nhomData, bais) {
  cap_nhat_state_du_lieu_nhom(nhomData, bais, giao_dien.loi_moi_gui || []);
}

function cap_nhat_state_loi_moi_gui_nhom(loiMoiGui) {
  if (Array.isArray(loiMoiGui)) giao_dien.loi_moi_gui = loiMoiGui;
}

function cap_nhat_state_binh_luan(baiId, binhLuans) {
  const id = typeof lay_id_bai_state === 'function' ? lay_id_bai_state(baiId) : Number(baiId);
  const tonTai = Number.isFinite(id) && (Array.isArray(giao_dien.bai_viet) ? giao_dien.bai_viet : [])
    .some(b => (typeof lay_id_bai_state === 'function' ? lay_id_bai_state(b?.id) : Number(b?.id)) === id);
  if (!tonTai) {
    if (Number.isFinite(id)) delete giao_dien.binh_luan[id];
    return;
  }
  giao_dien.binh_luan[id] = Array.isArray(binhLuans)
    ? binhLuans.filter(bl => (typeof lay_id_bai_state === 'function' ? lay_id_bai_state(bl?.bai_id) : Number(bl?.bai_id)) === id)
    : [];
  giao_dien.binh_luan[id].forEach(bl => {
    if (bl.ho_ten) giao_dien.nguoi_dung_cache[bl.tac_gia] = bl.ho_ten;
  });
  if (typeof cap_nhat_so_binh_luan_trong_state === 'function') cap_nhat_so_binh_luan_trong_state(id);
}
