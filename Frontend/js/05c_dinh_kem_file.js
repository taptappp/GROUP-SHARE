// File - dinh kem va preview nho
/* ── File helpers ── */
const MAX_UPLOAD_CLIENT_BYTES = 8 * 1024 * 1024;
async function doc_file(file) {
  if (file && file.size > MAX_UPLOAD_CLIENT_BYTES) {
    throw new Error(`Tệp "${file.name}" quá lớn. Vui lòng chọn tệp dưới 8MB.`);
  }
  return new Promise((res,rej)=>{ const r=new FileReader(); r.onload=()=>res({ten:file.name,loai:file.type,kich_thuoc:file.size,du_lieu:r.result}); r.onerror=rej; r.readAsDataURL(file); });
}
function nhan_dinh_kem(loai,ten) { return `${loai==='anh'?'Ảnh':'Tệp'} · ${escape_html(ten)}`; }

function dang_mo_menu_tep(key) { return giao_dien.menu_tep===key; }
function toggle_menu_tep(key,event) {
  if(event) event.stopPropagation();

  const dangMo = dang_mo_menu_tep(key);
  giao_dien.menu_tep = dangMo ? null : key;

  document.querySelectorAll('.tep-menu-panel').forEach(el => el.classList.remove('mo'));

  if (!dangMo) {
    const wrap = event?.currentTarget?.closest('.tep-menu-wrap');
    const panel = wrap?.querySelector('.tep-menu-panel');
    if (panel) panel.classList.add('mo');
  }
}

