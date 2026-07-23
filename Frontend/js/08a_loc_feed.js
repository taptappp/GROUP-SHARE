// Bo loc - feed
/* ═══════════════════════════════════════════════
   FILTER / SEARCH
═══════════════════════════════════════════════ */
function cap_nhat_tim_feed(value) { giao_dien.tim=value; render_feed(); }
function toggle_loc_menu(loai,event) { if(event) event.stopPropagation(); const dangMo=giao_dien.menu_loc===loai; giao_dien.menu_loc=dangMo?null:loai; giao_dien.mo_goi_y_ngay=!dangMo&&loai==='ngay_gui'?giao_dien.mo_goi_y_ngay:false; render(); }
function toggle_goi_y_ngay(event) { if(event) event.stopPropagation(); giao_dien.mo_goi_y_ngay=!giao_dien.mo_goi_y_ngay; render(); }
function chon_nguoi_gui_tim_kiem(tdl) { const h=Array.isArray(giao_dien.tim_nguoi_gui)?[...giao_dien.tim_nguoi_gui]:[]; const co=h.includes(tdl); giao_dien.tim_nguoi_gui=co?h.filter(x=>x!==tdl):[...h,tdl]; render(); }
function chon_nguoi_nhan_tim_kiem(tdl) { const h=Array.isArray(giao_dien.tim_nguoi_nhan)?[...giao_dien.tim_nguoi_nhan]:[]; if(tdl==='tat_ca'){giao_dien.tim_nguoi_nhan=[];render();return;} const co=h.includes(tdl); giao_dien.tim_nguoi_nhan=co?h.filter(x=>x!==tdl):[...h,tdl]; render(); }
function xoa_nguoi_gui_tim_kiem() { giao_dien.tim_nguoi_gui=[];render(); }
function xoa_nguoi_nhan_tim_kiem() { giao_dien.tim_nguoi_nhan=[];render(); }
function chon_goi_y_ngay(kieu) { const now=new Date(); const fmt=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; const den=new Date(now.getFullYear(),now.getMonth(),now.getDate()); let tu=new Date(den); if(kieu==='7_ngay') tu.setDate(tu.getDate()-6); else if(kieu==='10_ngay') tu.setDate(tu.getDate()-9); else if(kieu==='15_ngay') tu.setDate(tu.getDate()-14); giao_dien.tim_ngay_tu=fmt(tu);giao_dien.tim_ngay_den=fmt(den);giao_dien.nhanh_ngay=kieu;giao_dien.mo_goi_y_ngay=false;render(); }
function cap_nhat_ngay_tim_kiem(truong,value) { giao_dien[truong]=value;giao_dien.nhanh_ngay='';render(); }
function xoa_bo_loc_tim_kiem() { giao_dien.menu_loc=null;giao_dien.tim='';giao_dien.tim_nguoi_gui=[];giao_dien.tim_nguoi_nhan=[];giao_dien.tim_ngay_tu='';giao_dien.tim_ngay_den='';giao_dien.nhanh_ngay='';giao_dien.mo_goi_y_ngay=false;render(); }
function nhan_nguoi_gui_dang_chon() { const ds=Array.isArray(giao_dien.tim_nguoi_gui)?giao_dien.tim_nguoi_gui:[]; if(!ds.length) return 'Người gửi'; if(ds.length===1) return lay_ten(ds[0])||ds[0]; return `${ds.length} người gửi`; }
function nhan_nguoi_nhan_dang_chon() { const ds=Array.isArray(giao_dien.tim_nguoi_nhan)?giao_dien.tim_nguoi_nhan:[]; if(!ds.length) return 'Người nhận'; if(ds.length===1) return ds[0]==='toan_nhom'?'Toàn nhóm':lay_ten(ds[0]); return `${ds.length} người nhận`; }
function nhan_ngay_gui_dang_chon() { if(giao_dien.tim_ngay_tu||giao_dien.tim_ngay_den) return 'Đang lọc'; return 'Ngày gửi'; }

