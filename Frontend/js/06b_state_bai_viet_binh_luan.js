// State bài viết và bình luận - không gọi API, không thao tác DOM
function cap_nhat_cache_thong_ke_sau_doi_bai_viet() {
  if (typeof danh_dau_thong_ke_can_tinh_lai === 'function') danh_dau_thong_ke_can_tinh_lai();
  if (typeof len_lich_tinh_thong_ke_nen === 'function') len_lich_tinh_thong_ke_nen(900);
}

function lay_id_bai_state(id) {
  const n = Number(id);
  return Number.isFinite(n) ? n : null;
}

function don_dep_binh_luan_theo_bai_hien_co() {
  if (!giao_dien || !giao_dien.binh_luan) return false;
  const idsConTonTai = new Set((Array.isArray(giao_dien.bai_viet) ? giao_dien.bai_viet : [])
    .map(b => lay_id_bai_state(b?.id))
    .filter(id => id !== null));
  let coThayDoi = false;
  Object.keys(giao_dien.binh_luan).forEach(key => {
    const id = lay_id_bai_state(key);
    if (id === null || !idsConTonTai.has(id)) {
      delete giao_dien.binh_luan[key];
      coThayDoi = true;
    }
  });
  return coThayDoi;
}

function co_du_lieu_tao() {
  const d = giao_dien.tao_nhap || {};
  const nd = lay_text_tu_html(d.noi_dung_html || '') || d.noi_dung || '';
  const coNguoiNhanRieng = Array.isArray(d.nguoi_nhan) && d.nguoi_nhan.some(x => x !== 'toan_nhom');
  return !!((d.tieu_de || '').trim() || String(nd).trim() || (d.deadline || '').trim() || coNguoiNhanRieng || giao_dien.tao_tep.length || giao_dien.tao_anh.length);
}

function tao_payload_bai_viet_tu_state() {
  const tieu_de = (giao_dien.tao_nhap.tieu_de || '').trim();
  const noi_dung_html = sanitize_html(giao_dien.tao_nhap.noi_dung_html || chuyen_text_thanh_html(giao_dien.tao_nhap.noi_dung || ''));
  const noi_dung = lay_text_tu_html(noi_dung_html);
  const co_dinh_kem = giao_dien.tao_tep.length || /<img|<a|<ul|<ol|<p|<br/i.test(noi_dung_html);
  const nguoi_nhan = Array.isArray(giao_dien.tao_nhap.nguoi_nhan) && giao_dien.tao_nhap.nguoi_nhan.length
    ? [...giao_dien.tao_nhap.nguoi_nhan]
    : ['toan_nhom'];

  return {
    hop_le: !!(noi_dung || co_dinh_kem),
    payload: {
      tieu_de,
      noi_dung,
      noi_dung_html,
      nguoi_nhan,
      deadline: giao_dien.tao_nhap.deadline || '',
      tep_dinh_kem: Array.isArray(giao_dien.tao_tep) ? giao_dien.tao_tep : [],
    },
  };
}

function them_bai_viet_vao_state(moi, nguoiDung) {
  moi.nguoi_nhan = Array.isArray(moi.nguoi_nhan) ? moi.nguoi_nhan : (moi.gui_toan_nhom ? ['toan_nhom'] : []);
  moi.thich = Array.isArray(moi.thich) ? moi.thich : [];
  moi.da_xem = Array.isArray(moi.da_xem) ? moi.da_xem : [nguoiDung?.ten_dang_nhap].filter(Boolean);
  giao_dien.bai_viet.unshift(moi);
  cap_nhat_cache_thong_ke_sau_doi_bai_viet();
}

function cap_nhat_thich_bai_trong_state(id, data, nguoiDung) {
  const b = giao_dien.bai_viet.find(x => x.id === id);
  if (!b || !nguoiDung) return;
  if (!Array.isArray(b.thich)) b.thich = [];
  if (data.da_thich) {
    if (!b.thich.includes(nguoiDung.ten_dang_nhap)) b.thich.push(nguoiDung.ten_dang_nhap);
  } else {
    b.thich = b.thich.filter(x => x !== nguoiDung.ten_dang_nhap);
  }
}

