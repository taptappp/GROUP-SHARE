// Thống kê nhóm - render/tính toán từ dữ liệu hiện có, không thay đổi nghiệp vụ task
const DIEM_THONG_KE_DONG_GOP = {
  task_duyet_dung_han: 2,
  task_duyet_tre: 1.7,
  cho_duyet_dung_han: 1,
  cho_duyet_tre: 0.6,
  tao_task: 0.7,
  giao_task: 0.05,
  duyet: 0.5,
  yeu_cau_lai: 0.2,
  gia_han: 0.01,
  giao_lai: 0.5,
  duyet_muon: -0.3,
  tre_deadline: -0.2,
};

function co_quyen_xem_thong_ke_nhom_tk() {
  const u = typeof nguoi_hien_tai === 'function' ? nguoi_hien_tai() : null;
  const nhom = typeof nhom_hien_tai === 'function' ? nhom_hien_tai() : null;
  if (!u || !nhom) return false;
  if (typeof la_thanh_vien === 'function') return la_thanh_vien(u.ten_dang_nhap);
  return (typeof ds_thanh_vien_hien_tai === 'function' ? ds_thanh_vien_hien_tai() : [])
    .some(tv => tv.ten_dang_nhap === u.ten_dang_nhap && tv.trang_thai === 'dang_hoat_dong');
}


const THONG_KE_NEN_CACHE = {
  key: '',
  trang_thai: 'chua_tinh',
  html: '',
  promise: null,
  timer: null,
  loi: null,
};

function lay_khoang_thong_ke_mac_dinh_tk() {
  const homNay = new Date();
  const homNayStr = homNay.toISOString().slice(0, 10);
  const taskHienCo = lay_tasks_hop_le_thong_ke_tk(typeof ds_bai_viet_hien_tai === 'function' ? ds_bai_viet_hien_tai() : []);
  const ngayTaskCuNhat = taskHienCo
    .map(b => lay_moc_task_thong_ke(b))
    .filter(Boolean)
    .map(v => new Date(v))
    .filter(d => !Number.isNaN(d.getTime()))
    .sort((a, b) => a - b)[0];
  const dauKhoang = ngayTaskCuNhat
    ? ngayTaskCuNhat.toISOString().slice(0, 10)
    : new Date(homNay.getFullYear(), homNay.getMonth(), 1).toISOString().slice(0, 10);
  return { tuNgayStr: dauKhoang, denNgayStr: homNayStr };
}

function tao_key_cache_thong_ke_tk(tuNgayStr, denNgayStr) {
  const nhomId = typeof nhom_id_hien_tai === 'function' ? nhom_id_hien_tai() : Number(nhom_hien_tai()?.id || 0);
  const phien = giao_dien.phien_thong_ke_task || 0;
  const chuKyBaiViet = (Array.isArray(giao_dien.bai_viet) ? giao_dien.bai_viet : [])
    .map(b => [Number(b?.id) || '', b?.ngay_cap_nhat || b?.updated_at || b?.ngay_tao || '', b?.deadline || b?.deadline_goc || ''].join(':'))
    .sort()
    .join(',');
  return [nhomId, tuNgayStr, denNgayStr, phien, chuKyBaiViet].join('|');
}

function danh_dau_thong_ke_can_tinh_lai() {
  giao_dien.phien_thong_ke_task = (giao_dien.phien_thong_ke_task || 0) + 1;
  THONG_KE_NEN_CACHE.key = '';
  THONG_KE_NEN_CACHE.trang_thai = 'chua_tinh';
  THONG_KE_NEN_CACHE.html = '';
  THONG_KE_NEN_CACHE.loi = null;
}

function len_lich_tinh_thong_ke_nen(delay = 350) {
  if (!co_quyen_xem_thong_ke_nhom_tk()) return;
  if (!Array.isArray(giao_dien.bai_viet) || !giao_dien.bai_viet.length) return;
  const { tuNgayStr, denNgayStr } = lay_khoang_thong_ke_mac_dinh_tk();
  const key = tao_key_cache_thong_ke_tk(tuNgayStr, denNgayStr);
  if (THONG_KE_NEN_CACHE.key === key && (THONG_KE_NEN_CACHE.trang_thai === 'san_sang' || THONG_KE_NEN_CACHE.trang_thai === 'dang_tinh')) return;
  if (THONG_KE_NEN_CACHE.timer) clearTimeout(THONG_KE_NEN_CACHE.timer);
  THONG_KE_NEN_CACHE.timer = setTimeout(() => {
    if (!co_quyen_xem_thong_ke_nhom_tk()) return;
    const keyMoi = tao_key_cache_thong_ke_tk(tuNgayStr, denNgayStr);
    THONG_KE_NEN_CACHE.key = keyMoi;
    THONG_KE_NEN_CACHE.trang_thai = 'dang_tinh';
    THONG_KE_NEN_CACHE.loi = null;
    const tuNgay = new Date(tuNgayStr + 'T00:00:00');
    const denNgay = new Date(denNgayStr + 'T23:59:59');
    THONG_KE_NEN_CACHE.promise = tinh_thong_ke_noi_bo(tuNgay, denNgay)
      .then(html => {
        THONG_KE_NEN_CACHE.html = html;
        THONG_KE_NEN_CACHE.trang_thai = 'san_sang';
        return html;
      })
      .catch(e => {
        THONG_KE_NEN_CACHE.trang_thai = 'loi';
        THONG_KE_NEN_CACHE.loi = e;
        console.error('Lỗi tính thống kê nền:', e);
        throw e;
      })
      .finally(() => {
        THONG_KE_NEN_CACHE.promise = null;
      });
  }, delay);
}