function render_popup_nguoi_gui() {
  if(giao_dien.menu_loc!=='nguoi_gui') return '';
  const dsChon=Array.isArray(giao_dien.tim_nguoi_gui)?giao_dien.tim_nguoi_gui:[];
  const ds=ds_thanh_vien_hien_tai().filter(t=>t.trang_thai==='dang_hoat_dong');
  return `<div class="loc-popup" onclick="event.stopPropagation()"><div class="loc-popup-title">Người gửi</div><div class="loc-popup-list"><button type="button" class="loc-popup-btn ${!dsChon.length?'on':''}" onclick="xoa_nguoi_gui_tim_kiem()"><span>Tất cả</span></button>${ds.map(tv=>`<button type="button" class="loc-popup-btn ${dsChon.includes(tv.ten_dang_nhap)?'on':''}" onclick="chon_nguoi_gui_tim_kiem('${tv.ten_dang_nhap}')"><span>${escape_html(lay_ten(tv.ten_dang_nhap)||tv.ten_dang_nhap)}</span></button>`).join('')}</div></div>`;
}
function render_popup_nguoi_nhan() {
  if(giao_dien.menu_loc!=='nguoi_nhan') return '';
  const ds=ds_thanh_vien_hien_tai().filter(t=>t.trang_thai==='dang_hoat_dong').map(t=>t.ten_dang_nhap);
  const dsChon=Array.isArray(giao_dien.tim_nguoi_nhan)?giao_dien.tim_nguoi_nhan:[];
  return `<div class="loc-popup" onclick="event.stopPropagation()">
<div class="loc-popup-title">Người nhận</div>
<div class="loc-popup-list">

<button type="button"
  class="loc-popup-btn ${!dsChon.length?'on':''}"
  onclick="chon_nguoi_nhan_tim_kiem('tat_ca')">
  <span>Mọi người</span>
</button>

${ds.map(tdl=>`
<button type="button"
  class="loc-popup-btn ${dsChon.includes(tdl)?'on':''}"
  onclick="chon_nguoi_nhan_tim_kiem('${tdl}')">
  <span>${escape_html(lay_ten(tdl)||tdl)}</span>
</button>`).join('')}

</div></div>`;
}
function render_popup_ngay_gui() {
  if(giao_dien.menu_loc!=='ngay_gui') return '';
  return `<div class="loc-popup" style="left:auto;right:0;min-width:260px" onclick="event.stopPropagation()"><div class="loc-popup-title">Khoảng thời gian</div><div class="loc-nhanh"><button type="button" class="${giao_dien.nhanh_ngay==='hom_nay'?'on':''}" onclick="chon_goi_y_ngay('hom_nay')">Hôm nay</button><button type="button" class="${giao_dien.nhanh_ngay==='7_ngay'?'on':''}" onclick="chon_goi_y_ngay('7_ngay')">7 ngày</button><button type="button" class="${giao_dien.nhanh_ngay==='10_ngay'?'on':''}" onclick="chon_goi_y_ngay('10_ngay')">10 ngày</button><button type="button" class="${giao_dien.nhanh_ngay==='15_ngay'?'on':''}" onclick="chon_goi_y_ngay('15_ngay')">15 ngày</button></div><div class="loc-popup-divider"></div><div class="loc-date-grid"><div class="loc-date-field"><div class="truong">Từ ngày</div><input id="tim_ngay_tu_input" class="loc-date-input" type="date" value="${escape_html(giao_dien.tim_ngay_tu)}" onchange="cap_nhat_ngay_tim_kiem('tim_ngay_tu',this.value)"/></div><div class="loc-date-field"><div class="truong">Đến ngày</div><input id="tim_ngay_den_input" class="loc-date-input" type="date" value="${escape_html(giao_dien.tim_ngay_den)}" onchange="cap_nhat_ngay_tim_kiem('tim_ngay_den',this.value)"/></div></div></div>`;
}

function hop_le_theo_bo_loc_tim_kiem(bai) {
  const q=giao_dien.tim.trim().toLowerCase();
  const ng=Array.isArray(giao_dien.tim_nguoi_gui)?giao_dien.tim_nguoi_gui:[];
  const nn=Array.isArray(giao_dien.tim_nguoi_nhan)?giao_dien.tim_nguoi_nhan:[];
  const tu=giao_dien.tim_ngay_tu; const den=giao_dien.tim_ngay_den;
  const bls=(giao_dien.binh_luan[bai.id]||[]);
  const baiText=!q||[bai.tieu_de,bai.noi_dung,lay_ten(bai.tac_gia)||bai.tac_gia,nhan_nguoi_nhan(bai)].join(' ').toLowerCase().includes(q);
  const blText=!!q&&bls.some(bl=>[bl.noi_dung,lay_ten(bl.tac_gia)||bl.tac_gia].join(' ').toLowerCase().includes(q));
  // Bộ lọc người gửi/người nhận ở feed chỉ xét thông tin bài viết/task,
  // không xét người gửi bình luận để tránh lọc nhầm bài có bình luận của người đó.
  const baiNguoi=!ng.length||ng.includes(bai.tac_gia);
  const dsNR=lay_ds_nguoi_nhan(bai);
  const khopNR=!nn.length||nn.some(x=>x==='toan_nhom'?la_gui_toan_nhom(bai):dsNR.includes(x));
  const baiNgay=du_lieu_hop_le_theo_ngay(bai,tu,den);
  const blNgay=bls.some(bl=>du_lieu_hop_le_theo_ngay(bl,tu,den));
  return (!q||baiText||blText)&&baiNguoi&&khopNR&&(!(tu||den)||baiNgay||blNgay);
}

function lay_feed_hien_thi(u) {
  if (!nhom_hien_tai()) return [];
  let ds = ds_bai_viet_hien_tai();
  ds = ds.filter(hop_le_theo_bo_loc_tim_kiem);
  return ds.sort((a,b)=>new Date(lay_moc_thoi_gian(b)).getTime()-new Date(lay_moc_thoi_gian(a)).getTime()||b.id-a.id);
}
