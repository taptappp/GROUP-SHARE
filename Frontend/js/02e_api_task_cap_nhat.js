// API cập nhật task - không thao tác DOM
function api_cap_nhat_trang_thai_task(nhomId, baiId, payload) {
  return apiPatch(`/nhom/${nhomId}/bai-viet/${baiId}/trang-thai-task`, payload, { timeoutMs: 60000 });
}

function api_giao_lai_task(nhomId, baiId, payload) {
  return apiPost(`/nhom/${nhomId}/bai-viet/${baiId}/giao-lai`, payload, { timeoutMs: 60000 });
}