function dong_menu_tep() {
  if(!giao_dien.menu_tep) return;
  giao_dien.menu_tep = null;
  document.querySelectorAll('.tep-menu-panel').forEach(el => el.classList.remove('mo'));
}
function render_menu_tep(key,buttons,className='') { return `<div class="tep-menu-wrap ${className}" onclick="event.stopPropagation()"><button type="button" class="tep-menu-btn" onclick="toggle_menu_tep('${key}',event)">${ICON_BA_CHAM}</button><div class="tep-menu-panel ${dang_mo_menu_tep(key)?'mo':''}">${buttons}</div></div>`; }
function render_nut_menu_tep(icon,action,label) { return `<button type="button" class="tep-icon-btn" title="${label}" aria-label="${label}" onclick="${action}">${icon}</button>`; }
function render_preview_file_item(file,loai,removeOnclick,key) {
  const src = render_src_tep(file);
  const ten = file.ten || file.ten_file || 'Tệp';
  const mime = file.loai || file.mime_type || file.type || '';
  const xemAction = action_xem_tep(file, ten, mime);
  const taiAction = action_tai_tep(file, ten);
  const buttons=[render_nut_menu_tep(ICON_XEM,xemAction,'Xem trước'),render_nut_menu_tep(ICON_TAI_XUONG,taiAction,'Tải xuống'),render_nut_menu_tep(ICON_XOA,removeOnclick,'Xóa')].join('');
  if(loai==='anh') {
    const preview = src
      ? `<img src="${escape_html(src)}" alt="${escape_html(ten)}" onclick="${xemAction}"/>`
      : `<button type="button" class="anh-item anh-placeholder" onclick="${xemAction}" title="Xem trước">${ICON_ANH}</button>`;
    return `<div class="anh-item">${preview}${render_menu_tep(key,buttons,'anh-menu')}<div class="anh-caption">${escape_html(ten)}</div></div>`;
  }
  return `<div class="preview-file"><div class="preview-file-info"><span class="preview-file-name">${nhan_dinh_kem(loai,ten)}</span><small class="mini">${dinh_dang_kich_thuoc(file.kich_thuoc||file.size||0)}</small></div>${render_menu_tep(key,buttons)}</div>`;
}
function render_src_tep(file) {
  return file?.du_lieu || file?.url || '';
}
function action_xem_tep(file, ten, mime) {
  const src = render_src_tep(file);
  if (src) return `dong_menu_tep();mo_preview_tep('${escape_attr_js(src)}','${escape_attr_js(ten)}','${escape_attr_js(mime)}')`;
  if (file?.id) return `dong_menu_tep();mo_preview_tep_theo_id(${Number(file.id)},'${escape_attr_js(ten)}','${escape_attr_js(mime)}')`;
  return `toast('Không có dữ liệu tệp để xem')`;
}
function action_tai_tep(file, ten) {
  const src = render_src_tep(file);
  if (src) return `dong_menu_tep();tai_tep('${escape_attr_js(src)}','${escape_attr_js(ten)}')`;
  if (file?.id) return `dong_menu_tep();tai_tep_theo_id(${Number(file.id)},'${escape_attr_js(ten)}')`;
  return `toast('Không có dữ liệu tệp để tải')`;
}
function render_dinh_kem(anh=[],tep=[],nhanKey='dk') {
  const soAnh = Array.isArray(anh) ? anh.length : 0;
  const khu_anh = soAnh ? `<div class="anh-list anh-list-${Math.min(soAnh,4)}">${anh.map((a,i)=>{
    const key=`${nhanKey}_anh_${i}`;
    const src=render_src_tep(a);
    const ten=a.ten||a.ten_file||'Ảnh';
    const mime=a.loai||a.mime_type||a.type||'image';
    const xemAction=action_xem_tep(a,ten,mime);
    const taiAction=action_tai_tep(a,ten);
    const buttons=[render_nut_menu_tep(ICON_XEM,xemAction,'Xem trước'),render_nut_menu_tep(ICON_TAI_XUONG,taiAction,'Tải xuống')].join('');
    const preview = src
      ? `<img src="${escape_html(src)}" alt="${escape_html(ten)}" onclick="${xemAction}"/>`
      : `<button type="button" class="anh-item anh-placeholder" onclick="${xemAction}" title="Xem trước">${ICON_ANH}</button>`;
    return `<div class="anh-item">${preview}${render_menu_tep(key,buttons,'anh-menu')}${soAnh>4&&i===3?`<button type="button" class="anh-more" onclick="${xemAction}">+${soAnh-4}</button>`:''}</div>`;
  }).slice(0,4).join('')}</div>` : '';
  const khu_tep = Array.isArray(tep) && tep.length ? `<div class="tep-list">${tep.map((t,i)=>{
    const key=`${nhanKey}_tep_${i}`;
    const ten=t.ten||t.ten_file||'Tệp';
    const mime=t.loai||t.mime_type||t.type||'';
    const xemAction=action_xem_tep(t,ten,mime);
    const taiAction=action_tai_tep(t,ten);
    const buttons=[render_nut_menu_tep(ICON_XEM,xemAction,'Xem trước'),render_nut_menu_tep(ICON_TAI_XUONG,taiAction,'Tải xuống')].join('');
    return `<div class="tep-link"><div class="tep-link-main"><span>${nhan_dinh_kem('tep',ten)}</span><small class="mini">${dinh_dang_kich_thuoc(t.kich_thuoc||t.size||0)}</small></div>${render_menu_tep(key,buttons)}</div>`;
  }).join('')}</div>` : '';
  return khu_anh+khu_tep;
}
function render_preview_tao() { const anh=giao_dien.tao_anh.length?`<div class="preview-list">${giao_dien.tao_anh.map((a,i)=>render_preview_file_item(a,'anh',`xoa_file_tao('anh',${i})`,`tao_anh_${i}`)).join('')}</div>`:''; const tep=giao_dien.tao_tep.length?`<div class="preview-list">${giao_dien.tao_tep.map((t,i)=>render_preview_file_item(t,'tep',`xoa_file_tao('tep',${i})`,`tao_tep_${i}`)).join('')}</div>`:''; return anh+tep; }
function render_preview_binh_luan(bai_id) { const t=lay_du_lieu_binh_luan_tam(bai_id); const anh=t.anh.length?`<div class="preview-list">${t.anh.map((a,i)=>render_preview_file_item(a,'anh',`xoa_file_binh_luan(${bai_id},'anh',${i})`,`bl_${bai_id}_anh_${i}`)).join('')}</div>`:''; const tep=t.tep.length?`<div class="preview-list">${t.tep.map((tv,i)=>render_preview_file_item(tv,'tep',`xoa_file_binh_luan(${bai_id},'tep',${i})`,`bl_${bai_id}_tep_${i}`)).join('')}</div>`:''; return anh+tep; }
function render_preview_sua_bai(id) { const t=lay_sua_bai_tam(id); const anh=t.anh.length?`<div class="preview-list">${t.anh.map((a,i)=>render_preview_file_item(a,'anh',`xoa_file_sua_bai(${id},'anh',${i})`,`sua_bai_${id}_anh_${i}`)).join('')}</div>`:''; const tep=t.tep.length?`<div class="preview-list">${t.tep.map((tv,i)=>render_preview_file_item(tv,'tep',`xoa_file_sua_bai(${id},'tep',${i})`,`sua_bai_${id}_tep_${i}`)).join('')}</div>`:''; return anh+tep; }
function render_preview_sua_binh_luan(id) { const t=lay_sua_bl_tam(id); const anh=t.anh.length?`<div class="preview-list">${t.anh.map((a,i)=>render_preview_file_item(a,'anh',`xoa_file_sua_binh_luan(${id},'anh',${i})`,`sua_bl_${id}_anh_${i}`)).join('')}</div>`:''; const tep=t.tep.length?`<div class="preview-list">${t.tep.map((tv,i)=>render_preview_file_item(tv,'tep',`xoa_file_sua_binh_luan(${id},'tep',${i})`,`sua_bl_${id}_tep_${i}`)).join('')}</div>`:''; return anh+tep; }

