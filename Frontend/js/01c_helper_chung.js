function chuan_hoa_ten_dang_nhap(text) { return String(text||'').trim().toLowerCase().replace(/\s+/g,'_'); }
function lay_ngay_iso_tu_chuoi(text) { const m=String(text||'').match(/(\d{2})\/(\d{2})(?:\/(\d{4}))?/); if(!m) return ''; const nam=m[3]||String(new Date().getFullYear()); return `${nam}-${m[2]}-${m[1]}`; }
function lay_ngay_tu_iso(iso) { if(!iso) return ''; const d=new Date(iso); if(Number.isNaN(d.getTime())) return ''; return d.toISOString().slice(0,10); }
function lay_moc_thoi_gian(item) { return item?.created_at||item?.ngay_tao||(item?.thoi_gian?lay_ngay_iso_tu_chuoi(item.thoi_gian):''); }
function du_lieu_hop_le_theo_ngay(item,tu_ngay,den_ngay) { const ngay=lay_ngay_tu_iso(lay_moc_thoi_gian(item))||lay_moc_thoi_gian(item); if(!tu_ngay&&!den_ngay) return true; if(!ngay) return false; if(tu_ngay&&ngay<tu_ngay) return false; if(den_ngay&&ngay>den_ngay) return false; return true; }
function avatar_chu(ho_ten) { return String(ho_ten||'?').split(' ').map(t=>t[0]).slice(-2).join('').toUpperCase(); }
function dang_desktop() { return window.matchMedia('(min-width: 1101px)').matches; }
function dinh_dang_kich_thuoc(bytes) { if(!bytes) return ''; const don_vi=['B','KB','MB','GB']; let i=0,n=bytes; while(n>=1024&&i<don_vi.length-1){n/=1024;i++;} return `${n.toFixed(n>=10||i===0?0:1)} ${don_vi[i]}`; }
function bo_ky_tu_nguy_hiem(ten) { return String(ten||'').replace(/[<>"\\|?*]+/g,'').trim()||'tep'; }
function escape_html(s) { return String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'); }
function escape_attr_js(s) { return String(s??'').replaceAll('\\','\\\\').replaceAll("'","\\'").replaceAll('\n',' '); }

/* ── Data accessors (từ state) ── */
function lay_ten(tdl) {
  if (!tdl) return '';
  if (giao_dien.nguoi_dung_cache[tdl]) return giao_dien.nguoi_dung_cache[tdl];
  // fallback: thử tìm từ thanh_vien
  const tv = giao_dien.thanh_vien_hien_tai.find(t => t.ten_dang_nhap === tdl);
  return tv?.ho_ten || tdl;
}

function nhom_hien_tai() { return giao_dien.nhom_hien_tai; }
function nhom_id_hien_tai() { return Number(nhom_hien_tai()?.id) || null; }
function ds_thanh_vien_hien_tai() { return giao_dien.thanh_vien_hien_tai || []; }
function ds_bai_viet_hien_tai() { return giao_dien.bai_viet || []; }
function la_truong_nhom(tdl) { return nhom_hien_tai()?.truong_nhom === tdl; }
function la_thanh_vien(tdl) { return ds_thanh_vien_hien_tai().some(t=>t.ten_dang_nhap===tdl&&t.trang_thai==='dang_hoat_dong'); }
function ten_nhom_hien_tai() { return (nhom_hien_tai()?.ten||'GroupShare').trim()||'GroupShare'; }
function mo_ta_nhom_hien_tai() { return (nhom_hien_tai()?.mo_ta||'').trim(); }
function co_deadline_task(item) {
  const dl = item?.deadline || item?.deadline_goc || item?.deadline_cua_toi || '';
  if (!String(dl || '').trim()) return false;
  const d = new Date(dl);
  return !Number.isNaN(d.getTime());
}
function la_task(item) { return co_deadline_task(item); }

function khoa_xu_ly(key) {
  if (!key) return false;
  if (!giao_dien.dang_xu_ly) giao_dien.dang_xu_ly = {};
  if (giao_dien.dang_xu_ly[key]) return false;
  giao_dien.dang_xu_ly[key] = true;
  return true;
}

function mo_khoa_xu_ly(key) {
  if (!key || !giao_dien.dang_xu_ly) return;
  delete giao_dien.dang_xu_ly[key];
}

function dang_xu_ly_key(key) {
  return !!(key && giao_dien.dang_xu_ly && giao_dien.dang_xu_ly[key]);
}

function danh_dau_cap_nhat_cuc_bo() {
  lan_cap_nhat_cuc_bo_cuoi = Date.now();
}