function mo_modal_thong_ke() {
  if (!co_quyen_xem_thong_ke_nhom_tk()) {
    if (typeof toast === 'function') toast('Bạn không có quyền xem thống kê nhóm này.');
    return;
  }
  let modal = document.getElementById('modal_thong_ke');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'modal_thong_ke';
    modal.className = 'modal-overlay';
    modal.onclick = e => { if (e.target === modal) modal.remove(); };
    document.body.appendChild(modal);
  }

  const { tuNgayStr: dauKhoang, denNgayStr: homNayStr } = lay_khoang_thong_ke_mac_dinh_tk();

  modal.innerHTML = `<div class="modal-card" onclick="event.stopPropagation()" style="max-width:760px;width:100%">
    <div class="modal-head"><strong>Thống kê mức độ tham gia và hoàn thành nhiệm vụ</strong><button class="nut-icon" onclick="document.getElementById('modal_thong_ke').remove()">✕</button></div>
    <div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap;align-items:flex-end">
      <label style="font-size:13px;font-weight:600;color:var(--text-2);flex:1;min-width:140px">Từ ngày
        <input type="date" id="tk_tu_ngay" class="o" value="${dauKhoang}" style="margin-top:6px;width:100%">
      </label>
      <label style="font-size:13px;font-weight:600;color:var(--text-2);flex:1;min-width:140px">Đến ngày
        <input type="date" id="tk_den_ngay" class="o" value="${homNayStr}" style="margin-top:6px;width:100%">
      </label>
      <button class="nut-chinh" style="height:42px;padding:0 18px;flex-shrink:0" onclick="tinh_thong_ke()">Xem thống kê</button>
    </div>
    <div id="ket_qua_thong_ke" style="margin-top:16px"></div>
  </div>`;
  modal.style.display = 'flex';
  tinh_thong_ke();
}

function render_bieu_do_dong_gop_tk(rows, tongDiem) {
  if (!rows.length || tongDiem <= 0) return '';
  const mau = ['#123f73', '#4167a8', '#5f789d', '#8ba0bd', '#607089', '#2f557f', '#70849f', '#a7b4c6'];
  let offset = 0;
  const circles = rows.map(([tdl, st], i) => {
    const pct = Math.max(0, (st.diem || 0) / tongDiem * 100);
    const dash = pct <= 0 ? 0 : Math.max(pct, 1.2);
    const title = `${st.ten}: mức độ tham gia ${dinh_dang_phan_tram_tk(pct)}`;
    const c = `<circle class="tk-donut-slice" cx="20" cy="20" r="15.915" pathLength="100" fill="none" stroke="${mau[i % mau.length]}" stroke-width="7" stroke-dasharray="${dash} ${100 - dash}" stroke-dashoffset="${-offset}" transform="rotate(-90 20 20)"><title>${escape_html(title)}</title></circle>`;
    offset += pct;
    return c;
  }).join('');
  const legend = rows.map(([tdl, st], i) => {
    const pct = tongDiem ? ty_le_dong_gop_tk(st.diem || 0, tongDiem) : 0;
    const pctText = dinh_dang_phan_tram_tk(pct);
    return `<div class="tk-donut-legend-item" title="${escape_html(st.ten)} mức độ tham gia ${pctText}"><span style="background:${mau[i % mau.length]}"></span><b>${escape_html(st.ten)}</b><em>${pctText}</em></div>`;
  }).join('');
  return `<div class="tk-donut-card">
    <div class="tk-donut-wrap"><svg class="tk-donut" viewBox="0 0 40 40" role="img" aria-label="Biểu đồ mức độ tham gia theo thành viên"><circle cx="20" cy="20" r="15.915" pathLength="100" fill="none" stroke="#edf2fb" stroke-width="7"></circle>${circles}</svg></div>
    <div class="tk-donut-info"><div class="tk-section-title tk-section-title-compact">Mức độ tham gia</div><div class="tk-donut-legend">${legend}</div></div>
  </div>`;
}

function tao_stats_rong(ten) {
  return {
    ten,
    task_duoc_giao: 0,
    task_da_nop: 0,
    task_duyet_dung_han: 0,
    task_duyet_tre: 0,
    cho_duyet_dung_han: 0,
    cho_duyet_tre: 0,
    can_nop_lai: 0,
    nop_tre: 0,
    tre_han: 0,
    thieu_moc_nop: 0,
    tao_task: 0,
    giao_task: 0,
    giao_lai: 0,
    gia_han: 0,
    duyet: 0,
    yeu_cau_lai: 0,
    duyet_muon: 0,
    diem_thuc_hien: 0,
    diem_quan_ly: 0,
    diem: 0,
  };
}

function ngay_tk(v) {
  if (!v) return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
}

function trong_khoang_tk(ngay, tuNgay, denNgay) {
  const d = ngay_tk(ngay);
  return !!d && d >= tuNgay && d <= denNgay;
}

function lay_moc_task_thong_ke(b) {
  return b?.ngay_tao || b?.created_at || b?.deadline || b?.deadline_goc || '';
}

function la_bai_da_xoa_thong_ke_tk(b) {
  if (!b) return false;
  const tt = String(b.trang_thai || b.status || '').toLowerCase();
  return !!(
    b.da_xoa ||
    b.is_deleted ||
    b.deleted ||
    b.deleted_at ||
    b.ngay_xoa ||
    tt === 'da_xoa' ||
    tt === 'deleted' ||
    tt === 'da_an'
  );
}

function la_task_thong_ke(b) {
  if (!b || la_bai_da_xoa_thong_ke_tk(b)) return false;
  if (typeof co_deadline_task === 'function') return co_deadline_task(b) && !la_bai_da_xoa_thong_ke_tk(b);
  const dl = b.deadline || b.deadline_goc || '';
  if (!String(dl || '').trim()) return false;
  const d = new Date(dl);
  return !Number.isNaN(d.getTime());
}

function lay_id_bai_thong_ke_tk(b) {
  const id = Number(typeof b === 'object' ? b?.id : b);
  return Number.isFinite(id) ? id : null;
}

