// Bo loc - binh luan
/* ── Bình luận filter ── */
function dat_lai_loc_binh_luan() { giao_dien.tim_bl_nguoi_gui='';giao_dien.loc_bl_nguoi_gui=[];giao_dien.mo_bl_loc=false;giao_dien.tab_binh_luan='binh_luan'; }
function co_dinh_kem_binh_luan(bl) { return !!(bl && ((Array.isArray(bl.tep_dinh_kem) && bl.tep_dinh_kem.length) || (Array.isArray(bl.anh_dinh_kem) && bl.anh_dinh_kem.length))); }
function la_log_task(bl) {
  if (!bl) return false;
  if (bl.loai_binh_luan === 'task_update') return true;
  if (bl.trang_thai_task) return true;
  const loai = bl.loai || bl.type || '';
  return ['task_update','task_submission','task_action','nop_task','giao_lai','gia_han'].includes(loai);
}
function la_bai_nop_task(bl) {
  if (!bl) return false;
  const loai = bl.loai || bl.type || '';
  return !!(
    bl.trang_thai_task === 'da_nop' ||
    loai === 'task_submission' ||
    loai === 'nop_task'
  );
}
function la_phan_hoi_task(bl) { return la_bai_nop_task(bl); }
function la_reply_cua_bai_nop_task(bl, bai_id) {
  if (!bl || !bl.reply_id) return false;
  const ds = giao_dien.binh_luan[bai_id || bl.bai_id] || [];
  const cha = ds.find(x => Number(x.id) === Number(bl.reply_id));
  return !!cha && la_log_task(cha);
}
function la_binh_luan_thuong(bl, bai_id = null) { return !!(bl && !la_log_task(bl) && !la_reply_cua_bai_nop_task(bl, bai_id)); }
function la_binh_luan_cap_1(bl, bai_id = null) { return !!(la_binh_luan_thuong(bl, bai_id) && !bl.reply_id); }
function la_reply_binh_luan_thuong(bl, bai_id = null) { return !!(la_binh_luan_thuong(bl, bai_id) && bl.reply_id); }
function la_phan_hoi_he_thong(bl) { return la_log_task(bl) && !la_bai_nop_task(bl); }
function dem_binh_luan_cap_1(bai_id) { return (giao_dien.binh_luan[bai_id] || []).filter(bl => la_binh_luan_thuong(bl, bai_id)).length; }
function dem_binh_luan_thuong(bai_id) { return (giao_dien.binh_luan[bai_id] || []).filter(bl => la_binh_luan_thuong(bl, bai_id)).length; }
function dem_phan_hoi_bai_viet(bai_id) { return (giao_dien.binh_luan[bai_id] || []).filter(la_bai_nop_task).length; }
function dem_binh_luan_trong_bai_nop(bl, bai_id) {
  return (giao_dien.binh_luan[bai_id || bl?.bai_id] || []).filter(r => Number(r.reply_id) === Number(bl?.id) && !la_log_task(r)).length;
}
function chon_tab_binh_luan(tab) { giao_dien.tab_binh_luan = tab === 'phan_hoi' ? 'phan_hoi' : 'binh_luan'; render(); }
function nhan_bl_nguoi_gui_dang_chon() { const ds=Array.isArray(giao_dien.loc_bl_nguoi_gui)?giao_dien.loc_bl_nguoi_gui:[]; if(!ds.length) return 'Tất cả'; return ds.length===1?lay_ten(ds[0])||ds[0]:`${ds.length} người`; }
function toggle_bl_loc(event) { if(event) event.stopPropagation(); giao_dien.mo_bl_loc=!giao_dien.mo_bl_loc; render(); }
function cap_nhat_tim_bl_nguoi_gui(value) { giao_dien.tim_bl_nguoi_gui=value;render();const input=document.getElementById('bl_tim_nguoi_gui');if(input){input.focus();const pos=value.length;if(input.setSelectionRange)input.setSelectionRange(pos,pos);} }
function chon_bl_nguoi_gui(tdl) { if(tdl==='tat_ca'){giao_dien.loc_bl_nguoi_gui=[];render();return;} const h=Array.isArray(giao_dien.loc_bl_nguoi_gui)?[...giao_dien.loc_bl_nguoi_gui]:[]; const co=h.includes(tdl); giao_dien.loc_bl_nguoi_gui=co?h.filter(x=>x!==tdl):[...h,tdl]; render(); }
function lay_binh_luan_hien_thi(bai_id) {
  const ds=Array.isArray(giao_dien.loc_bl_nguoi_gui)?giao_dien.loc_bl_nguoi_gui:[];
  const tab=giao_dien.tab_binh_luan||'binh_luan';
  return (giao_dien.binh_luan[bai_id]||[])
    .filter(bl=>tab==='phan_hoi'?la_bai_nop_task(bl):la_binh_luan_cap_1(bl, bai_id))
    .filter(bl=>!ds.length||ds.includes(bl.tac_gia))
    .sort((a,b)=>new Date(lay_moc_thoi_gian(a)).getTime()-new Date(lay_moc_thoi_gian(b)).getTime()||a.id-b.id);
}
function render_popup_bl_nguoi_gui(bai_id) {
  if(!giao_dien.mo_bl_loc) return '';
  const q=String(giao_dien.tim_bl_nguoi_gui||'').trim().toLowerCase();
  const tab=giao_dien.tab_binh_luan||'binh_luan';
  const dsBL=(giao_dien.binh_luan[bai_id]||[]).filter(bl=>tab==='phan_hoi'?la_bai_nop_task(bl):la_binh_luan_thuong(bl, bai_id));
  const dsTG=[...new Set(dsBL.map(x=>x.tac_gia))];
  const dsHT=dsTG.filter(tdl=>{ if(!q) return true; return (lay_ten(tdl)||tdl).toLowerCase().includes(q)||tdl.toLowerCase().includes(q); });
  const dsChon=Array.isArray(giao_dien.loc_bl_nguoi_gui)?giao_dien.loc_bl_nguoi_gui:[];
  return `<div class="bl-loc-popup" onclick="event.stopPropagation()"><div class="bl-loc-search"><span class="icon-inline">${ICON_TIM_KIEM}</span><input id="bl_tim_nguoi_gui" placeholder="Tìm người gửi" value="${escape_html(giao_dien.tim_bl_nguoi_gui||'')}" oninput="cap_nhat_tim_bl_nguoi_gui(this.value)"/></div><div class="bl-loc-list"><button type="button" class="bl-loc-item ${!dsChon.length?'on':''}" onclick="chon_bl_nguoi_gui('tat_ca')"><span class="bl-loc-item-left"><span class="icon-inline">${ICON_NGUOI}</span><span>Tất cả</span></span><span class="bl-loc-check">${!dsChon.length?'✓':''}</span></button>${dsHT.map(tdl=>`<button type="button" class="bl-loc-item ${dsChon.includes(tdl)?'on':''}" onclick="chon_bl_nguoi_gui('${tdl}')"><span class="bl-loc-item-left"><span class="icon-inline">${ICON_NGUOI}</span><span>${escape_html(lay_ten(tdl)||tdl)}</span></span><span class="bl-loc-check">${dsChon.includes(tdl)?'✓':''}</span></button>`).join('')}${!dsHT.length?'<div class="bl-empty">Không tìm thấy.</div>':''}</div></div>`;
}
