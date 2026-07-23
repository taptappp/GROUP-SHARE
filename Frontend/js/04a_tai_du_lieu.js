// Du lieu - loader dieu phoi tai nhom, bai viet, binh luan
function danh_dau_loi_tai_du_lieu(noiDung) {
  giao_dien.loi_tai_du_lieu = noiDung || '';
}

function hoan_tat_tai_feed() {
  giao_dien.dang_tai = false;
  render_shell_key = '';
  render();
  if (typeof len_lich_tinh_thong_ke_nen === 'function') len_lich_tinh_thong_ke_nen();
}

async function tai_du_lieu_phu_ban_dau_nen() {
  try {
    const phu = await api_lay_du_lieu_phu_ban_dau();
    if (phu.loiThongBao) console.error('Lỗi tải thông báo:', phu.loiThongBao);
    if (phu.loiLoiMoiNhan) console.error('Lỗi tải lời mời nhận:', phu.loiLoiMoiNhan);
    cap_nhat_state_du_lieu_phu_ban_dau(phu.thongBao, phu.loiMoiNhan);
    render();
  } catch (e) {
    console.error('Lỗi tải dữ liệu phụ ban đầu:', e);
  }
}

async function tai_loi_moi_gui_nhom_nen(nhomId) {
  if (!nhomId) return;
  try {
    const loiMoiGui = await api_lay_loi_moi_gui_nhom(nhomId);
    if (Number(nhom_id_hien_tai()) !== Number(nhomId)) return;
    cap_nhat_state_loi_moi_gui_nhom(loiMoiGui);
    if (giao_dien.drawer?.kieu === 'loi_moi') cap_nhat_drawer_hien_tai();
    else render();
  } catch (e) {
    console.error('Lỗi tải lời mời gửi của nhóm:', e);
  }
}

async function tai_va_hien_feed_nhom(nhomId) {
  const [nhomData, bais] = await api_lay_du_lieu_nhom_chinh(nhomId);
  cap_nhat_state_du_lieu_nhom_chinh(nhomData, bais);
  danh_dau_loi_tai_du_lieu('');
  hoan_tat_tai_feed();
  tai_loi_moi_gui_nhom_nen(nhomId);
  return [nhomData, bais];
}

async function tai_du_lieu_ban_dau() {
  const u = nguoi_hien_tai();
  if (!u) return;

  giao_dien.dang_tai = true;
  danh_dau_loi_tai_du_lieu('');
  hydrate_cache_nhom_cuoi();
  const cacheNhomIdDuKien = Number(giao_dien.nhom_hien_tai?.id) || null;
  const taiNhomCachePromise = cacheNhomIdDuKien
    ? tai_va_hien_feed_nhom(cacheNhomIdDuKien).catch(e => ({ __loi: e }))
    : null;
  render();

  let daHienFeed = false;
  if (taiNhomCachePromise) {
    taiNhomCachePromise.then(kq => {
      if (kq?.__loi) {
        console.error('Lỗi tải nhanh nhóm cache:', kq.__loi);
        return;
      }
      daHienFeed = true;
    });
  }

  try {
    const nhoms = await api_lay_danh_sach_nhom();
    giao_dien.nhoms = Array.isArray(nhoms) ? nhoms : [];

    // Thông báo/lời mời nhận không được chặn feed.
    tai_du_lieu_phu_ban_dau_nen();

    const cacheNhomId = lay_id_nhom_cache_hop_le(giao_dien.nhoms);
    if (cacheNhomId) {
      const kq = cacheNhomIdDuKien === cacheNhomId && taiNhomCachePromise
        ? await taiNhomCachePromise
        : await tai_va_hien_feed_nhom(cacheNhomId).catch(e => ({ __loi: e }));
      if (kq?.__loi) throw kq.__loi;
      daHienFeed = true;
      return;
    }

    if (giao_dien.nhoms.length) {
      await tai_du_lieu_nhom(giao_dien.nhoms[0].id);
      daHienFeed = true;
      hoan_tat_tai_feed();
      return;
    }

    dat_state_khong_co_nhom();
    daHienFeed = true;
  } catch(e) {
    console.error('Lỗi tải dữ liệu ban đầu:', e);
    if (e.code !== 'TOKEN_INVALID') {
      danh_dau_loi_tai_du_lieu(e.message || 'Không thể tải dữ liệu.');
      toast('Lỗi tải dữ liệu: ' + (e.message || 'Không xác định'));
    }
  } finally {
    if (!daHienFeed || giao_dien.dang_tai) hoan_tat_tai_feed();
  }
}

async function tai_du_lieu_nhom(nhomId) {
  if (!nhomId) return;
  try {
    await tai_va_hien_feed_nhom(nhomId);
  } catch(e) {
    if (e.code === 'TOKEN_INVALID') throw e;
    console.error('Lỗi tải dữ liệu nhóm:', e);
    danh_dau_loi_tai_du_lieu(e.message || 'Không thể tải nhóm.');
  }
}

function tai_bai_viet(nhomId) {
  return tai_du_lieu_nhom(nhomId);
}

async function tai_binh_luan(baiId) {
  try {
    const nhomId = nhom_id_hien_tai();
    if (!nhomId) return;
    const binhLuans = await api_lay_binh_luan_bai_viet(nhomId, baiId);
    cap_nhat_state_binh_luan(baiId, binhLuans);
  } catch(e) {
    console.error('Lỗi tải bình luận:', e);
  }
}
