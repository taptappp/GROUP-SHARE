// Menu - hanh dong, du lieu tam, nguoi nhan tao
/* ── Action menu ── */
function dang_mo_menu_hanh_dong(loai,id) { return giao_dien.menu_hanh_dong&&giao_dien.menu_hanh_dong.loai===loai&&giao_dien.menu_hanh_dong.id===id; }
function toggle_menu_hanh_dong(loai,id,event) {
  if(event) event.stopPropagation();

  const dangMo = dang_mo_menu_hanh_dong(loai,id);
  giao_dien.menu_hanh_dong = dangMo ? null : { loai, id };

  document.querySelectorAll('.menu-noi-dung').forEach(el => el.classList.remove('mo'));

  if (!dangMo) {
    const wrap = event?.currentTarget?.closest('.hanh-dong-wrap');
    const panel = wrap?.querySelector('.menu-noi-dung');
    if (panel) panel.classList.add('mo');
  }
}
function render_menu_hanh_dong(loai, id, la_tac_gia) {
  const u = nguoi_hien_tai();
  const laTruong = !!u && la_truong_nhom(u.ten_dang_nhap);
  if (!la_tac_gia && !laTruong) return '';
  const sua = loai === 'bai' ? `bat_dau_sua_bai(${id})` : `bat_dau_sua_binh_luan(${id})`;
  const xoa = loai === 'bai' ? `xoa_bai(${id})` : `xoa_binh_luan(${id})`;
  // Tác giả: sửa + xóa; trưởng nhóm (không phải tác giả): chỉ xóa
  const nutSua = la_tac_gia ? `<button type="button" onclick="${sua}">Sửa</button>` : '';
  return `<div class="hanh-dong-wrap" onclick="event.stopPropagation()"><button type="button" class="nut-more" onclick="toggle_menu_hanh_dong('${loai}',${id},event)">${ICON_BA_CHAM}</button><div class="menu-noi-dung ${dang_mo_menu_hanh_dong(loai,id)?'mo':''}">${nutSua}<button type="button" class="danger" onclick="${xoa}">Xóa</button></div></div>`;
}

/* ── Temp data holders ── */
function lay_du_lieu_binh_luan_tam(bai_id) { if(!giao_dien.bl_tam[bai_id]) giao_dien.bl_tam[bai_id]={noi_dung:'',noi_dung_html:'',anh:[],tep:[]}; return giao_dien.bl_tam[bai_id]; }
function lay_sua_bai_tam(id) { const b=giao_dien.bai_viet.find(x=>x.id===id); if(!giao_dien.sua_bai_tam[id]) giao_dien.sua_bai_tam[id]={tieu_de:b.tieu_de||'',noi_dung:b.noi_dung||'',noi_dung_html:lay_noi_dung_html(b),anh:[...(b.anh_dinh_kem||[])],tep:[...(b.tep_dinh_kem||[])]}; return giao_dien.sua_bai_tam[id]; }
function lay_sua_bl_tam(id) {
  const bls = Object.values(giao_dien.binh_luan).flat();
  const bl=bls.find(x=>x.id===id);
  if(!giao_dien.sua_bl_tam[id]) giao_dien.sua_bl_tam[id]={noi_dung:bl?.noi_dung||'',noi_dung_html:lay_noi_dung_html(bl),anh:[...(bl?.anh_dinh_kem||[])],tep:[...(bl?.tep_dinh_kem||[])]};
  return giao_dien.sua_bl_tam[id];
}
function dat_lai_nhap_tao() { giao_dien.tao_nhap={tieu_de:'',noi_dung:'',noi_dung_html:'',nguoi_nhan:['toan_nhom'],deadline:'',tim_nguoi_nhan:''}; }
function nhan_nguoi_nhan_tao() { const ds=Array.isArray(giao_dien.tao_nhap.nguoi_nhan)?giao_dien.tao_nhap.nguoi_nhan:['toan_nhom']; if(ds.includes('toan_nhom')) return 'Toàn nhóm'; if(ds.length===1) return lay_ten(ds[0]); return `${ds.length} thành viên`; }
function toggle_nguoi_nhan_tao(value) { const h=Array.isArray(giao_dien.tao_nhap.nguoi_nhan)?[...giao_dien.tao_nhap.nguoi_nhan]:['toan_nhom']; if(value==='toan_nhom'){giao_dien.tao_nhap.nguoi_nhan=['toan_nhom'];render_form_tao();return;} const bl=h.filter(x=>x!=='toan_nhom'); const co=bl.includes(value); const moi=co?bl.filter(x=>x!==value):[...bl,value]; giao_dien.tao_nhap.nguoi_nhan=moi.length?moi:['toan_nhom']; render_form_tao(); }
function toggle_menu_tao_nguoi_nhan(event) { if(event) event.stopPropagation(); giao_dien.menu_tao_nguoi_nhan=!giao_dien.menu_tao_nguoi_nhan; render_form_tao(); }
function cap_nhat_nhap_tao(truong,gia_tri) { giao_dien.tao_nhap[truong]=gia_tri; }
function cap_nhat_tim_nguoi_nhan_tao(value) { giao_dien.tao_nhap.tim_nguoi_nhan=value; render_form_tao(); const input=document.getElementById('tao_tim_nguoi_nhan'); if(input){input.focus();const pos=value.length;if(input.setSelectionRange) input.setSelectionRange(pos,pos);} }

