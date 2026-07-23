// Realtime stream - chi quan ly EventSource va reconnect
function dung_realtime_nhom() {
  if (reconnect_realtime_timer) {
    clearTimeout(reconnect_realtime_timer);
    reconnect_realtime_timer = null;
  }
  if (realtime_dong_bo_timer) {
    clearTimeout(realtime_dong_bo_timer);
    realtime_dong_bo_timer = null;
  }
  if (realtime_stream) {
    realtime_stream.close();
    realtime_stream = null;
  }
  realtime_group_id = null;
}

function hen_noi_lai_realtime(nhomId) {
  if (reconnect_realtime_timer || !nhomId || !lay_token()) return;
  reconnect_realtime_timer = setTimeout(() => {
    reconnect_realtime_timer = null;
    bat_dau_realtime_nhom(nhomId);
  }, 3000);
}

function hen_dong_bo_realtime() {
  if (realtime_dong_bo_timer) return;
  realtime_dong_bo_timer = setTimeout(() => {
    realtime_dong_bo_timer = null;
    dong_bo_du_lieu_nen();
  }, 700);
}

function tao_url_realtime_nhom(nhomId, token) {
  return `${API_BASE}/realtime/stream?nhom_id=${encodeURIComponent(nhomId)}&token=${encodeURIComponent(token)}`;
}

function bat_dau_realtime_nhom(nhomId) {
  const token = lay_token();
  if (!nhomId || !token) return;
  if (realtime_group_id === nhomId && realtime_stream) return;

  dung_realtime_nhom();
  realtime_group_id = nhomId;

  const stream = new EventSource(tao_url_realtime_nhom(nhomId, token));
  realtime_stream = stream;

  stream.addEventListener('group_updated', () => {
    hen_dong_bo_realtime();
  });

  stream.onerror = () => {
    if (realtime_stream === stream) {
      dung_realtime_nhom();
      hen_noi_lai_realtime(nhomId);
    }
  };
}

function dam_bao_realtime_cho_nhom_hien_tai() {
  const nhomId = nhom_id_hien_tai();
  if (nhomId) bat_dau_realtime_nhom(nhomId);
  else dung_realtime_nhom();
}
