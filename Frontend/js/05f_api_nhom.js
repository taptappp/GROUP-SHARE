// API nhom - khong thao tac DOM/state
function api_tao_nhom(ten, moTa) {
  return apiPost('/nhom', { ten, mo_ta: moTa });
}

function api_cap_nhat_trang_thai_nhom(nhomId, trangThai) {
  return apiPatch(`/nhom/${nhomId}`, { trang_thai: trangThai });
}

function api_roi_nhom(nhomId, tenDangNhapMoi) {
  return apiPost(`/nhom/${nhomId}/roi-nhom`, tenDangNhapMoi ? { ten_dang_nhap_moi: tenDangNhapMoi } : {});
}
