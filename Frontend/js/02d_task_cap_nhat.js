// Action cập nhật task - điều phối DOM tối thiểu, API, state và render
async function cap_nhat_task_sau_api(baiId, baiMoi, nhomId) {
  if (baiMoi && typeof baiMoi === 'object' && baiMoi.id) {
    cap_nhat_bai_viet_trong_state(baiId, baiMoi);
  }
  danh_dau_cap_nhat_cuc_bo();
  if (typeof danh_dau_thong_ke_can_tinh_lai === 'function') danh_dau_thong_ke_can_tinh_lai();
  if (typeof len_lich_tinh_thong_ke_nen === 'function') len_lich_tinh_thong_ke_nen(800);
  render_feed();

  // Không chặn phản hồi nút chỉ để tải lại drawer bình luận/phản hồi.
  if (giao_dien.drawer?.kieu === 'binh_luan' && Number(giao_dien.drawer.id) === Number(baiId)) {
    tai_binh_luan(baiId)
      .then(() => cap_nhat_drawer_hien_tai())
      .catch(e => console.error('Lỗi refresh drawer sau cập nhật task:', e));
  } else if (giao_dien.drawer) {
    cap_nhat_drawer_hien_tai();
  }
}

async function nop_task_voi_file(baiId, nhomId = giao_dien.nhom_hien_tai) {
  try {
    const ghiChu = lay_ghi_chu_nop_task();
    const tep = await Promise.all(lay_files_nop_task().map(doc_file));
    return cap_nhat_task(baiId, 'da_nop', ghiChu, tep, nhomId);
  } catch (e) {
    console.error('Lỗi đọc tệp nộp task:', e);
    toast(e.message || 'Không đọc được tệp nộp task');
  }
}

async function cap_nhat_task(baiId, trangThai, ghiChu = '', tep = [], nhomId = giao_dien.nhom_hien_tai, nguoiDuyetTask = null, yeuCauTatCa = false) {
  nhomId = Number(nhomId || giao_dien.nhom_hien_tai);
  const key = `task_${baiId}_${trangThai}_${nguoiDuyetTask || 'all'}`;
  if (!khoa_xu_ly(key)) return;
  render_feed();
  try {
    const duLieuGui = { trang_thai: trangThai, ghi_chu: ghiChu, tep };
    if (nguoiDuyetTask) duLieuGui.nguoi_duyet_task = nguoiDuyetTask;
    if (yeuCauTatCa) duLieuGui.yeu_cau_nop_lai_tat_ca = true;
    const baiMoi = await api_cap_nhat_trang_thai_task(nhomId, baiId, duLieuGui);
    dong_modal_cap_nhat_task();
    await cap_nhat_task_sau_api(baiId, baiMoi, nhomId);
    toast(trangThai === 'dang_lam' && nguoiDuyetTask ? 'Đã yêu cầu nộp lại' : 'Đã cập nhật trạng thái task');
  } catch(e) {
    console.error('Lỗi cập nhật trạng thái task:', e);
    toast(e.message || 'Lỗi kết nối');
  } finally {
    mo_khoa_xu_ly(key);
    render_feed();
  }
}


function co_nguoi_da_duyet_trong_thao_tac_task(baiId, dsNguoi) {
  const b = (giao_dien.bai_viet || []).find(x => Number(x.id) === Number(baiId));
  if (!b || !Array.isArray(dsNguoi) || !dsNguoi.length) return false;
  const rows = typeof danh_sach_trang_thai_ca_nhan_hieu_luc === 'function'
    ? danh_sach_trang_thai_ca_nhan_hieu_luc(b)
    : (Array.isArray(b.trang_thai_ca_nhan) ? b.trang_thai_ca_nhan : []);
  return rows.some(row => dsNguoi.includes(row.ten_dang_nhap || row.nguoi_nhan || row.username || '') && row.trang_thai === 'hoan_thanh');
}

async function xac_nhan_giao_lai(baiId, nhomId = giao_dien.nhom_hien_tai) {
  nhomId = Number(nhomId || giao_dien.nhom_hien_tai);
  const { du_lieu: d, ly_do } = lay_du_lieu_giao_lai_tu_dom();
  const checked = Array.isArray(d.nguoi_nhan) ? d.nguoi_nhan : [];
  const nguoiApDung = Array.isArray(d.nguoi_ap_dung) ? d.nguoi_ap_dung : [];
  const kieu = d.kieu_giao_lai === 'gia_han' ? 'gia_han' : 'giao_lai';
  const phamVi = kieu === 'gia_han' && d.pham_vi === 'toan_task' ? 'toan_task' : 'ca_nhan';

  if (phamVi === 'ca_nhan' && nguoiApDung.length === 0) return toast('Chọn người cần xử lý');
  if (kieu === 'giao_lai' && checked.length === 0) return toast('Chọn ít nhất một người nhận mới');
  if (kieu === 'gia_han' && !d.deadline) return toast('Chọn deadline mới để gia hạn');
  if (phamVi === 'ca_nhan' && co_nguoi_da_duyet_trong_thao_tac_task(baiId, nguoiApDung)) {
    const ok = window.confirm('Người được chọn đã được duyệt. Tiếp tục thao tác có thể ảnh hưởng kết quả đã duyệt của người này. Bạn có chắc muốn tiếp tục?');
    if (!ok) return;
  }

  const key = `giao_lai_${baiId}`;
  if (!khoa_xu_ly(key)) return;
  render_modal_giao_lai();
  try {
    const baiMoi = await api_giao_lai_task(nhomId, baiId, {
      kieu_giao_lai: kieu,
      pham_vi: phamVi,
      nguoi_ap_dung: nguoiApDung,
      nguoi_nhan_moi: checked,
      deadline_moi: d.deadline || '',
      ly_do,
    });
    dong_modal_giao_lai();
    await cap_nhat_task_sau_api(baiId, baiMoi, nhomId);
    toast(kieu === 'gia_han' ? 'Đã gia hạn deadline' : 'Đã giao lại task thành công');
  } catch(e) {
    console.error('Lỗi gia hạn/giao lại task:', e);
    toast(e.message || 'Lỗi kết nối');
  } finally {
    mo_khoa_xu_ly(key);
  }
}