function render_popup_tao_nguoi_nhan() {
  if(!giao_dien.menu_tao_nguoi_nhan) return '';
  const ds=ds_thanh_vien_hien_tai().filter(t=>t.trang_thai==='dang_hoat_dong').map(t=>t.ten_dang_nhap);
  const daChon=Array.isArray(giao_dien.tao_nhap.nguoi_nhan)?giao_dien.tao_nhap.nguoi_nhan:['toan_nhom'];
  const q=String(giao_dien.tao_nhap.tim_nguoi_nhan||'').trim().toLowerCase();
  const dsHT=ds.filter(tdl=>{ if(!q) return true; return lay_ten(tdl).toLowerCase().includes(q)||tdl.toLowerCase().includes(q); });
  return `<div class="loc-popup" onclick="event.stopPropagation()"><div class="loc-popup-title">Chọn người nhận</div><div class="tao-loc-search"><span class="icon-inline">${ICON_TIM_KIEM}</span><input id="tao_tim_nguoi_nhan" placeholder="Tìm thành viên" value="${escape_html(giao_dien.tao_nhap.tim_nguoi_nhan||'')}" oninput="cap_nhat_tim_nguoi_nhan_tao(this.value)"/></div><div class="loc-popup-list"><button type="button" class="loc-popup-btn ${daChon.includes('toan_nhom')?'on':''}" onclick="toggle_nguoi_nhan_tao('toan_nhom')"><span>Toàn nhóm</span></button>${dsHT.map(tdl=>`<button type="button" class="loc-popup-btn ${daChon.includes(tdl)?'on':''}" onclick="toggle_nguoi_nhan_tao('${tdl}')"><span>${escape_html(lay_ten(tdl))}</span></button>`).join('')}${!dsHT.length?'<div class="nguoi-nhan-empty">Không tìm thấy thành viên.</div>':''}</div></div>`;
}
function render_chon_nguoi_nhan_tao() { return `<div class="tao-loc-wrap"><div class="loc-item"><button type="button" class="loc-trigger" style="width:100%" onclick="toggle_menu_tao_nguoi_nhan(event)"><span class="tao-loc-trigger-text"><span class="icon-inline">${ICON_NGUOI}</span><span>${escape_html(nhan_nguoi_nhan_tao())}</span></span><span class="icon-inline">${ICON_CHEVRON}</span></button>${render_popup_tao_nguoi_nhan()}</div></div>`; }