async function them_file_tao(input,loai) { const files=Array.from(input.files||[]); if(!files.length) return; const ds=await Promise.all(files.map(doc_file)); if(loai==='anh'){ const id='tao_noi_dung_editor'; khoi_phuc_selection_editor(id); ds.filter(f=>(f.loai||'').startsWith('image/')).forEach(f=>document.execCommand('insertHTML',false,`<p><img src="${f.du_lieu}" alt="${escape_html(f.ten)}"></p>`)); dong_bo_rich_text(id); } else giao_dien.tao_tep.push(...ds); input.value=''; render_form_tao(); }
async function them_file_binh_luan(bai_id,input,loai) { const files=Array.from(input.files||[]); if(!files.length) return; const ds=await Promise.all(files.map(doc_file)); const t=lay_du_lieu_binh_luan_tam(bai_id); if(loai==='anh'){ const id=`bl_${bai_id}`; khoi_phuc_selection_editor(id); ds.filter(f=>(f.loai||'').startsWith('image/')).forEach(f=>document.execCommand('insertHTML',false,`<p><img src="${f.du_lieu}" alt="${escape_html(f.ten)}"></p>`)); dong_bo_rich_text(id); } else t.tep.push(...ds); input.value=''; render(); }
async function them_file_sua_bai(id,input,loai) { const files=Array.from(input.files||[]); if(!files.length) return; const ds=await Promise.all(files.map(doc_file)); const t=lay_sua_bai_tam(id); if(loai==='anh'){ const eid=`sua_bai_noi_dung_${id}`; khoi_phuc_selection_editor(eid); ds.filter(f=>(f.loai||'').startsWith('image/')).forEach(f=>document.execCommand('insertHTML',false,`<p><img src="${f.du_lieu}" alt="${escape_html(f.ten)}"></p>`)); dong_bo_rich_text(eid); } else t.tep.push(...ds); input.value=''; render(); }
async function them_file_sua_binh_luan(id,input,loai) { const files=Array.from(input.files||[]); if(!files.length) return; const ds=await Promise.all(files.map(doc_file)); const t=lay_sua_bl_tam(id); if(loai==='anh'){ const eid=`sua_bl_${id}`; khoi_phuc_selection_editor(eid); ds.filter(f=>(f.loai||'').startsWith('image/')).forEach(f=>document.execCommand('insertHTML',false,`<p><img src="${f.du_lieu}" alt="${escape_html(f.ten)}"></p>`)); dong_bo_rich_text(eid); } else t.tep.push(...ds); input.value=''; render(); }
function xoa_file_tao(loai,chi_so) { if(loai==='anh') giao_dien.tao_anh.splice(chi_so,1); else giao_dien.tao_tep.splice(chi_so,1); render_form_tao(); }
function xoa_file_binh_luan(bai_id,loai,chi_so) { const t=lay_du_lieu_binh_luan_tam(bai_id); if(loai==='anh') t.anh.splice(chi_so,1); else t.tep.splice(chi_so,1); render(); }
function xoa_file_sua_bai(id,loai,chi_so) { const t=lay_sua_bai_tam(id); if(loai==='anh') t.anh.splice(chi_so,1); else t.tep.splice(chi_so,1); render(); }
function xoa_file_sua_binh_luan(id,loai,chi_so) { const t=lay_sua_bl_tam(id); if(loai==='anh') t.anh.splice(chi_so,1); else t.tep.splice(chi_so,1); render(); }
