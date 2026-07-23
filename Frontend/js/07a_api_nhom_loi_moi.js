// API thông báo, lời mời và thành viên - không thao tác DOM
function api_doc_het_thong_bao() {
  return apiPatch('/thong-bao/doc-het', {});
}

function api_gui_loi_moi(nhomId, tenDangNhap) {
  return apiPost(`/nhom/${nhomId}/loi-moi`, { nguoi_nhan: tenDangNhap });
}

function api_lay_loi_moi_nhom(nhomId) {
  return apiGet(`/nhom/${nhomId}/loi-moi`);
}

function api_gui_lai_loi_moi(id) {
  return apiPatch(`/nhom/loi-moi/${id}/gui-lai`, {});
}

function api_huy_loi_moi(id) {
  return apiPatch(`/nhom/loi-moi/${id}/huy`, {});
}

function api_phan_hoi_loi_moi(id, hanhDong) {
  return apiPatch(`/nhom/loi-moi/${id}/phan-hoi`, { hanh_dong: hanhDong });
}

function api_duyet_loi_moi(nhomId, loiMoiId, hanhDong) {
  return apiPatch(`/nhom/${nhomId}/loi-moi/${loiMoiId}/duyet`, { hanh_dong: hanhDong });
}

function api_duyet_tat_ca_loi_moi(nhomId) {
  return apiPatch(`/nhom/${nhomId}/loi-moi/duyet-tat-ca/hanh-dong`, {});
}

function api_chuyen_truong_nhom(nhomId, tenDangNhapMoi) {
  return apiPost(`/nhom/${nhomId}/chuyen-truong-nhom`, { ten_dang_nhap_moi: tenDangNhapMoi });
}

function api_xoa_thanh_vien_nhom(nhomId, tenDangNhap) {
  return apiDelete(`/nhom/${nhomId}/thanh-vien/${tenDangNhap}`);
}

function api_tim_nguoi_dung_de_moi(value) {
  return apiGet(`/nguoi-dung/tim-kiem?q=${encodeURIComponent(value)}`);
}