function lay_tasks_hop_le_thong_ke_tk(bais) {
  const daCo = new Set();
  return (Array.isArray(bais) ? bais : [])
    .filter(la_task_thong_ke)
    .filter(b => {
      const id = lay_id_bai_thong_ke_tk(b);
      if (id === null || daCo.has(id)) return false;
      daCo.add(id);
      return true;
    });
}

function lay_task_ids_hop_le_thong_ke_tk(tasks) {
  return new Set((tasks || []).map(lay_id_bai_thong_ke_tk).filter(id => id !== null));
}

function don_dep_binh_luan_khong_con_bai_thong_ke_tk() {
  if (!giao_dien || !giao_dien.binh_luan || !Array.isArray(giao_dien.bai_viet)) return;
  const idsConTonTai = new Set(giao_dien.bai_viet.map(lay_id_bai_thong_ke_tk).filter(id => id !== null));
  Object.keys(giao_dien.binh_luan).forEach(key => {
    const id = Number(key);
    if (!Number.isFinite(id) || !idsConTonTai.has(id)) delete giao_dien.binh_luan[key];
  });
}

function deadline_hieu_luc_thong_ke(row, b) {
  return row?.deadline_ca_nhan || b?.deadline || b?.deadline_goc || '';
}

function lay_ngay_yeu_cau_nop_lai_tk(row) {
  return row?.ngay_yeu_cau_gui_lai || row?.ngay_huy_duyet || '';
}

function trang_thai_task_da_nop_tk(row) {
  const tt = String(row?.trang_thai || '').toLowerCase();
  return tt === 'da_nop' || tt === 'hoan_thanh';
}

function trang_thai_task_dang_cho_nop_tk(row) {
  const tt = String(row?.trang_thai || '').toLowerCase();
  return ['chua_nhan', 'dang_lam', 'can_lam_lai', 'can_nop_lai', 'yeu_cau_nop_lai', 'lam_lai'].includes(tt);
}

function lay_moc_reset_nop_task_tk(row) {
  const ds = [
    row?.ngay_yeu_cau_gui_lai,
    row?.ngay_huy_duyet,
    row?.ngay_giao_lai,
  ]
    .map(ngay_tk)
    .filter(Boolean)
    .sort((a, b) => b - a);
  return ds[0] ? ds[0].toISOString() : '';
}

function ngay_sau_moc_tk(ngay, moc) {
  const d = ngay_tk(ngay);
  const m = ngay_tk(moc);
  if (!d) return false;
  return !m || d >= m;
}

function la_bai_nop_task_thong_ke(bl) {
  if (!bl) return false;
  if (typeof la_bai_nop_task === 'function' && la_bai_nop_task(bl)) return true;
  const loai = bl.loai || bl.type || bl.loai_binh_luan || '';
  const noiDung = String(bl.noi_dung || bl.noi_dung_html || '').toLowerCase();
  return !!(
    bl.trang_thai_task === 'da_nop' ||
    loai === 'task_submission' ||
    loai === 'nop_task' ||
    loai === 'nộp_task' ||
    (loai === 'task_update' && noiDung.includes('nộp task'))
  );
}

function tim_ngay_nop_tu_binh_luan_tk(b, tenDangNhap, sauNgay = '', truocNgay = '') {
  const mocSau = ngay_tk(sauNgay);
  const mocTruoc = ngay_tk(truocNgay);
  const ds = (giao_dien.binh_luan?.[b?.id] || [])
    .filter(bl => la_bai_nop_task_thong_ke(bl) && bl.tac_gia === tenDangNhap)
    .map(bl => bl.ngay_tao || bl.created_at || bl.ngay_cap_nhat)
    .filter(Boolean)
    .filter(ngay => {
      const d = ngay_tk(ngay);
      if (!d) return false;
      if (mocSau && d < mocSau) return false;
      // Khi task đã được duyệt, chỉ lấy bài nộp trước/lúc duyệt để tránh lấy nhầm bài nộp cũ/mới ngoài lần duyệt đó.
      if (mocTruoc && d > mocTruoc) return false;
      return true;
    })
    .sort((a, c) => new Date(c) - new Date(a));
  return ds[0] || '';
}

function ngay_nop_hieu_luc_thong_ke(row, b, truocNgay = '') {
  const mocReset = lay_moc_reset_nop_task_tk(row);
  const coRowGoc = row?._co_row_goc !== false;
  const daNopTheoTrangThai = trang_thai_task_da_nop_tk(row);
  const dangChoNopTheoTrangThai = trang_thai_task_dang_cho_nop_tk(row);
  const mocTruoc = ngay_tk(truocNgay);

  if (row?.ngay_nop && ngay_sau_moc_tk(row.ngay_nop, mocReset)) {
    const dNop = ngay_tk(row.ngay_nop);
    if (!mocTruoc || (dNop && dNop <= mocTruoc)) return row.ngay_nop;
  }

  // Nếu dữ liệu cá nhân hiện tại nói rõ là chưa nhận/đang làm/cần nộp lại,
  // không lấy bài nộp cũ trước khi giao lại/yêu cầu nộp lại để tránh tính nhầm thành chờ duyệt.
  if (coRowGoc && dangChoNopTheoTrangThai && !daNopTheoTrangThai) return '';

  const tuBinhLuan = tim_ngay_nop_tu_binh_luan_tk(b, row?.ten_dang_nhap, mocReset, truocNgay);
  if (tuBinhLuan) return tuBinhLuan;

  // Không dùng ngay_cap_nhat để suy đoán bài nộp đang chờ duyệt.
  // Một số task test/đã xóa hoặc log cũ có thể để trạng thái da_nop nhưng không còn bài nộp hợp lệ,
  // nếu lấy ngay_cap_nhat sẽ sinh ra "chờ duyệt đúng hạn" giả trong thống kê.
  return '';
}

function nop_sau_deadline_tk(ngayNop, deadline) {
  const nop = ngay_tk(ngayNop);
  const dl = ngay_tk(deadline);
  if (!nop || !dl) return false;
  return nop > dl;
}

