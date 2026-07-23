// Render popup lượt xem - không gọi API
function render_popup_xem(baiId) {
  const b = giao_dien.bai_viet.find(x => x.id === baiId);
  if (!b || giao_dien.mo_popup_xem !== baiId) return '';
  const ds = Array.isArray(b.da_xem) ? b.da_xem : [];
  return `<div class="popup-xem" onclick="event.stopPropagation()">
    <div class="popup-xem-title">Đã xem (${ds.length})</div>
    ${ds.length ? ds.map(tdl => `<div class="popup-xem-item"><div class="avatar" style="width:24px;height:24px;font-size:9px">${avatar_chu(lay_ten(tdl) || tdl)}</div><span>${escape_html(lay_ten(tdl) || tdl)}</span></div>`).join('') : '<div class="mini" style="padding:4px 0">Chưa ai xem</div>'}
  </div>`;
}
