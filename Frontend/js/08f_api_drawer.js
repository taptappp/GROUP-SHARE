// API phuc vu drawer - khong thao tac DOM/state
function api_drawer_lay_thong_bao() {
  return apiGet('/thong-bao');
}

function api_drawer_lay_loi_moi_nhan() {
  return apiGet('/nhom/loi-moi/cua-toi');
}

function api_drawer_lay_loi_moi_gui(nhomId) {
  return apiGet(`/nhom/${nhomId}/loi-moi`).catch(() => []);
}
