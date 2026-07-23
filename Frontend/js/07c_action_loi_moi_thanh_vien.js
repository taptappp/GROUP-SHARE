// Action lời mời và thành viên
async function gui_loi_moi(tdl) {
  const nhomId = nhom_id_hien_tai();
  if (!nhomId) return toast('Bạn cần vào một nhóm trước');
  try {
    await api_gui_loi_moi(nhomId, tdl);
    giao_dien.loi_moi_gui = await api_lay_loi_moi_nhom(nhomId);
    giao_dien.loi_moi_tab = 'gui_di';
    mo_drawer('loi_moi');
    toast('Đã gửi lời mời');
  } catch(e) {
    toast(e.message);
  }
}

async function gui_lai_loi_moi(id) {
  try {
    await api_gui_lai_loi_moi(id);
    const lm = giao_dien.loi_moi_gui.find(x => x.id === id);
    if (lm) lm.trang_thai = 'cho_phan_hoi';
    mo_drawer('loi_moi');
    toast('Đã gửi lại lời mời');
  } catch(e) {
    toast(e.message);
  }
}

async function huy_loi_moi(id) {
  const lm = giao_dien.loi_moi_gui.find(x => x.id === id);
  if (!lm) return;
  if (!confirm(`Hủy lời mời gửi cho ${lay_ten(lm.nguoi_nhan) || lm.nguoi_nhan}?`)) return;
  try {
    await api_huy_loi_moi(id);
    lm.trang_thai = 'da_huy';
    mo_drawer('loi_moi');
    toast('Đã hủy lời mời');
  } catch(e) {
    toast(e.message);
  }
}

async function phan_hoi_loi_moi(id, hanh_dong) {
  const lm = giao_dien.loi_moi_nhan.find(x => x.id === id);
  if (!lm) return;
  try {
    await api_phan_hoi_loi_moi(id, hanh_dong);
    giao_dien.loi_moi_nhan = giao_dien.loi_moi_nhan.filter(x => x.id !== id);

    if (hanh_dong === 'chap_nhan') {
      if (lm.can_duyet) {
        render_shell_key = '';
        render();
        toast('Đã chấp nhận. Đang chờ trưởng nhóm duyệt.');
      } else {
        giao_dien.nhoms = await apiGet('/nhom');
        const nhomMoiId = Number(lm.nhom_id) || Number(giao_dien.nhoms[0]?.id) || null;
        if (nhomMoiId) {
          giao_dien.drawer = null;
          await chon_nhom_api(nhomMoiId, false);
          dam_bao_realtime_cho_nhom_hien_tai();
        }
        render_shell_key = '';
        render();
        toast('Đã tham gia nhóm');
      }
    } else {
      render_shell_key = '';
      render();
      toast('Đã từ chối lời mời');
    }
  } catch(e) {
    toast(e.message);
  }
}

function trang_thai_loi_moi(v) {
  return { cho_phan_hoi: 'Chờ phản hồi', chap_nhan: 'Đã chấp nhận', tu_choi: 'Đã từ chối', da_huy: 'Đã hủy', cho_duyet: 'Chờ duyệt', bi_tu_choi: 'Bị từ chối' }[v] || v;
}

async function duyet_loi_moi(loiMoiId, hanh_dong) {
  const nhomId = nhom_id_hien_tai();
  if (!nhomId) return;
  try {
    await api_duyet_loi_moi(nhomId, loiMoiId, hanh_dong);
    giao_dien.loi_moi_gui = giao_dien.loi_moi_gui.filter(x => x.id !== loiMoiId);
    if (hanh_dong === 'chap_nhan') {
      try { giao_dien.thanh_vien_hien_tai = await apiGet(`/nhom/${nhomId}/thanh-vien`); } catch(e2) {}
    }
    render();
    toast(hanh_dong === 'chap_nhan' ? 'Đã duyệt, thành viên mới đã vào nhóm' : 'Đã từ chối');
  } catch(e) {
    toast('Lỗi: ' + e.message);
  }
}

async function duyet_tat_ca_loi_moi() {
  const nhomId = nhom_id_hien_tai();
  if (!nhomId) return;
  if (!confirm('Duyệt tất cả lời mời đang chờ?')) return;
  try {
    const data = await api_duyet_tat_ca_loi_moi(nhomId);
    giao_dien.loi_moi_gui = giao_dien.loi_moi_gui.filter(lm => lm.trang_thai !== 'cho_duyet');
    try { giao_dien.thanh_vien_hien_tai = await apiGet(`/nhom/${nhomId}/thanh-vien`); } catch(e2) {}
    render();
    toast(data.thong_bao || 'Đã duyệt tất cả');
  } catch(e) {
    toast('Lỗi: ' + e.message);
  }
}

async function nhuong_quyen_truong_nhom(tdl) {
  const u = nguoi_hien_tai();
  const nhomId = nhom_id_hien_tai();
  if (!u || !nhomId || !la_truong_nhom(u.ten_dang_nhap) || tdl === u.ten_dang_nhap) return;
  if (!confirm(`Nhượng quyền trưởng nhóm cho ${lay_ten(tdl)}?`)) return;
  try {
    await api_chuyen_truong_nhom(nhomId, tdl);
    await tai_du_lieu_nhom(nhomId);
    mo_drawer('thanh_vien');
    toast('Đã nhượng quyền trưởng nhóm');
  } catch(e) {
    toast('Lỗi: ' + e.message);
  }
}

async function xoa_thanh_vien_khoi_nhom(tdl) {
  const u = nguoi_hien_tai();
  if (!u || !la_truong_nhom(u.ten_dang_nhap)) return;
  const nhomId = nhom_id_hien_tai();
  const ten = lay_ten(tdl) || tdl;
  if (!confirm(`Xóa ${ten} khỏi nhóm?`)) return;
  try {
    await api_xoa_thanh_vien_nhom(nhomId, tdl);
    await tai_du_lieu_nhom(nhomId);
    mo_drawer('thanh_vien');
    toast('Đã xóa thành viên');
  } catch(e) {
    toast('Lỗi: ' + e.message);
  }
}

function cap_nhat_tim_thanh_vien(value) {
  giao_dien.tim_thanh_vien = value;
  if (giao_dien.drawer?.kieu === 'thanh_vien') mo_drawer('thanh_vien');
}

function chon_tab_loi_moi(tab) {
  giao_dien.loi_moi_tab = tab;
  if (giao_dien.drawer?.kieu === 'loi_moi') mo_drawer('loi_moi');
  else render();
}
