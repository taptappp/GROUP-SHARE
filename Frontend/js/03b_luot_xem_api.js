// API lượt xem - không thao tác DOM
function api_danh_dau_da_xem(nhomId, baiId) {
  return apiPost(`/nhom/${nhomId}/bai-viet/${baiId}/xem`, {});
}