function duyet_muon_sau_khi_nop_dung_han_tk(ngayNop, ngayDuyet, deadline) {
  const nop = ngay_tk(ngayNop);
  const duyet = ngay_tk(ngayDuyet);
  const dl = ngay_tk(deadline);
  if (!nop || !duyet || !dl) return false;
  return nop <= dl && duyet > dl;
}

function dang_can_nop_lai_tk(row, b) {
  const ngayYeuCau = lay_ngay_yeu_cau_nop_lai_tk(row);
  if (!ngayYeuCau || row?.trang_thai === 'hoan_thanh') return false;
  const ngayNop = ngay_nop_hieu_luc_thong_ke(row, b);
  const dYC = ngay_tk(ngayYeuCau);
  const dNop = ngay_tk(ngayNop);
  if (row?.trang_thai === 'da_nop' && dYC && dNop && dNop > dYC) return false;
  return true;
}

function dam_bao_stats(stats, tdl) {
  if (!tdl) return null;
  if (!stats[tdl]) stats[tdl] = tao_stats_rong(lay_ten(tdl) || tdl);
  return stats[tdl];
}

function cong_so_luong_tk(stats, tdl, truong, so = 1) {
  const st = dam_bao_stats(stats, tdl);
  if (!st) return;
  st[truong] = (st[truong] || 0) + so;
}

function tao_khoa_thong_ke(parts) {
  return parts.map(p => String(p ?? '')).join('|');
}

function cong_hanh_dong_quan_ly_tk(stats, tdl, truong, ngay, trongKhoang, daTinh, keyParts, so = 1) {
  if (!tdl || !ngay || !trongKhoang(ngay)) return false;
  const key = tao_khoa_thong_ke(keyParts || [truong, tdl, ngay]);
  if (daTinh?.has(key)) return false;
  daTinh?.add(key);
  cong_so_luong_tk(stats, tdl, truong, so);
  return true;
}

function lay_ds_nguoi_nhan_task_tk(b, thanhVien) {
  const tvHoatDong = (thanhVien || [])
    .filter(t => t.trang_thai === 'dang_hoat_dong')
    .map(t => t.ten_dang_nhap)
    .filter(Boolean);
  const dsNguoiNhan = typeof lay_ds_nguoi_nhan === 'function'
    ? lay_ds_nguoi_nhan(b)
    : (Array.isArray(b.nguoi_nhan) ? b.nguoi_nhan : []);
  const guiToanNhom = (typeof la_gui_toan_nhom === 'function' && la_gui_toan_nhom(b)) || (dsNguoiNhan || []).includes('toan_nhom') || b?.gui_toan_nhom;
  if (guiToanNhom) return [...new Set(tvHoatDong)];
  return [...new Set((dsNguoiNhan || []).filter(t => t && t !== 'toan_nhom'))];
}

function danh_sach_thanh_vien_task_tk(b, thanhVien) {
  const rowsNguon = typeof danh_sach_trang_thai_ca_nhan_hieu_luc === 'function'
    ? danh_sach_trang_thai_ca_nhan_hieu_luc(b)
    : (Array.isArray(b.trang_thai_ca_nhan) ? b.trang_thai_ca_nhan : []);
  const rows = (rowsNguon || [])
    .map(r => (typeof r === 'string' ? { ten_dang_nhap: r, trang_thai: 'chua_nhan' } : (r || {})))
    .filter(r => r.ten_dang_nhap);
  const mapRows = new Map(rows.map(r => [r.ten_dang_nhap, r]));
  const dsNhan = lay_ds_nguoi_nhan_task_tk(b, thanhVien);

  // Fallback từ bài nộp/phản hồi cũ chỉ dùng cho task cũ bị thiếu hẳn dữ liệu người nhận.
  // Nếu task hiện tại đã có danh sách người nhận/trạng thái cá nhân, không tự thêm người từ bình luận cũ,
  // tránh trường hợp task đã xóa/test hoặc bài nộp cũ làm phát sinh "chờ duyệt" giả.
  const coDuLieuNguoiNhanHienTai = dsNhan.length > 0 || rows.length > 0;
  const tuBinhLuan = coDuLieuNguoiNhanHienTai ? [] : (giao_dien.binh_luan?.[b?.id] || [])
    .filter(la_bai_nop_task_thong_ke)
    .map(bl => bl.tac_gia)
    .filter(Boolean);

  const dsTen = [...new Set([...dsNhan, ...rows.map(r => r.ten_dang_nhap), ...tuBinhLuan])];
  return dsTen.map(tdl => ({
    ...(mapRows.get(tdl) || {}),
    ten_dang_nhap: tdl,
    _co_row_goc: mapRows.has(tdl),
    trang_thai: (mapRows.get(tdl) || {}).trang_thai || 'chua_nhan',
  }));
}

function so_nguoi_duoc_giao_task_tk(b, thanhVien) {
  return danh_sach_thanh_vien_task_tk(b, thanhVien).length || lay_ds_nguoi_nhan_task_tk(b, thanhVien).length || 0;
}

async function dam_bao_binh_luan_task_cho_thong_ke(tasks) {
  const nhomId = typeof nhom_id_hien_tai === 'function' ? nhom_id_hien_tai() : Number(nhom_hien_tai()?.id);
  if (!nhomId || typeof api_lay_binh_luan_bai_viet !== 'function') return;
  const taskIdsHopLe = lay_task_ids_hop_le_thong_ke_tk(tasks);
  const canTai = (tasks || []).filter(b => {
    const id = lay_id_bai_thong_ke_tk(b);
    return id !== null && taskIdsHopLe.has(id) && !Array.isArray(giao_dien.binh_luan?.[id]);
  });
  if (!canTai.length) return;
  const ketQua = await Promise.allSettled(canTai.map(async b => {
    const id = lay_id_bai_thong_ke_tk(b);
    if (id === null || !taskIdsHopLe.has(id)) return;
    const ds = await api_lay_binh_luan_bai_viet(nhomId, id);
    if (typeof cap_nhat_state_binh_luan === 'function') cap_nhat_state_binh_luan(id, ds);
    else giao_dien.binh_luan[id] = Array.isArray(ds) ? ds : [];
  }));
  ketQua.forEach((kq, idx) => {
    if (kq.status === 'rejected') console.error('Lỗi tải bình luận task phục vụ thống kê:', canTai[idx]?.id, kq.reason);
  });
}

