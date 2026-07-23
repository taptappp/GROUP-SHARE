// Phien dang nhap va cache nhom cuoi
function lay_token() { return localStorage.getItem(TOKEN_KEY); }

function luu_phien(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

function xoa_phien() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(GROUP_CACHE_KEY);
}

function doc_cache_nhom_cuoi() {
  try { return JSON.parse(localStorage.getItem(GROUP_CACHE_KEY)) || null; } catch { return null; }
}

function luu_cache_nhom_cuoi() {
  try {
    if (!giao_dien.nhom_hien_tai) return;
    localStorage.setItem(GROUP_CACHE_KEY, JSON.stringify({
      nhom_hien_tai: giao_dien.nhom_hien_tai,
      thanh_vien_hien_tai: giao_dien.thanh_vien_hien_tai || [],
      nhoms: giao_dien.nhoms || [],
      nguoi_dung_cache: giao_dien.nguoi_dung_cache || {},
      saved_at: Date.now(),
    }));
  } catch(e) { /* cache không bắt buộc */ }
}

function hydrate_cache_nhom_cuoi() {
  if (da_hydrate_cache || giao_dien.nhom_hien_tai) return false;
  const cache = doc_cache_nhom_cuoi();
  da_hydrate_cache = true;
  if (!cache || !cache.nhom_hien_tai) return false;
  giao_dien.nhom_hien_tai = cache.nhom_hien_tai;
  giao_dien.thanh_vien_hien_tai = Array.isArray(cache.thanh_vien_hien_tai) ? cache.thanh_vien_hien_tai : [];
  giao_dien.nhoms = Array.isArray(cache.nhoms) ? cache.nhoms : [];
  giao_dien.nguoi_dung_cache = { ...(cache.nguoi_dung_cache || {}), ...(giao_dien.nguoi_dung_cache || {}) };
  giao_dien.bai_viet = [];
  return true;
}

function nguoi_hien_tai() {
  try { return JSON.parse(localStorage.getItem(USER_KEY)) || null; } catch { return null; }
}
