// Action nhom - modal tao nhom, luu tru, roi nhom
function mo_modal_tao_nhom() {
  dat_lai_tao_nhom();
  hien_modal_tao_nhom();
  render_form_tao_nhom();
}

function dong_modal_tao_nhom(force = false) {
  if (!force && co_du_lieu_tao_nhom() && !confirm('Bạn có thông tin nhóm chưa lưu. Đóng sẽ mất dữ liệu.')) return;
  dat_lai_tao_nhom();
  an_modal_tao_nhom();
}

async function luu_nhom_moi() {
  const { ten, mo_ta } = lay_du_lieu_tao_nhom();
  if (!ten) return toast('Vui lòng nhập tên nhóm');
  try {
    const nhomMoi = await api_tao_nhom(ten, mo_ta);
    them_nhom_moi_vao_state(nhomMoi);
    dong_modal_tao_nhom(true);
    await chon_nhom_api(nhomMoi.id);
    toast('Đã tạo nhóm mới');
  } catch(e) {
    toast('Lỗi tạo nhóm: ' + e.message);
  }
}

function tao_nhom_moi() {
  mo_modal_tao_nhom();
}

async function chuyen_trang_thai_luu_tru() {
  const nhom = nhom_hien_tai();
  if (!nhom) return;
  const trangThaiMoi = nhom.trang_thai === 'dang_hoat_dong' ? 'luu_tru' : 'dang_hoat_dong';
  try {
    const updated = await api_cap_nhat_trang_thai_nhom(nhom.id, trangThaiMoi);
    cap_nhat_state_nhom_sau_luu_tru(updated);
    render();
    toast(trangThaiMoi === 'luu_tru' ? 'Đã lưu trữ nhóm' : 'Đã mở lại nhóm');
  } catch(e) {
    toast('Lỗi: ' + e.message);
  }
}

function chon_truong_nhom_moi_khi_roi(tv, nhom) {
  if (tv.vai_tro !== 'truong_nhom') {
    return confirm(`Rời nhóm "${nhom.ten}"?`) ? undefined : null;
  }

  const tvKhac = lay_thanh_vien_khac_dang_hoat_dong(tv.ten_dang_nhap);
  if (!tvKhac.length) {
    return confirm(`Rời nhóm "${nhom.ten}"? Nhóm sẽ bị xóa vì không còn thành viên.`) ? undefined : null;
  }

  const chon = prompt(`Bạn đang là trưởng nhóm. Nhập tên đăng nhập người nhận quyền:\n${goi_y_chon_truong_nhom_moi(tvKhac)}`, tvKhac[0].ten_dang_nhap);
  if (chon === null) return null;
  const tenDangNhapMoi = String(chon).trim();
  if (!tvKhac.some(x => x.ten_dang_nhap === tenDangNhapMoi)) {
    toast('Tên đăng nhập không hợp lệ');
    return null;
  }
  return confirm(`Rời nhóm "${nhom.ten}"?`) ? tenDangNhapMoi : null;
}

async function roi_nhom_hien_tai() {
  const gid = nhom_id_hien_tai();
  const nhom = nhom_hien_tai();
  if (!nguoi_hien_tai() || !gid || !nhom) return toast('Bạn chưa ở trong nhóm nào');

  const tv = lay_thanh_vien_cua_minh_trong_nhom();
  if (!tv) return toast('Bạn chưa ở trong nhóm này');

  const tenDangNhapMoi = chon_truong_nhom_moi_khi_roi(tv, nhom);
  if (tenDangNhapMoi === null) return;

  try {
    await api_roi_nhom(gid, tenDangNhapMoi);
    xoa_nhom_hien_tai_khoi_state(gid);
    if (giao_dien.nhoms.length) {
      await chon_nhom_api(giao_dien.nhoms[0].id);
    } else {
      render();
    }
    toast('Đã rời nhóm');
  } catch(e) {
    toast('Lỗi: ' + e.message);
  }
}