function cap_nhat_thuc_hien_task_tk(stats, b, row, trongKhoang) {
  const tdl = row?.ten_dang_nhap;
  if (!tdl) return { hoanThanh: 0, treHan: 0 };
  const deadline = deadline_hieu_luc_thong_ke(row, b);
  const ngayDuyet = row?.ngay_duyet || (row?.trang_thai === 'hoan_thanh' ? row?.ngay_cap_nhat : '');
  const ngayNop = ngay_nop_hieu_luc_thong_ke(row, b, row?.trang_thai === 'hoan_thanh' ? ngayDuyet : '');
  // Trễ của thành viên chỉ xét theo thời điểm NỘP so với deadline hiệu lực, không dùng ngày duyệt.
  const biNopTre = nop_sau_deadline_tk(ngayNop, deadline);
  const canNopLai = dang_can_nop_lai_tk(row, b);
  const daHoanThanh = row?.trang_thai === 'hoan_thanh';
  const daNop = !!ngayNop || daHoanThanh;
  let hoanThanh = 0;
  let treHan = 0;

  if (daNop) cong_so_luong_tk(stats, tdl, 'task_da_nop', 1);

  if (canNopLai) {
    const ngayYeuCau = lay_ngay_yeu_cau_nop_lai_tk(row);
    if (ngayYeuCau && trongKhoang(ngayYeuCau)) cong_so_luong_tk(stats, tdl, 'can_nop_lai', 1);
    const dl = ngay_tk(deadline);
    if (dl && dl < new Date() && trongKhoang(deadline)) {
      cong_so_luong_tk(stats, tdl, 'tre_han', 1);
      treHan++;
    }
    return { hoanThanh, treHan };
  }

  if (row?.trang_thai === 'hoan_thanh') {
    const mocTinh = ngayDuyet || ngayNop || row?.ngay_cap_nhat || b?.ngay_cap_nhat || b?.ngay_tao;
    if (mocTinh && trongKhoang(mocTinh)) {
      if (biNopTre) {
        cong_so_luong_tk(stats, tdl, 'task_duyet_tre', 1);
        cong_so_luong_tk(stats, tdl, 'nop_tre', 1);
      } else {
        cong_so_luong_tk(stats, tdl, 'task_duyet_dung_han', 1);
      }
      if (!ngayNop && deadline) cong_so_luong_tk(stats, tdl, 'thieu_moc_nop', 1);
      hoanThanh++;
    }
    return { hoanThanh, treHan };
  }

  if (daNop) {
    const mocTinh = ngayNop || row?.ngay_cap_nhat || b?.ngay_cap_nhat;
    if (mocTinh && trongKhoang(mocTinh)) {
      if (biNopTre) {
        cong_so_luong_tk(stats, tdl, 'cho_duyet_tre', 1);
        cong_so_luong_tk(stats, tdl, 'nop_tre', 1);
      } else {
        cong_so_luong_tk(stats, tdl, 'cho_duyet_dung_han', 1);
      }
    }
    return { hoanThanh, treHan };
  }

  const dl = ngay_tk(deadline);
  if (dl && dl < new Date() && trongKhoang(deadline)) {
    cong_so_luong_tk(stats, tdl, 'tre_han', 1);
    treHan++;
  }
  return { hoanThanh, treHan };
}

function tinh_diem_dong_gop_tk(s) {
  s.diem_thuc_hien = (s.task_duyet_dung_han || 0) * DIEM_THONG_KE_DONG_GOP.task_duyet_dung_han
    + (s.task_duyet_tre || 0) * DIEM_THONG_KE_DONG_GOP.task_duyet_tre
    + (s.cho_duyet_dung_han || 0) * DIEM_THONG_KE_DONG_GOP.cho_duyet_dung_han
    + (s.cho_duyet_tre || 0) * DIEM_THONG_KE_DONG_GOP.cho_duyet_tre
    + (s.tre_han || 0) * DIEM_THONG_KE_DONG_GOP.tre_deadline;
  s.diem_quan_ly = (s.tao_task || 0) * DIEM_THONG_KE_DONG_GOP.tao_task
    + (s.giao_task || 0) * DIEM_THONG_KE_DONG_GOP.giao_task
    + (s.duyet || 0) * DIEM_THONG_KE_DONG_GOP.duyet
    + (s.yeu_cau_lai || 0) * DIEM_THONG_KE_DONG_GOP.yeu_cau_lai
    + (s.giao_lai || 0) * DIEM_THONG_KE_DONG_GOP.giao_lai
    + (s.gia_han || 0) * DIEM_THONG_KE_DONG_GOP.gia_han
    + (s.duyet_muon || 0) * DIEM_THONG_KE_DONG_GOP.duyet_muon;
  s.diem = Math.max(0, s.diem_thuc_hien + s.diem_quan_ly);
}

function ds_muc_tk(items) {
  const ds = items.filter(x => (x.val || 0) > 0);
  return ds.length ? ds.map(x => `${x.val} ${x.label}`) : [];
}

