// Action bài viết và bình luận - điều phối DOM tối thiểu, API, state và render
async function luu_noi_dung_moi() {
  const u = nguoi_hien_tai();
  dong_bo_rich_text('tao_noi_dung_editor');
  const nhom = nhom_hien_tai();
  if (!nhom) return toast('Bạn cần tham gia hoặc tạo nhóm trước');
  if (nhom.trang_thai !== 'dang_hoat_dong') return toast('Nhóm đang ở chế độ chỉ đọc');

  const duLieu = tao_payload_bai_viet_tu_state();
  if (!duLieu.hop_le) return toast('Viết nội dung hoặc đính kèm trước khi đăng');

  try {
    const moi = await api_tao_bai_viet(nhom.id, duLieu.payload);
    them_bai_viet_vao_state(moi, u);
    dong_modal_tao(true);
    render();
    toast('Đã đăng bài viết');
  } catch(e) {
    toast('Lỗi đăng bài: ' + e.message);
  }
}

async function thich_bai(id) {
  const u = nguoi_hien_tai();
  const nhomId = nhom_id_hien_tai();
  if (!nhomId) return;
  try {
    const data = await api_thich_bai(nhomId, id);
    cap_nhat_thich_bai_trong_state(id, data, u);
    render_feed();
  } catch(e) {
    toast('Lỗi: ' + e.message);
  }
}

function dat_trang_thai_gui_binh_luan(baiId, dangGui) {
  const nutGui = document.querySelector(`.drawer-comment-form .nut-gui[onclick="them_binh_luan(${baiId})"]`);
  if (!nutGui) return;
  if (dangGui) {
    nutGui.disabled = true;
    nutGui.dataset.textCu = nutGui.textContent;
    nutGui.textContent = 'Đang gửi...';
  } else {
    nutGui.disabled = false;
    nutGui.textContent = nutGui.dataset.textCu || 'Gửi';
  }
}

async function them_binh_luan(bai_id) {
  const nhomId = nhom_id_hien_tai();
  if (!nhomId) return;
  dong_bo_rich_text(`bl_${bai_id}`);
  const t = lay_du_lieu_binh_luan_tam(bai_id);
  const noi_dung_html = sanitize_html(t.noi_dung_html || chuyen_text_thanh_html(t.noi_dung || ''));
  const noi_dung = lay_text_tu_html(noi_dung_html);
  if (!noi_dung && !t.tep.length && !/<img|<a|<ul|<ol|<p|<br/i.test(noi_dung_html)) return;

  dat_trang_thai_gui_binh_luan(bai_id, true);
  try {
    const bl = await api_them_binh_luan(nhomId, bai_id, { noi_dung, noi_dung_html, tep: t.tep });
    them_binh_luan_vao_state(bai_id, bl, bai_id);
    giao_dien.drawer = { kieu: 'binh_luan', id: bai_id };
    render_feed();
    cap_nhat_drawer_hien_tai();
  } catch(e) {
    toast('Lỗi bình luận: ' + e.message);
    dat_trang_thai_gui_binh_luan(bai_id, false);
  }
}

function bat_dau_sua_bai(id) {
  const b = tim_bai_viet_theo_id(id);
  const u = nguoi_hien_tai();
  if (!b || b.tac_gia !== u?.ten_dang_nhap) return;
  lay_sua_bai_tam(id);
  bat_trang_thai_sua_bai_trong_state(id, true);
  render();
}

function huy_sua_bai(id) {
  bat_trang_thai_sua_bai_trong_state(id, false);
  render();
}

function cap_nhat_sua_bai(id, truong, gia_tri) {
  const t = lay_sua_bai_tam(id);
  t[truong] = gia_tri;
}

async function luu_sua_bai(id) {
  const b = tim_bai_viet_theo_id(id);
  const u = nguoi_hien_tai();
  if (!b || b.tac_gia !== u?.ten_dang_nhap) return;
  dong_bo_rich_text('sua_bai_noi_dung_' + id);
  const t = lay_sua_bai_tam(id);
  const ndh = sanitize_html(t.noi_dung_html || chuyen_text_thanh_html(t.noi_dung || ''));
  const nhomId = nhom_id_hien_tai();
  try {
    const updated = await api_sua_bai_viet(nhomId, id, {
      tieu_de: (t.tieu_de || '').trim(),
      noi_dung: lay_text_tu_html(ndh),
      noi_dung_html: ndh,
      tep_dinh_kem: Array.isArray(t.tep) ? t.tep : [],
    });
    cap_nhat_bai_viet_trong_state(id, updated);
    render();
    toast('Đã cập nhật bài viết');
  } catch(e) {
    toast('Lỗi: ' + e.message);
  }
}

async function xoa_bai(id) {
  const b = tim_bai_viet_theo_id(id);
  const u = nguoi_hien_tai();
  const laTruong = !!u && la_truong_nhom(u.ten_dang_nhap);
  if (!b || (b.tac_gia !== u?.ten_dang_nhap && !laTruong)) return;
  if (!confirm('Xóa bài viết này?')) return;
  const nhomId = nhom_id_hien_tai();
  try {
    await api_xoa_bai_viet(nhomId, id);
    xoa_bai_viet_khoi_state(id);
    render();
    toast('Đã xóa bài viết');
  } catch(e) {
    toast('Lỗi: ' + e.message);
  }
}

function bat_dau_sua_binh_luan(id) {
  const bl = tim_binh_luan_theo_id(id);
  const u = nguoi_hien_tai();
  if (!bl || bl.tac_gia !== u?.ten_dang_nhap) return;
  lay_sua_bl_tam(id);
  bat_trang_thai_sua_binh_luan_trong_state(id, true);
  render();
}

function huy_sua_binh_luan(id) {
  bat_trang_thai_sua_binh_luan_trong_state(id, false);
  render();
}

async function luu_sua_binh_luan(id) {
  const bl = tim_binh_luan_theo_id(id);
  const u = nguoi_hien_tai();
  if (!bl || bl.tac_gia !== u?.ten_dang_nhap) return;
  const t = lay_sua_bl_tam(id);
  const ndh = sanitize_html(t.noi_dung_html || chuyen_text_thanh_html(t.noi_dung || ''));
  const nhomId = nhom_id_hien_tai();
  try {
    const updated = await api_sua_binh_luan(nhomId, bl.bai_id, id, {
      noi_dung: lay_text_tu_html(ndh),
      noi_dung_html: ndh,
      tep: t.tep,
    });
    cap_nhat_binh_luan_trong_state(id, updated);
    render_feed();
    cap_nhat_drawer_hien_tai();
    toast('Đã cập nhật bình luận');
  } catch(e) {
    toast('Lỗi: ' + e.message);
  }
}

async function xoa_binh_luan(id) {
  const bl = tim_binh_luan_theo_id(id);
  const u = nguoi_hien_tai();
  const laTruong = !!u && la_truong_nhom(u.ten_dang_nhap);
  if (!bl || (bl.tac_gia !== u?.ten_dang_nhap && !laTruong)) return;
  if (!confirm('Xóa bình luận này?')) return;
  const nhomId = nhom_id_hien_tai();
  try {
    await api_xoa_binh_luan(nhomId, bl.bai_id, id);
    const blDaXoa = xoa_binh_luan_khoi_state(id);
    render_feed();
    cap_nhat_drawer_hien_tai();
    toast('Đã xóa bình luận');
  } catch(e) {
    toast('Lỗi: ' + e.message);
  }
}