function them_binh_luan_vao_state(baiId, binhLuan, keyTam = baiId) {
  if (!giao_dien.binh_luan[baiId]) giao_dien.binh_luan[baiId] = [];
  giao_dien.binh_luan[baiId].push(binhLuan);
  giao_dien.bl_tam[keyTam] = { noi_dung: '', noi_dung_html: '', anh: [], tep: [] };
  cap_nhat_so_binh_luan_trong_state(baiId);
}

function cap_nhat_so_binh_luan_trong_state(baiId) {
  const b = giao_dien.bai_viet.find(x => Number(x.id) === Number(baiId));
  if (b) b.so_binh_luan = typeof dem_binh_luan_cap_1 === 'function' ? dem_binh_luan_cap_1(baiId) : (giao_dien.binh_luan[baiId] || []).length;
}

function tim_bai_viet_theo_id(id) {
  return giao_dien.bai_viet.find(x => x.id === id) || null;
}

function tim_binh_luan_theo_id(id) {
  return Object.values(giao_dien.binh_luan).flat().find(x => x.id === id) || null;
}

function bat_trang_thai_sua_bai_trong_state(id, dangSua) {
  const b = tim_bai_viet_theo_id(id);
  if (b) b.dang_sua = !!dangSua;
  if (!dangSua) delete giao_dien.sua_bai_tam[id];
}

function cap_nhat_bai_viet_trong_state(id, updated) {
  const b = tim_bai_viet_theo_id(id);
  if (!b) return;
  Object.assign(b, updated, { dang_sua: false });
  b.nguoi_nhan = Array.isArray(updated.nguoi_nhan) ? updated.nguoi_nhan : (updated.gui_toan_nhom ? ['toan_nhom'] : b.nguoi_nhan);
  b.thich = Array.isArray(updated.thich) ? updated.thich : b.thich;
  delete giao_dien.sua_bai_tam[id];
  cap_nhat_cache_thong_ke_sau_doi_bai_viet();
}

function xoa_bai_viet_khoi_state(id) {
  const baiId = lay_id_bai_state(id);
  const idsXoa = new Set([baiId].filter(v => v !== null));
  (Array.isArray(giao_dien.bai_viet) ? giao_dien.bai_viet : []).forEach(b => {
    if (baiId !== null && lay_id_bai_state(b?.parent_task_id) === baiId) {
      const idCon = lay_id_bai_state(b?.id);
      if (idCon !== null) idsXoa.add(idCon);
    }
  });
  giao_dien.bai_viet = (Array.isArray(giao_dien.bai_viet) ? giao_dien.bai_viet : [])
    .filter(x => !idsXoa.has(lay_id_bai_state(x?.id)));
  idsXoa.forEach(idCanXoa => delete giao_dien.binh_luan[idCanXoa]);
  don_dep_binh_luan_theo_bai_hien_co();
  cap_nhat_cache_thong_ke_sau_doi_bai_viet();
}

function bat_trang_thai_sua_binh_luan_trong_state(id, dangSua) {
  const bl = tim_binh_luan_theo_id(id);
  if (bl) bl.dang_sua = !!dangSua;
  if (!dangSua) delete giao_dien.sua_bl_tam[id];
}

function cap_nhat_binh_luan_trong_state(id, updated) {
  const bl = tim_binh_luan_theo_id(id);
  if (!bl) return;
  Object.assign(bl, updated, { dang_sua: false });
  delete giao_dien.sua_bl_tam[id];
}

function xoa_binh_luan_khoi_state(id) {
  const bl = tim_binh_luan_theo_id(id);
  if (!bl) return null;
  giao_dien.binh_luan[bl.bai_id] = (giao_dien.binh_luan[bl.bai_id] || []).filter(x => Number(x.id) !== Number(id) && Number(x.reply_id) !== Number(id));
  cap_nhat_so_binh_luan_trong_state(bl.bai_id);
  return bl;
}
