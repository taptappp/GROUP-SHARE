// API bài viết và bình luận - không thao tác DOM
function api_tao_bai_viet(nhomId, payload) {
  return apiPost(`/nhom/${nhomId}/bai-viet`, payload);
}

function api_thich_bai(nhomId, baiId) {
  return apiPost(`/nhom/${nhomId}/bai-viet/${baiId}/thich`, {});
}

function api_them_binh_luan(nhomId, baiId, payload) {
  return apiPost(`/nhom/${nhomId}/bai-viet/${baiId}/binh-luan`, payload);
}

function api_sua_bai_viet(nhomId, baiId, payload) {
  return apiPatch(`/nhom/${nhomId}/bai-viet/${baiId}`, payload);
}

function api_xoa_bai_viet(nhomId, baiId) {
  return apiDelete(`/nhom/${nhomId}/bai-viet/${baiId}`);
}

function api_sua_binh_luan(nhomId, baiId, binhLuanId, payload) {
  return apiPatch(`/nhom/${nhomId}/bai-viet/${baiId}/binh-luan/${binhLuanId}`, payload);
}

function api_xoa_binh_luan(nhomId, baiId, binhLuanId) {
  return apiDelete(`/nhom/${nhomId}/bai-viet/${baiId}/binh-luan/${binhLuanId}`);
}
