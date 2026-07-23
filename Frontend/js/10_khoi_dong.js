/* ═══════════════════════════════════════════════
   GLOBAL CLICK HANDLER
═══════════════════════════════════════════════ */
document.addEventListener('click', (e) => {
  if(giao_dien.menu_hanh_dong && !e.target.closest('.hanh-dong-wrap')){
    giao_dien.menu_hanh_dong = null;
    document.querySelectorAll('.menu-noi-dung').forEach(el => el.classList.remove('mo'));
  }
  if(giao_dien.menu_tep && !e.target.closest('.tep-menu-wrap')){
    giao_dien.menu_tep = null;
    document.querySelectorAll('.tep-menu-panel').forEach(el => el.classList.remove('mo'));
  }
  if(giao_dien.menu_tao_nguoi_nhan && !e.target.closest('.tao-loc-wrap')){
    giao_dien.menu_tao_nguoi_nhan = false;
    const f=document.getElementById('form_tao');
    if(f&&document.getElementById('modal_tao')?.classList.contains('mo')) render_form_tao();
  }
  if(giao_dien.menu_loc && !e.target.closest('.loc-item')){
    giao_dien.menu_loc = null;
    giao_dien.mo_goi_y_ngay = false;
    render();
  }
  if(giao_dien.mo_bl_loc && !e.target.closest('.bl-loc-wrap')){
    giao_dien.mo_bl_loc = false;
    render();
  }
  if(giao_dien.mo_popup_xem && !e.target.closest('.tt-xem-wrap')){
    giao_dien.mo_popup_xem = null;
    render_feed();
  }
  if(giao_dien.mention.mo && !e.target.closest('.rt-wrap')){
    giao_dien.mention={mo:false,editorId:null,query:'',items:[],index:0};
    document.querySelectorAll('.mention-popup.mo').forEach(p=>p.classList.remove('mo'));
  }
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') dong_preview_tep();
});
document.addEventListener('click', (e) => {
  const chip=e.target.closest('.rt-editor .mention-chip');
  if(chip){ e.preventDefault();e.stopPropagation(); const editor=chip.closest('.rt-editor'); chip.remove(); if(editor){editor.focus();dong_bo_rich_text(editor.id);luu_selection_editor(editor.id);} return; }
  const img=e.target.closest('.noi-dung-bai img,.bl-nd img'); if(img) mo_xem_anh(img.src);
});

function toast(noi_dung) { const w=document.getElementById('toast_wrap'); if(!w) return; const d=document.createElement('div'); d.className='toast'; d.textContent=noi_dung; w.appendChild(d); setTimeout(()=>d.remove(),2400); }

/* ═══════════════════════════════════════════════
   KHỞI ĐỘNG
═══════════════════════════════════════════════ */
(async function init() {
  const u = nguoi_hien_tai();
  const token = lay_token();

  // Có user cũ nhưng không còn token thì không render layout chính bằng cache nữa.
  if (u && !token) {
    xoa_phien();
    render_shell_key = '';
    da_hydrate_cache = false;
    render();
    return;
  }

  if (u && token) {
    // Cache tên người dùng hiện tại
    giao_dien.nguoi_dung_cache[u.ten_dang_nhap] = u.ho_ten;
    await tai_du_lieu_ban_dau();
    if (lay_token()) dam_bao_realtime_cho_nhom_hien_tai();
  } else {
    render();
  }
})();
