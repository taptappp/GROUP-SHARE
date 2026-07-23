// Action trả lời bình luận
function toggle_tra_loi_bl(blId) {
  giao_dien.dang_tra_loi_bl[blId] = !giao_dien.dang_tra_loi_bl[blId];
  render();
}

function toggle_task_comment(blId) {
  giao_dien.mo_task_comment[blId] = !giao_dien.mo_task_comment[blId];
  render();
}

async function gui_tra_loi_bl(baiId, parentBlId) {
  const nhomId = nhom_id_hien_tai();
  if (!nhomId) return;
  const editorId = `tra_loi_bl_${parentBlId}`;
  dong_bo_rich_text(editorId);
  const t = lay_du_lieu_binh_luan_tam(`reply_${parentBlId}`);
  const noi_dung_html = sanitize_html(t.noi_dung_html || chuyen_text_thanh_html(t.noi_dung || ''));
  const noi_dung = lay_text_tu_html(noi_dung_html);
  if (!noi_dung && !t.tep.length && !/<img/i.test(noi_dung_html)) return;
  try {
    const bl = await api_them_binh_luan(nhomId, baiId, { noi_dung, noi_dung_html, reply_id: parentBlId, tep: t.tep });
    them_binh_luan_vao_state(baiId, bl, `reply_${parentBlId}`);
    giao_dien.dang_tra_loi_bl[parentBlId] = false;
    render_feed();
    cap_nhat_drawer_hien_tai();
    toast('Đã trả lời bình luận');
  } catch(e) {
    toast('Lỗi: ' + e.message);
  }
}