function tom_tat_thanh_vien_tk(s) {
  const thucHien = ds_muc_tk([
    { val: s.task_duyet_dung_han, label: 'đúng hạn' },
    { val: s.task_duyet_tre, label: 'nộp trễ' },
    { val: s.cho_duyet_dung_han + s.cho_duyet_tre, label: 'chờ duyệt' },
    { val: s.can_nop_lai, label: 'cần nộp lại' },
    { val: s.tre_han, label: 'trễ hạn' },
  ]);
  const quanLy = ds_muc_tk([
    { val: s.tao_task, label: 'tạo task' },
    { val: s.giao_task, label: 'giao task' },
    { val: s.duyet, label: 'duyệt' },
    { val: s.yeu_cau_lai, label: 'yêu cầu nộp lại' },
    { val: s.giao_lai, label: 'giao lại' },
    { val: s.gia_han, label: 'gia hạn' },
    { val: s.duyet_muon, label: 'duyệt muộn' },
  ]);
  const dong = [];
  if (thucHien.length) dong.push(`Thực hiện: ${thucHien.slice(0, 3).join(', ')}`);
  if (quanLy.length) dong.push(`Quản lý: ${quanLy.slice(0, 3).join(', ')}`);
  return dong.length ? dong.join(' · ') : 'Chưa có hoạt động';
}

function dinh_dang_diem_tk(v) {
  const n = Number(v || 0);
  if (!Number.isFinite(n)) return '0';
  if (Number.isInteger(n)) return String(n);
  return n.toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
}

function render_dong_diem_tk(label, diemMoiLuot, soLuong, donVi = '') {
  const so = Number(soLuong || 0);
  if (so <= 0) return '';
  const hienThiSo = `${so}${donVi ? ' ' + donVi : ''}`;
  const diemText = diemMoiLuot > 0 ? `+${dinh_dang_diem_tk(diemMoiLuot)}` : dinh_dang_diem_tk(diemMoiLuot);
  return `<div class="tk-detail-row"><span>${escape_html(label)}</span><b>${escape_html(diemText)}</b><em>${escape_html(hienThiSo)}</em></div>`;
}

function ty_le_dong_gop_tk(giaTri, tongDiem) {
  if (!tongDiem || tongDiem <= 0) return 0;
  return Math.max(0, Number(giaTri || 0) / tongDiem * 100);
}

function dinh_dang_phan_tram_tk(v) {
  const n = Number(v || 0);
  if (!Number.isFinite(n) || !n) return '0%';
  return `${n.toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1')}%`;
}

function render_nhom_diem_tk(tieuDe, tongDiemNhom, tongDiemChung, rows, emptyText) {
  const htmlRows = rows.filter(Boolean).join('');
  const pct = dinh_dang_phan_tram_tk(ty_le_dong_gop_tk(tongDiemNhom, tongDiemChung));
  return `<div class="tk-detail-group">
    <div class="tk-detail-group-title">${escape_html(tieuDe)}: ${pct}</div>
    ${htmlRows || `<div class="tk-detail-empty">${escape_html(emptyText)}</div>`}
  </div>`;
}

function render_chi_tiet_thanh_vien_tk(s, laTruong, tongDiemChung = 0) {
  const thucHien = render_nhom_diem_tk('Thực hiện task', s.diem_thuc_hien || 0, tongDiemChung, [
    render_dong_diem_tk('Task hoàn thành đúng hạn', DIEM_THONG_KE_DONG_GOP.task_duyet_dung_han, s.task_duyet_dung_han),
    render_dong_diem_tk('Task hoàn thành nộp trễ', DIEM_THONG_KE_DONG_GOP.task_duyet_tre, s.task_duyet_tre),
    render_dong_diem_tk('Task chờ duyệt đúng hạn', DIEM_THONG_KE_DONG_GOP.cho_duyet_dung_han, s.cho_duyet_dung_han),
    render_dong_diem_tk('Task nộp trễ chờ duyệt', DIEM_THONG_KE_DONG_GOP.cho_duyet_tre, s.cho_duyet_tre),
    render_dong_diem_tk('Cần nộp lại', 0, s.can_nop_lai, 'lần'),
    render_dong_diem_tk('Trễ deadline', DIEM_THONG_KE_DONG_GOP.tre_deadline, s.tre_han, 'lần'),
  ], 'Không có hoạt động thực hiện');
  const quanLy = render_nhom_diem_tk('Quản lý task', s.diem_quan_ly || 0, tongDiemChung, [
    render_dong_diem_tk('Task đã tạo', DIEM_THONG_KE_DONG_GOP.tao_task, s.tao_task),
    render_dong_diem_tk('Lượt giao task', DIEM_THONG_KE_DONG_GOP.giao_task, s.giao_task),
    render_dong_diem_tk('Lượt duyệt', DIEM_THONG_KE_DONG_GOP.duyet, s.duyet),
    render_dong_diem_tk('Yêu cầu nộp lại', DIEM_THONG_KE_DONG_GOP.yeu_cau_lai, s.yeu_cau_lai),
    render_dong_diem_tk('Gia hạn', DIEM_THONG_KE_DONG_GOP.gia_han, s.gia_han),
    render_dong_diem_tk('Giao lại', DIEM_THONG_KE_DONG_GOP.giao_lai, s.giao_lai),
    render_dong_diem_tk('Duyệt muộn', DIEM_THONG_KE_DONG_GOP.duyet_muon, s.duyet_muon),
  ], 'Không có hoạt động quản lý');
  const tong = `<div class="tk-detail-total">Mức độ tham gia tổng: ${dinh_dang_phan_tram_tk(ty_le_dong_gop_tk(s.diem || 0, tongDiemChung))}</div>`;
  const canhBao = s.thieu_moc_nop ? `<div class="tk-detail-note">${s.thieu_moc_nop} task cũ thiếu mốc ngày nộp; thống kê không phạt trễ theo ngày duyệt.</div>` : '';
  if (!(s.diem || 0) && !(s.tre_han || 0) && !(s.can_nop_lai || 0)) return '<div class="tk-no-contribution">Chưa có hoạt động</div>';
  return `<div class="tk-member-detail-body">${thucHien}${quanLy}${tong}${canhBao}</div>`;
}

