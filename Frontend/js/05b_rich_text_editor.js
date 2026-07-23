// Editor - rich text, mention, html
/* ═══════════════════════════════════════════════
   RICH TEXT EDITOR
═══════════════════════════════════════════════ */
function luu_selection_editor(editorId) { const sel=window.getSelection(); if(!sel||!sel.rangeCount) return; giao_dien.lua_chon_editor[editorId]=sel.getRangeAt(0).cloneRange(); }
function khoi_phuc_selection_editor(editorId) { const r=giao_dien.lua_chon_editor[editorId]; const e=document.getElementById(editorId); if(!e) return; e.focus(); const s=window.getSelection(); s.removeAllRanges(); if(r) s.addRange(r); }
function dong_bo_rich_text(editorId) {
  const editor=document.getElementById(editorId); if(!editor) return;
  const muc=editor.dataset.model,khoa=editor.dataset.key,html=sanitize_html(editor.innerHTML);
  if(muc==='tao'){ giao_dien.tao_nhap[khoa]=lay_text_tu_html(html); giao_dien.tao_nhap[`${khoa}_html`]=html; }
  else if(muc==='giao_lai'){ giao_dien.giao_lai_nhap[khoa]=lay_text_tu_html(html); giao_dien.giao_lai_nhap[`${khoa}_html`]=html; }
  else if(muc==='bl_tam'){ const t=lay_du_lieu_binh_luan_tam(editor.dataset.id); t[khoa]=lay_text_tu_html(html); t[`${khoa}_html`]=html; }
  else if(muc==='sua_bai'){ const t=lay_sua_bai_tam(Number(editor.dataset.id)); t[khoa]=lay_text_tu_html(html); t[`${khoa}_html`]=html; }
  else if(muc==='sua_bl'){ const t=lay_sua_bl_tam(Number(editor.dataset.id)); t[khoa]=lay_text_tu_html(html); t[`${khoa}_html`]=html; }
  cap_nhat_popup_mention(editorId);
}
function lenh_rich_text(editorId,lenh,gia_tri=null) { khoi_phuc_selection_editor(editorId); document.execCommand(lenh,false,gia_tri); dong_bo_rich_text(editorId); luu_selection_editor(editorId); }
function mo_file_chen_anh(editorId,inputId) { luu_selection_editor(editorId); document.getElementById(inputId).click(); }
async function chen_anh_vao_editor(editorId,input) {
  const files=Array.from(input.files||[]).filter(f=>(f.type||'').startsWith('image/')); if(!files.length) return;
  khoi_phuc_selection_editor(editorId);
  for(const file of files){ const data=await doc_file(file); document.execCommand('insertHTML',false,`<p><img src="${data.du_lieu}" alt="${escape_html(file.name)}"></p>`); }
  input.value=''; dong_bo_rich_text(editorId); luu_selection_editor(editorId);
}
function lay_text_truoc_con_tro(editor) {
  const sel=window.getSelection(); if(!sel||!sel.rangeCount) return '';
  const r=sel.getRangeAt(0).cloneRange(); r.selectNodeContents(editor); r.setEnd(sel.anchorNode,sel.anchorOffset);
  const d=document.createElement('div'); d.appendChild(r.cloneContents()); return d.textContent||'';
}
function an_popup_mention() { giao_dien.mention={mo:false,editorId:null,query:'',items:[],index:0}; document.querySelectorAll('.mention-popup').forEach(p=>p.classList.remove('mo')); }
function du_lieu_thanh_vien_mention(query='') { const q=String(query||'').trim().toLowerCase(); return ds_thanh_vien_hien_tai().filter(t=>t.trang_thai==='dang_hoat_dong').map(t=>t.ten_dang_nhap).filter(td=>{ if(!q) return true; return lay_ten(td).toLowerCase().includes(q)||td.toLowerCase().includes(q); }); }
function render_popup_mention(editorId) {
  const popup=document.getElementById(`mention_popup_${editorId}`); const list=document.getElementById(`mention_list_${editorId}`);
  if(!popup||!list) return;
  if(!giao_dien.mention.mo||giao_dien.mention.editorId!==editorId||!giao_dien.mention.items.length){ popup.classList.remove('mo'); list.innerHTML=''; return; }
  popup.classList.add('mo');
  list.innerHTML=giao_dien.mention.items.map((tdl,idx)=>`<button type="button" class="mention-item ${idx===giao_dien.mention.index?'on':''}" onmousedown="chon_mention('${editorId}','${tdl}')"><div class="avatar" style="width:28px;height:28px;font-size:10px">${avatar_chu(lay_ten(tdl))}</div><span>${escape_html(lay_ten(tdl))}</span></button>`).join('');
}
function cap_nhat_popup_mention(editorId) {
  const editor=document.getElementById(editorId); if(!editor||editor.dataset.disableMention==='1') return;
  const text=lay_text_truoc_con_tro(editor); const idx=text.lastIndexOf('@');
  if(idx===-1||text.slice(idx-1,idx).match(/\S/)){ an_popup_mention(); return; }
  const q=text.slice(idx+1); const items=du_lieu_thanh_vien_mention(q);
  if(!items.length){ an_popup_mention(); return; }
  giao_dien.mention={mo:true,editorId,query:q,items,index:0}; render_popup_mention(editorId);
}
function xu_ly_phim_editor(editorId,e) {
  if(!giao_dien.mention.mo||giao_dien.mention.editorId!==editorId) return;
  if(e.key==='ArrowDown'){ e.preventDefault(); giao_dien.mention.index=Math.min(giao_dien.mention.index+1,giao_dien.mention.items.length-1); render_popup_mention(editorId); }
  else if(e.key==='ArrowUp'){ e.preventDefault(); giao_dien.mention.index=Math.max(giao_dien.mention.index-1,0); render_popup_mention(editorId); }
  else if(e.key==='Enter'||e.key==='Tab'){ const sel=giao_dien.mention.items[giao_dien.mention.index]; if(sel){ e.preventDefault(); chon_mention(editorId,sel); } }
  else if(e.key==='Escape'){ an_popup_mention(); }
}
function chon_mention(editorId,tdl) {
  const editor=document.getElementById(editorId); if(!editor) return;
  editor.focus();
  const sel=window.getSelection(); if(!sel||!sel.rangeCount) return;
  const r=sel.getRangeAt(0);
  let node=r.startContainer,offset=r.startOffset;
  const textContent=node.nodeType===Node.TEXT_NODE?node.textContent:'';
  const atIdx=textContent.lastIndexOf('@',offset-1);
  if(atIdx!==-1&&node.nodeType===Node.TEXT_NODE){
    r.setStart(node,atIdx); r.setEnd(node,offset); r.deleteContents();
    const chip=document.createElement('span'); chip.className='mention-chip'; chip.dataset.mention=tdl; chip.textContent=`@${lay_ten(tdl)}`; chip.contentEditable='false';
    r.insertNode(chip); r.setStartAfter(chip); r.collapse(true); sel.removeAllRanges(); sel.addRange(r);
    const sp=document.createTextNode('\u00A0'); r.insertNode(sp); r.setStartAfter(sp); r.collapse(true); sel.removeAllRanges(); sel.addRange(r);
  }
  an_popup_mention(); dong_bo_rich_text(editorId); luu_selection_editor(editorId);
}
function render_rich_text(editorId,model,key,value,placeholder,extra='') {
  const imgInputId=`${editorId}_img`;
  const tamId=editorId.startsWith('tra_loi_bl_') ? `reply_${editorId.replace('tra_loi_bl_','')}` : editorId.split('_').pop();
  const dataId=model==='tao'?'':`data-id="${tamId}"`;
  const cssComment=model==='bl_tam'||model==='sua_bl'?'comment':'';
  const disableMention=editorId==='tao_noi_dung_editor'||model==='giao_lai';
  const mentionEvents=disableMention
    ?`onkeyup="luu_selection_editor('${editorId}')" onmouseup="luu_selection_editor('${editorId}')" onfocus="luu_selection_editor('${editorId}')"`
    :`onkeydown="xu_ly_phim_editor('${editorId}',event)" onkeyup="luu_selection_editor('${editorId}');cap_nhat_popup_mention('${editorId}')" onmouseup="luu_selection_editor('${editorId}');cap_nhat_popup_mention('${editorId}')" onfocus="luu_selection_editor('${editorId}');cap_nhat_popup_mention('${editorId}')"`;
  const mentionPopup=disableMention?'':`<div class="mention-popup" id="mention_popup_${editorId}" onclick="event.stopPropagation()"><div class="mention-title">Gợi ý thành viên</div><div class="mention-list" id="mention_list_${editorId}"></div></div>`;
  return `<div class="rt-wrap"><div class="rt-toolbar"><button type="button" title="Chèn ảnh" onclick="mo_file_chen_anh('${editorId}','${imgInputId}')">${ICON_ANH}</button>${extra}</div><div id="${editorId}" class="rt-editor ${cssComment}" contenteditable="true" data-placeholder="${escape_html(placeholder)}" data-model="${model}" data-key="${key}" data-disable-mention="${disableMention?'1':'0'}" ${dataId} oninput="dong_bo_rich_text('${editorId}')" ${mentionEvents} onblur="setTimeout(()=>{an_popup_mention();},120)">${sanitize_html(value||'')}</div>${mentionPopup}<input class="an" id="${imgInputId}" type="file" accept="image/*" multiple onchange="chen_anh_vao_editor('${editorId}',this)"/></div>`;
}

