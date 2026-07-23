// API tai du lieu - khong thao tac DOM
function api_lay_danh_sach_nhom() {
  return apiGet('/nhom');
}

function api_lay_du_lieu_phu_ban_dau() {
  return Promise.allSettled([
    apiGet('/thong-bao'),
    apiGet('/nhom/loi-moi/cua-toi'),
  ]).then(([tb, lm]) => ({
    thongBao: tb.status === 'fulfilled' && Array.isArray(tb.value) ? tb.value : [],
    loiMoiNhan: lm.status === 'fulfilled' && Array.isArray(lm.value) ? lm.value : [],
    loiThongBao: tb.status === 'rejected' ? tb.reason : null,
    loiLoiMoiNhan: lm.status === 'rejected' ? lm.reason : null,
  }));
}

function api_lay_du_lieu_ban_dau() {
  return Promise.all([
    api_lay_danh_sach_nhom(),
    apiGet('/thong-bao'),
    apiGet('/nhom/loi-moi/cua-toi'),
  ]);
}

function api_lay_du_lieu_nhom_chinh(nhomId) {
  return Promise.all([
    apiGet(`/nhom/${nhomId}`),
    apiGet(`/nhom/${nhomId}/bai-viet`),
  ]);
}

function api_lay_loi_moi_gui_nhom(nhomId) {
  return apiGet(`/nhom/${nhomId}/loi-moi`);
}

async function api_lay_du_lieu_nhom(nhomId) {
  const [chinh, loiMoi] = await Promise.all([
    api_lay_du_lieu_nhom_chinh(nhomId),
    api_lay_loi_moi_gui_nhom(nhomId).catch(e => {
      console.error('Lỗi tải lời mời gửi của nhóm:', e);
      return [];
    }),
  ]);
  return [chinh[0], chinh[1], loiMoi];
}

function api_lay_binh_luan_bai_viet(nhomId, baiId) {
  return apiGet(`/nhom/${nhomId}/bai-viet/${baiId}/binh-luan`);
}