async function tinh_thong_ke_noi_bo(tuNgay, denNgay) {
  const trongKhoang = ngay => trong_khoang_tk(ngay, tuNgay, denNgay);
  const truongNhom = nhom_hien_tai()?.truong_nhom;
  const thanhVien = (typeof ds_thanh_vien_hien_tai === 'function' ? ds_thanh_vien_hien_tai() : []).filter(t => t.trang_thai === 'dang_hoat_dong');
  const stats = {};
  const hanhDongDaTinh = new Set();
  const mocGiaoDaCoLichSu = new Set();
  thanhVien.forEach(tv => { stats[tv.ten_dang_nhap] = tao_stats_rong(tv.ho_ten || tv.ten_dang_nhap); });

  don_dep_binh_luan_khong_con_bai_thong_ke_tk();
  const bais = typeof ds_bai_viet_hien_tai === 'function' ? ds_bai_viet_hien_tai() : [];
  const tasks = lay_tasks_hop_le_thong_ke_tk(bais);
  const taskIdsHopLe = lay_task_ids_hop_le_thong_ke_tk(tasks);
  await dam_bao_binh_luan_task_cho_thong_ke(tasks);

  const taskHoanThanhCaNhan = { count: 0 };
  let taskTreHan = 0;

  tasks.forEach(b => {
    const taskId = lay_id_bai_thong_ke_tk(b);
    if (taskId === null || !taskIdsHopLe.has(taskId)) return;
    const tacGia = b.tac_gia;
    const rowsCaNhan = danh_sach_thanh_vien_task_tk(b, thanhVien);
    const ngayTao = b.ngay_tao || b.created_at;
    if (trongKhoang(ngayTao)) {
      cong_so_luong_tk(stats, tacGia, 'tao_task', 1);
      cong_so_luong_tk(stats, tacGia, 'giao_task', rowsCaNhan.length || so_nguoi_duoc_giao_task_tk(b, thanhVien));
    }

    (Array.isArray(b.lich_su_giao) ? b.lich_su_giao : []).forEach((moc, idx) => {
      const kieu = moc?.kieu === 'gia_han' ? 'gia_han' : (moc?.kieu === 'giao_lai' ? 'giao_lai' : '');
      if (!kieu || !moc?.nguoi_giao) return;
      const thoiGian = moc.thoi_gian || moc.ngay_tao || b.ngay_cap_nhat || b.ngay_tao;
      const keyChung = tao_khoa_thong_ke([b.id, kieu, moc.nguoi_giao, thoiGian]);
      mocGiaoDaCoLichSu.add(keyChung);
      if (idx === 0) return;
      cong_hanh_dong_quan_ly_tk(stats, moc.nguoi_giao, kieu, thoiGian, trongKhoang, hanhDongDaTinh, ['lich_su_giao', keyChung]);
    });

    rowsCaNhan.forEach(row => {
      if (!row?.ten_dang_nhap) return;
      if (trongKhoang(ngayTao)) cong_so_luong_tk(stats, row.ten_dang_nhap, 'task_duoc_giao', 1);

      const ketQuaRow = cap_nhat_thuc_hien_task_tk(stats, b, row, trongKhoang);
      taskHoanThanhCaNhan.count += ketQuaRow.hoanThanh;
      taskTreHan += ketQuaRow.treHan;

      const ngayDuyet = row.ngay_duyet || (row.trang_thai === 'hoan_thanh' ? row.ngay_cap_nhat : '');
      const nguoiDuyet = row.nguoi_duyet || (row.trang_thai === 'hoan_thanh' ? tacGia : '');
      cong_hanh_dong_quan_ly_tk(stats, nguoiDuyet, 'duyet', ngayDuyet, trongKhoang, hanhDongDaTinh, ['duyet', b.id, row.ten_dang_nhap, nguoiDuyet, ngayDuyet]);
      const ngayNopDuyetMuon = ngay_nop_hieu_luc_thong_ke(row, b, ngayDuyet);
      const deadlineDuyetMuon = deadline_hieu_luc_thong_ke(row, b);
      if (duyet_muon_sau_khi_nop_dung_han_tk(ngayNopDuyetMuon, ngayDuyet, deadlineDuyetMuon)) {
        cong_hanh_dong_quan_ly_tk(stats, nguoiDuyet, 'duyet_muon', ngayDuyet, trongKhoang, hanhDongDaTinh, ['duyet_muon', b.id, row.ten_dang_nhap, nguoiDuyet, ngayDuyet]);
      }

      if (row.nguoi_yeu_cau_gui_lai && row.ngay_yeu_cau_gui_lai) {
        cong_hanh_dong_quan_ly_tk(stats, row.nguoi_yeu_cau_gui_lai, 'yeu_cau_lai', row.ngay_yeu_cau_gui_lai, trongKhoang, hanhDongDaTinh, ['yeu_cau_lai', b.id, row.ten_dang_nhap, row.nguoi_yeu_cau_gui_lai, row.ngay_yeu_cau_gui_lai]);
      } else if (row.nguoi_huy_duyet && row.ngay_huy_duyet) {
        cong_hanh_dong_quan_ly_tk(stats, row.nguoi_huy_duyet, 'yeu_cau_lai', row.ngay_huy_duyet, trongKhoang, hanhDongDaTinh, ['yeu_cau_lai', b.id, row.ten_dang_nhap, row.nguoi_huy_duyet, row.ngay_huy_duyet]);
      }

      const keyGiaoLai = tao_khoa_thong_ke([b.id, 'giao_lai', row.nguoi_giao_lai, row.ngay_giao_lai]);
      if (!mocGiaoDaCoLichSu.has(keyGiaoLai)) {
        cong_hanh_dong_quan_ly_tk(stats, row.nguoi_giao_lai, 'giao_lai', row.ngay_giao_lai, trongKhoang, hanhDongDaTinh, ['row_giao_lai', keyGiaoLai, row.ten_dang_nhap]);
      }

      const keyGiaHan = tao_khoa_thong_ke([b.id, 'gia_han', row.nguoi_gia_han, row.ngay_gia_han]);
      if (!mocGiaoDaCoLichSu.has(keyGiaHan)) {
        cong_hanh_dong_quan_ly_tk(stats, row.nguoi_gia_han, 'gia_han', row.ngay_gia_han, trongKhoang, hanhDongDaTinh, ['row_gia_han', keyGiaHan, row.ten_dang_nhap]);
      }
    });
  });

  Object.values(stats).forEach(tinh_diem_dong_gop_tk);

  const rowsData = Object.entries(stats)
    .sort((a, b) => (b[1].diem || 0) - (a[1].diem || 0) || (a[0] === truongNhom ? -1 : 0) - (b[0] === truongNhom ? -1 : 0));

  const tongDiem = rowsData.reduce((sum, [, s]) => sum + (s.diem || 0), 0);
  const rowsTV = rowsData.map(([tdl, s]) => {
    const pct = tongDiem ? ty_le_dong_gop_tk(s.diem || 0, tongDiem) : 0;
    const laTruong = tdl === truongNhom;
    const tomTat = tom_tat_thanh_vien_tk(s);
    const chiTiet = render_chi_tiet_thanh_vien_tk(s, laTruong, tongDiem);
    return `<details class="tk-member-accordion ${laTruong ? 'tk-leader' : ''}">
      <summary>
        <div class="tk-member-cell">
          <div class="avatar tk-avatar">${avatar_chu(s.ten)}</div>
          <div>
            <div class="tk-member-name">${escape_html(s.ten)}</div>
            <div class="tk-role">${laTruong ? 'Trưởng nhóm' : 'Thành viên'}</div>
          </div>
        </div>
        <div class="tk-member-summary-main">
          <div class="tk-mini-progress-top"><b>Mức độ tham gia: ${dinh_dang_phan_tram_tk(pct)}</b><span>${escape_html(tomTat)}</span></div>
          <div class="tk-progress-bar"><i style="width:${pct > 0 ? Math.max(2, pct) : 0}%"></i></div>
        </div>
      </summary>
      ${chiTiet}
    </details>`;
  }).join('');

  const quickStats = [
    { label: 'Tổng task', val: tasks.length },
    { label: 'Task đã duyệt', val: taskHoanThanhCaNhan.count },
    { label: 'Trễ hạn', val: taskTreHan, warn: taskTreHan > 0 },
  ];

  return `
    <div class="tk-summary-line tk-summary-minimal">
      ${quickStats.map(c => `<div class="tk-summary-pill ${c.warn ? 'tk-warn-pill' : ''}"><b>${c.val}</b><span>${c.label}</span></div>`).join('')}
    </div>
    ${render_bieu_do_dong_gop_tk(rowsData.filter(([, s]) => (s.diem || 0) > 0), tongDiem)}
    ${rowsTV ? `<details class="tk-detail-toggle" open><summary>Xem chi tiết thành viên</summary><div class="tk-mini-list">${rowsTV}</div></details>` : '<div style="color:var(--text-2);font-size:13px;text-align:center;padding:12px 0">Không có dữ liệu thành viên.</div>'}
  `;
}

