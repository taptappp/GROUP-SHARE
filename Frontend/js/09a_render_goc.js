// Render - vong render va feed
/* ═══════════════════════════════════════════════
   RENDER FUNCTIONS
═══════════════════════════════════════════════ */
function lay_render_shell_key(u) {
  if (!u) return `auth:${giao_dien.che_do_auth}`;
  const nhomId = nhom_id_hien_tai() || 'none';
  const drawerKey = giao_dien.drawer ? `${giao_dien.drawer.kieu}:${giao_dien.drawer.id || ''}` : 'none';
  const desktop = dang_desktop() ? 'desktop' : 'mobile';
  const modalTao = document.getElementById('modal_tao')?.classList.contains('mo') ? 'modal-tao' : '';
  const modalNhom = document.getElementById('modal_nhom')?.classList.contains('mo') ? 'modal-nhom' : '';
  // Bộ lọc nằm ở header, không nằm trong section.feed.
  // Vì vậy khi mở/đóng/chọn bộ lọc phải đổi shellKey để render lại header,
  // tránh lỗi popup lọc không mở hoặc nhãn lọc không cập nhật.
  const filterKey = [
    giao_dien.menu_loc || '',
    giao_dien.mo_goi_y_ngay ? 'goi-y' : '',
    (giao_dien.tim_nguoi_gui || []).join(','),
    (giao_dien.tim_nguoi_nhan || []).join(','),
    giao_dien.tim_ngay_tu || '',
    giao_dien.tim_ngay_den || '',
    giao_dien.nhanh_ngay || '',
  ].join('|');
  return `app:${u.ten_dang_nhap}:${nhomId}:${drawerKey}:${desktop}:${modalTao}:${modalNhom}:${filterKey}`;
}

function cap_nhat_render_nhe() {
  render_feed();

  if (dang_desktop()) {
    const panelBody = document.querySelector('.panel-phai-body');
    if (panelBody && giao_dien.drawer) panelBody.innerHTML = render_panel_phai();
  } else if (giao_dien.drawer) {
    const drawer = document.getElementById('drawer');
    if (drawer && drawer.classList.contains('mo')) {
      drawer.innerHTML = render_drawer(giao_dien.drawer.kieu, giao_dien.drawer.id);
    }
  }
}

function cap_nhat_drawer_hien_tai() {
  if (!giao_dien.drawer) return;

  if (dang_desktop()) {
    const panelBody = document.querySelector('.panel-phai-body');
    if (panelBody) panelBody.innerHTML = render_panel_phai();
    return;
  }

  const drawer = document.getElementById('drawer');
  const drawerBack = document.getElementById('drawer_back');
  if (!drawer) return;
  drawer.classList.add('mo');
  if (drawerBack) drawerBack.classList.add('mo');
  drawer.innerHTML = render_drawer(giao_dien.drawer.kieu, giao_dien.drawer.id);
}

function render() {
  const u = nguoi_hien_tai();
  const root = document.getElementById('ung_dung');
  const modal = document.getElementById('modal_tao');
  const modalNhom = document.getElementById('modal_nhom');
  const drawer = document.getElementById('drawer');
  const drawerBack = document.getElementById('drawer_back');
  const desktop = dang_desktop();
  const modalDangMo = modal?.classList.contains('mo');
  const modalNhomDangMo = modalNhom?.classList.contains('mo');
  const drawerDangMo = drawer?.classList.contains('mo') && giao_dien.drawer;
  const shellKey = lay_render_shell_key(u);

  // Nếu layout chính không đổi, chỉ update feed/panel thay vì rebuild toàn bộ DOM.
  if (u && root?.querySelector('.khung') && render_shell_key === shellKey && !modalDangMo && !modalNhomDangMo) {
    cap_nhat_render_nhe();
    return;
  }

  if (root) root.innerHTML = !u ? man_hinh_auth() : man_hinh_chinh(u);
  render_shell_key = shellKey;

  if (!u) {
    giao_dien.drawer = null;
    if (modal) modal.classList.remove('mo');
    if (modalNhom) modalNhom.classList.remove('mo');
    if (drawer) drawer.classList.remove('mo');
    if (drawerBack) drawerBack.classList.remove('mo');
    return;
  }

  if (modalDangMo) { modal.classList.add('mo'); render_form_tao(); } else modal.classList.remove('mo');
  if (modalNhomDangMo) { modalNhom.classList.add('mo'); render_form_tao_nhom(); } else modalNhom.classList.remove('mo');

  if (!desktop && giao_dien.drawer) {
    drawer.classList.add('mo');
    drawerBack.classList.add('mo');
    drawer.innerHTML = render_drawer(giao_dien.drawer.kieu, giao_dien.drawer.id);
  } else if (drawerDangMo) {
    drawer.classList.remove('mo');
    drawerBack.classList.remove('mo');
  } else {
    drawer.classList.remove('mo');
    drawerBack.classList.remove('mo');
  }
}