/* ── HTML sanitize ── */
function sanitize_html(html) {
  const t=document.createElement('template');
  t.innerHTML=String(html||'');
  const ok=new Set(['P','BR','UL','OL','LI','A','IMG','DIV','SPAN']);
  const walk=(node)=>{
    Array.from(node.children).forEach(el=>{
      if(!ok.has(el.tagName)){ const p=el.parentNode; while(el.firstChild) p.insertBefore(el.firstChild,el); p.removeChild(el); return; }
      Array.from(el.attributes).forEach(attr=>{
        const n=attr.name.toLowerCase();
        if(el.tagName==='A'){ if(!['href','target','rel'].includes(n)) el.removeAttribute(attr.name); }
        else if(el.tagName==='IMG'){ if(!['src','alt'].includes(n)) el.removeAttribute(attr.name); }
        else if(el.tagName==='SPAN'){ if(!['class','data-mention'].includes(n)) el.removeAttribute(attr.name); }
        else el.removeAttribute(attr.name);
      });
      if(el.tagName==='A'){ const h=el.getAttribute('href')||''; if(!/^https?:/i.test(h)) el.removeAttribute('href'); el.setAttribute('target','_blank'); el.setAttribute('rel','noopener noreferrer'); }
      if(el.tagName==='IMG'){ const s=el.getAttribute('src')||''; if(!s.startsWith('data:image/')) el.remove(); }
      if(el.tagName==='SPAN'){ if(el.getAttribute('class')!=='mention-chip') el.removeAttribute('class'); if(!el.dataset.mention) el.removeAttribute('data-mention'); }
      walk(el);
    });
  };
  walk(t.content);
  return t.innerHTML.replace(/<div>/g,'<p>').replace(/<\/div>/g,'</p>').trim();
}
function chuyen_text_thanh_html(text) { return String(text||'').trim()?String(text).split(/\n{2,}/).map(d=>`<p>${escape_html(d).replace(/\n/g,'<br>')}</p>`).join(''):''; }
function lay_noi_dung_html(item) { if(item&&item.noi_dung_html) return sanitize_html(item.noi_dung_html); return chuyen_text_thanh_html(item?.noi_dung||''); }
function lay_text_tu_html(html) { const d=document.createElement('div'); d.innerHTML=sanitize_html(html||''); return (d.textContent||'').replace(/\u00a0/g,' ').trim(); }
function render_noi_dung_html(item,cls='noi-dung-bai') { return `<div class="${cls}">${lay_noi_dung_html(item)}${item.da_sua?'<span class="da-sua">(đã chỉnh sửa)</span>':''}</div>`; }