async function tinh_thong_ke() {
  const tuNgayEl = document.getElementById('tk_tu_ngay');
  const denNgayEl = document.getElementById('tk_den_ngay');
  const ketQua = document.getElementById('ket_qua_thong_ke');
  if (!tuNgayEl || !denNgayEl || !ketQua) return;

  const tuNgay = new Date(tuNgayEl.value + 'T00:00:00');
  const denNgay = new Date(denNgayEl.value + 'T23:59:59');
  if (isNaN(tuNgay) || isNaN(denNgay) || tuNgay > denNgay) {
    ketQua.innerHTML = '<div style="color:var(--red,#e53);font-size:13px">Vui lòng chọn khoảng ngày hợp lệ.</div>';
    return;
  }

  const key = tao_key_cache_thong_ke_tk(tuNgayEl.value, denNgayEl.value);
  const thongBaoDangTinh = '<div style="color:var(--text-2);font-size:13px;padding:10px 0">Đang tính thống kê task...</div>';

  if (THONG_KE_NEN_CACHE.key === key && THONG_KE_NEN_CACHE.trang_thai === 'san_sang' && THONG_KE_NEN_CACHE.html) {
    ketQua.innerHTML = THONG_KE_NEN_CACHE.html;
    return;
  }

  if (THONG_KE_NEN_CACHE.key === key && THONG_KE_NEN_CACHE.trang_thai === 'dang_tinh' && THONG_KE_NEN_CACHE.promise) {
    ketQua.innerHTML = thongBaoDangTinh;
    try {
      const html = await THONG_KE_NEN_CACHE.promise;
      if (document.getElementById('tk_tu_ngay')?.value === tuNgayEl.value && document.getElementById('tk_den_ngay')?.value === denNgayEl.value) {
        ketQua.innerHTML = html;
      }
    } catch (e) {
      console.error('Lỗi chờ thống kê nền:', e);
      ketQua.innerHTML = '<div style="color:var(--red,#e53);font-size:13px">Không tính được thống kê. Vui lòng thử lại.</div>';
    }
    return;
  }

  ketQua.innerHTML = thongBaoDangTinh;
  try {
    THONG_KE_NEN_CACHE.key = key;
    THONG_KE_NEN_CACHE.trang_thai = 'dang_tinh';
    THONG_KE_NEN_CACHE.loi = null;
    const html = await tinh_thong_ke_noi_bo(tuNgay, denNgay);
    THONG_KE_NEN_CACHE.html = html;
    THONG_KE_NEN_CACHE.trang_thai = 'san_sang';
    ketQua.innerHTML = html;
  } catch (e) {
    THONG_KE_NEN_CACHE.trang_thai = 'loi';
    THONG_KE_NEN_CACHE.loi = e;
    console.error('Lỗi tính thống kê:', e);
    ketQua.innerHTML = '<div style="color:var(--red,#e53);font-size:13px">Không tính được thống kê. Vui lòng thử lại.</div>';
  } finally {
    THONG_KE_NEN_CACHE.promise = null;
  }
}

