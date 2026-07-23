// Render - man hinh chinh
function man_hinh_chinh(u) {
  const nhomDangChon = nhom_hien_tai();
  const coNhomDangChon = !!nhomDangChon;
  const ds = lay_feed_hien_thi(u);
  const thong_bao = giao_dien.thong_bao;
  const chua_doc = thong_bao.filter(t=>!t.da_doc).length;
  const thanh_vien = coNhomDangChon ? ds_thanh_vien_hien_tai().filter(t=>t.trang_thai==='dang_hoat_dong') : [];
  const dang_hoat_dong = coNhomDangChon ? nhomDangChon.trang_thai==='dang_hoat_dong' : false;
  const tenNhom = coNhomDangChon ? ten_nhom_hien_tai() : 'Bảng tin';
  const moTaNhom = coNhomDangChon ? mo_ta_nhom_hien_tai() : '';
  const dsNhom = giao_dien.nhoms;
  const panelDangMo = giao_dien.drawer?.kieu || '';
  const coPanelPhai = dang_desktop() && !!giao_dien.drawer;
  const coLoiMoiNhan = co_loi_moi_cho(u.ten_dang_nhap);
  const soLoiMoiGui = ds_loi_moi_gui_di().filter(l=>l.trang_thai==='cho_phan_hoi').length;

  return `<div class="khung"><div class="bo-cuc ${coPanelPhai?'co-panel-phai':''}">
    <aside class="side">
      <div class="panel-card profile-panel">
        <div class="profile-card">
          <div class="avatar lg">${avatar_chu(u.ho_ten)}</div>
          <div style="min-width:0;flex:1">
            <div class="profile-name">${escape_html(u.ho_ten)}</div>
            <div class="profile-email">@${escape_html(u.ten_dang_nhap)}</div>
          </div>
        </div>
      </div>

      <div class="panel-card groups-panel">
        <div class="side-section-title"><span>Nhóm của bạn</span></div>
        <div class="group-list">
          ${dsNhom.map(n=>{ const active=Number(n.id)===nhom_id_hien_tai(); return `<div class="group-item ${active?'active':''}" onclick="chon_nhom_api(${n.id})" style="cursor:pointer"><div class="avatar" style="width:36px;height:36px;font-size:12px">${escape_html(avatar_chu(n.ten||'N'))}</div><div style="min-width:0;flex:1"><div class="group-item-head"><strong>${escape_html(n.ten)}</strong>${active&&la_truong_nhom(u.ten_dang_nhap)?`<button type="button" class="group-inline-btn" onclick="event.stopPropagation();chuyen_trang_thai_luu_tru()">${dang_hoat_dong?'Lưu trữ':'Mở lại'}</button>`:''}</div><span>${escape_html(lay_ten(n.truong_nhom)||n.truong_nhom)} · ${n.so_thanh_vien||'?'} thành viên</span></div></div>`; }).join('')||'<div class="mini" style="padding:8px 4px">Bạn chưa tham gia nhóm nào.</div>'}
        </div>
        <div style="margin-top:10px">
          <button class="ghost-row-btn" onclick="tao_nhom_moi()"><span class="icon-inline">${ICON_CONG}</span><span>Tạo nhóm mới</span></button>
        </div>
      </div>

      <div class="panel-card nav-panel">
        <div class="side-section-title"><span>Điều hướng</span></div>
        <div class="menu-list">
          <button class="menu-box-item ${!panelDangMo||panelDangMo==='binh_luan'?'active':''}" onclick="dong_drawer()">
            <span class="menu-icon-round"><span class="icon-inline">${ICON_BINH_LUAN}</span></span>
            <span class="menu-text">Bảng tin</span>
          </button>
          <button class="menu-box-item ${panelDangMo==='thong_bao'?'active':''}" onclick="mo_drawer('thong_bao')">
            <span class="menu-icon-round"><span class="icon-inline">${ICON_BELL}</span></span>
            <span class="menu-text">Thông báo</span>
            ${chua_doc?`<span class="nav-so">${chua_doc}</span>`:''}
          </button>
          <button class="menu-box-item ${panelDangMo==='thanh_vien'?'active':''}" onclick="mo_drawer('thanh_vien')">
            <span class="menu-icon-round"><span class="icon-inline">${ICON_NGUOI}</span></span>
            <span class="menu-text">Thành viên</span>
            <span class="nav-so">${thanh_vien.length}</span>
          </button>
          <button class="menu-box-item ${panelDangMo==='loi_moi'?'active':''}" onclick="mo_drawer('loi_moi')">
            <span class="menu-icon-round"><span class="icon-inline">${ICON_LICH}</span></span>
            <span class="menu-text">Lời mời</span>
            ${coLoiMoiNhan||soLoiMoiGui||ds_loi_moi_cho_duyet().length?`<span class="nav-so">${ds_loi_moi_nhan_duoc().length+soLoiMoiGui+ds_loi_moi_cho_duyet().length}</span>`:''}
          </button>
        </div>
      </div>

      <div class="panel-card account-panel">
        <div class="menu-wrap">
          <button class="side-action-btn" onclick="toggle_menu_tai_khoan(event)">
            <span class="icon-inline">${ICON_NGUOI}</span><span>Tài khoản</span>
          </button>
          <div class="menu" id="menu_tai_khoan">
            <button type="button" onclick="yeu_cau_dang_xuat()"><span class="icon-inline" style="margin-right:8px">${ICON_NGUOI}</span>Đăng xuất</button>
            <div class="menu-sep"></div>
            <button type="button" class="danger" onclick="dong_menu_tai_khoan();xoa_tai_khoan()"><span class="icon-inline" style="margin-right:8px">${ICON_XOA}</span>Xóa tài khoản</button>
          </div>
        </div>
      </div>
    </aside>

    <main class="giua">
      <div class="main-hero">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap">
          <div>
            <h1>${escape_html(tenNhom)}</h1>
            <div class="summary-line">${coNhomDangChon?`${thanh_vien.length} thành viên · <span style="color:${dang_hoat_dong?'var(--green)':'var(--text-2)'}">${dang_hoat_dong?'Đang hoạt động':'Đã lưu trữ'}</span>`:'Bạn chưa tham gia nhóm nào.'}</div>
            ${moTaNhom?`<div class="summary-line" style="margin-top:6px">${escape_html(moTaNhom)}</div>`:''}
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            ${coNhomDangChon&&dang_hoat_dong&&la_thanh_vien(u.ten_dang_nhap)?`<button class="nut-phu" onclick="mo_modal_thong_ke()">Thống kê</button>`:''}
            <button class="nut-chinh" onclick="${coNhomDangChon&&dang_hoat_dong?'mo_modal_tao()':'tao_nhom_moi()'}"><span class="icon-inline">${coNhomDangChon?ICON_EDIT:ICON_CONG}</span> ${coNhomDangChon&&dang_hoat_dong?'Tạo mới':'Tạo nhóm mới'}</button>
          </div>
        </div>

        ${coNhomDangChon?`<div class="search-panel">
          <div class="search-row">
            <div class="tim">
              <span class="icon-inline">${ICON_TIM_KIEM}</span>
              <input id="tim_kiem" placeholder="Tìm kiếm bài viết, nội dung..." value="${escape_html(giao_dien.tim)}" oninput="cap_nhat_tim_feed(this.value)"/>
            </div>
          </div>
          <div class="filter-row">
            <div class="loc-item"><button type="button" class="loc-trigger" onclick="toggle_loc_menu('nguoi_gui',event)"><span class="tao-loc-trigger-text"><span class="icon-inline">${ICON_NGUOI}</span><span>${escape_html(nhan_nguoi_gui_dang_chon())}</span></span><span class="icon-inline">${ICON_CHEVRON}</span></button>${render_popup_nguoi_gui()}</div>
            <div class="loc-item"><button type="button" class="loc-trigger" onclick="toggle_loc_menu('nguoi_nhan',event)"><span class="tao-loc-trigger-text"><span class="icon-inline">${ICON_NGUOI}</span><span>${escape_html(nhan_nguoi_nhan_dang_chon())}</span></span><span class="icon-inline">${ICON_CHEVRON}</span></button>${render_popup_nguoi_nhan()}</div>
            <div class="loc-item"><button type="button" class="loc-trigger" onclick="toggle_loc_menu('ngay_gui',event)"><span class="tao-loc-trigger-text"><span class="icon-inline">${ICON_LICH}</span><span>${escape_html(nhan_ngay_gui_dang_chon())}</span></span><span class="icon-inline">${ICON_CHEVRON}</span></button>${render_popup_ngay_gui()}</div>
            <button class="loc-clear" onclick="xoa_bo_loc_tim_kiem()">Xóa bộ lọc</button>
          </div>
        </div>`:''}
      </div>

      <div class="feed-wrap">
        ${coNhomDangChon&&!dang_hoat_dong?'<div class="banner-luu-tru">Nhóm đang ở chế độ chỉ đọc, bạn không thể đăng bài hoặc bình luận.</div>':''}
        <section class="feed">${coNhomDangChon
          ? (giao_dien.dang_tai && !ds.length
              ? render_skeleton_feed()
              : (giao_dien.loi_tai_du_lieu && !ds.length
                ? `<div class="the" style="text-align:center;color:var(--text-2);padding:32px"><div style="font-weight:700;color:var(--text)">Không tải được bảng tin</div><div style="margin-top:6px">${escape_html(giao_dien.loi_tai_du_lieu)}</div><button class="nut-phu" style="margin-top:14px" onclick="tai_du_lieu_ban_dau()">Tải lại</button></div>`
                : (ds.map(b=>render_bai(b,u)).join('')||'<div class="the" style="text-align:center;color:var(--text-2);padding:32px 20px"><div style="font-size:32px;margin-bottom:8px">📭</div><div style="font-weight:600">Chưa có nội dung nào</div><div class="mini" style="margin-top:4px">Hãy tạo bài viết đầu tiên!</div></div>')))
          : (giao_dien.dang_tai
              ? render_skeleton_feed()
              : `<div class="the empty-feed-card"><div style="font-size:32px;margin-bottom:8px">📭</div><div style="font-weight:700;font-size:18px">Bảng tin đang trống</div><div class="mini" style="margin-top:6px">Bạn vẫn có thể mở Thông báo, Lời mời hoặc tự tạo một nhóm mới.</div><div class="empty-feed-actions"><button class="nut-chinh" onclick="tao_nhom_moi()">Tạo nhóm mới</button><button class="nut-phu" onclick="mo_drawer('loi_moi')">Mở lời mời</button></div></div>`)
        }</section>
      </div>
    </main>
    ${coPanelPhai?`<aside class="panel-phai"><div class="panel-phai-body">${render_panel_phai()}</div></aside>`:''}
  </div></div>`;
}

function khung_loi_moi_nhan(tdl) {
  const ds = ds_loi_moi_nhan_duoc().filter(l=>l.nguoi_nhan===tdl&&l.trang_thai==='cho_phan_hoi');
  if (!ds.length) return '';
  return `<div class="invite-card">${ds.map(l=>`<div><h3>Lời mời tham gia nhóm ${escape_html(l.ten_nhom||'')}</h3><div class="mini" style="margin-top:2px">Từ ${escape_html(l.ho_ten_nguoi_gui||l.nguoi_gui)}</div><div class="invite-actions"><button class="nut-chinh" style="height:36px;font-size:13px" onclick="phan_hoi_loi_moi(${l.id},'chap_nhan')">Chấp nhận</button><button class="nut-phu" style="height:36px;font-size:13px" onclick="phan_hoi_loi_moi(${l.id},'tu_choi')">Từ chối</button></div></div>`).join('')}</div>`;
}