function dam_bao_style_skeleton() {
  if (document.getElementById('gs_skeleton_style')) return;
  const style = document.createElement('style');
  style.id = 'gs_skeleton_style';
  style.textContent = `
    .skeleton-card{pointer-events:none;overflow:hidden}
    .sk{display:block;border-radius:999px;background:linear-gradient(90deg,rgba(148,163,184,.16),rgba(148,163,184,.32),rgba(148,163,184,.16));background-size:220% 100%;animation:gs-shimmer 1.1s ease-in-out infinite}
    .sk-avatar{width:42px;height:42px;border-radius:50%}
    .sk-line{height:12px}
    @keyframes gs-shimmer{0%{background-position:220% 0}100%{background-position:-220% 0}}
  `;
  document.head.appendChild(style);
}

function render_skeleton_feed() {
  dam_bao_style_skeleton();
  return Array.from({ length: 3 }).map(() => `
    <article class="the skeleton-card" aria-hidden="true">
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:14px">
        <div class="sk sk-avatar"></div>
        <div style="flex:1">
          <div class="sk sk-line" style="width:34%;height:12px"></div>
          <div class="sk sk-line" style="width:22%;height:10px;margin-top:8px"></div>
        </div>
      </div>
      <div class="sk sk-line" style="width:78%;height:14px"></div>
      <div class="sk sk-line" style="width:96%;height:12px;margin-top:10px"></div>
      <div class="sk sk-line" style="width:66%;height:12px;margin-top:10px"></div>
    </article>`).join('');
}

function render_feed() {
  const u = nguoi_hien_tai();
  const root = document.getElementById('ung_dung');
  if (!u||!root) return render();
  const main = root.querySelector('main.giua');
  if (!main) return render();
  const feed = main.querySelector('section.feed');
  if (!feed) return;
  try {
    if (giao_dien.dang_tai && !giao_dien.bai_viet.length) {
      feed.innerHTML = render_skeleton_feed();
      return;
    }
    if (giao_dien.loi_tai_du_lieu && !giao_dien.bai_viet.length) {
      feed.innerHTML = `<div class="the" style="text-align:center;color:var(--text-2);padding:32px"><div style="font-weight:700;color:var(--text)">Không tải được bảng tin</div><div style="margin-top:6px">${escape_html(giao_dien.loi_tai_du_lieu)}</div><button class="nut-phu" style="margin-top:14px" onclick="tai_du_lieu_ban_dau()">Tải lại</button></div>`;
      return;
    }
    const ds = lay_feed_hien_thi(u);
    feed.innerHTML = ds.map(b=>render_bai(b,u)).join('') || '<div class="the" style="text-align:center;color:var(--text-2);padding:32px">Chưa có nội dung nào.</div>';
  } catch (e) {
    console.error('Lỗi render feed:', e);
    feed.innerHTML = `<div class="the" style="text-align:center;color:var(--text-2);padding:32px"><div style="font-weight:700;color:var(--text)">Lỗi hiển thị bảng tin</div><div style="margin-top:6px">${escape_html(e.message || 'Không xác định')}</div></div>`;
  }
}
