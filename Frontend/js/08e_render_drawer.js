// Drawer - render noi dung
function render_drawer(kieu, id) {
  const u = nguoi_hien_tai();
  if (!u) return '';

  if (kieu === 'thanh_vien') {
    const laTruong = la_truong_nhom(u.ten_dang_nhap);
    if (!nhom_hien_tai()) return `<div class="modal-head"><div><h2>Thành viên</h2></div><button class="nut-phu" onclick="dong_drawer()">✕</button></div><div class="mini" style="padding:12px 0">Bạn chưa tham gia nhóm nào.</div>`;
    const q = String(giao_dien.tim_thanh_vien||'').trim().toLowerCase();
    const ds = ds_thanh_vien_hien_tai().filter(t=>t.trang_thai==='dang_hoat_dong').filter(tv=>{ if(!q) return true; const ten=(lay_ten(tv.ten_dang_nhap)||tv.ten_dang_nhap).toLowerCase(); return ten.includes(q)||tv.ten_dang_nhap.toLowerCase().includes(q); });
    return `<div class="modal-head"><div><h2>Thành viên (${ds_thanh_vien_hien_tai().filter(t=>t.trang_thai==='dang_hoat_dong').length})</h2></div><button class="nut-phu" onclick="dong_drawer()">✕</button></div>
      <div style="margin-top:14px"><button class="nut-chinh" style="width:100%" onclick="mo_drawer('loi_moi');chon_tab_loi_moi('gui_di')"><span class="icon-inline">${ICON_NGUOI}</span> Mời thành viên</button></div>
      <div class="tim" style="margin-top:12px;min-width:0;width:100%"><span class="icon-inline">${ICON_TIM_KIEM}</span><input placeholder="Tìm kiếm..." value="${escape_html(giao_dien.tim_thanh_vien||'')}" oninput="cap_nhat_tim_thanh_vien(this.value)"/></div>
      <div class="list" style="margin-top:14px">${ds.map(tv=>{
        const laMinh = tv.ten_dang_nhap === u.ten_dang_nhap;
        return `<div class="dong"><div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1"><div class="avatar" style="width:36px;height:36px;font-size:11px">${avatar_chu(lay_ten(tv.ten_dang_nhap)||tv.ten_dang_nhap)}</div><div style="min-width:0"><div style="font-weight:600;font-size:13px">${escape_html(lay_ten(tv.ten_dang_nhap)||tv.ten_dang_nhap)}${laMinh?' <span style="font-size:11px;color:var(--text-2);font-weight:400">(Bạn)</span>':''}</div><div class="mini">${tv.vai_tro==='truong_nhom'?'Trưởng nhóm':'Thành viên'}</div></div></div><div class="dong-actions">${laMinh?`<button class="nut-phu" style="height:34px;padding:0 12px;font-size:12px;color:var(--red,#e53)" onclick="roi_nhom_hien_tai()">Rời nhóm</button>`:laTruong?`<button class="nut-phu" style="height:34px;padding:0 12px;font-size:12px" onclick="nhuong_quyen_truong_nhom('${tv.ten_dang_nhap}')">Nhượng quyền</button><button class="nut-phu" style="height:34px;padding:0 12px;font-size:12px" onclick="xoa_thanh_vien_khoi_nhom('${tv.ten_dang_nhap}')">Xóa</button>`:''}</div></div>`;
      }).join('')||'<div class="mini">Không tìm thấy.</div>'}</div>`;
  }

  if (kieu === 'thong_bao') {
    const ds = giao_dien.thong_bao.slice();
    const chua_doc = ds.filter(t=>!t.da_doc).length;
    return `<div class="modal-head"><div><h2>Thông báo</h2></div><div style="display:flex;gap:8px;align-items:center">${chua_doc?`<button class="nut-phu" style="font-size:12px;height:32px" onclick="doc_het_thong_bao()">Đọc tất cả</button>`:''}<button class="nut-phu" onclick="dong_drawer()">✕</button></div></div>
      <div class="list" style="margin-top:16px">${ds.map(tb=>{
        const ngay_tb = tb.ngay_tao ? new Date(tb.ngay_tao).toLocaleString('vi-VN',{hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit',year:'numeric'}) : '';
        return `<div class="loi-moi"><div style="display:flex;align-items:center;gap:8px;justify-content:space-between"><span class="mini" style="color:${tb.da_doc?'var(--text-2)':'var(--accent)'};font-weight:${tb.da_doc?'400':'600'}">${tb.da_doc?'Đã đọc':'● Mới'}</span>${ngay_tb?`<span class="mini" style="color:var(--text-2)">${ngay_tb}</span>`:''}</div><div style="margin-top:5px;font-size:13px">${escape_html(tb.noi_dung)}</div></div>`;
      }).join('')||'<div class="mini" style="padding:12px">Chưa có thông báo.</div>'}</div>`;
  }

  if (kieu === 'binh_luan') {
    const bai = giao_dien.bai_viet.find(b=>b.id===id);
    if (!bai) return '<div class="modal-head"><div><h2>Bình luận</h2></div><button class="nut-phu" onclick="dong_drawer()">✕</button></div>';
    const ds = lay_binh_luan_hien_thi(id);
    const nhom = nhom_hien_tai();
    const allBl = giao_dien.binh_luan[id] || [];
    const soBinhLuanNguoiDung = typeof dem_binh_luan_thuong === 'function' ? dem_binh_luan_thuong(id) : allBl.filter(bl => la_binh_luan_thuong(bl, id)).length;
    const soPhanHoi = typeof dem_phan_hoi_bai_viet === 'function' ? dem_phan_hoi_bai_viet(id) : allBl.filter(la_bai_nop_task).length;
    const tab = giao_dien.tab_binh_luan || 'binh_luan';
    const emptyText = tab === 'phan_hoi' ? 'Chưa có bài nộp task nào.' : 'Chưa có bình luận phù hợp.';
    const danhSachHtml = tab === 'phan_hoi'
      ? ds.map(bl => render_bl_phan_hoi_doc_lap(bl, u, id)).join('')
      : ds.map(bl => render_bl(bl, u, id)).join('');
    return `<div class="modal-head"><div><h2 style="font-size:17px;max-width:320px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escape_html(bai.tieu_de||'Bình luận')}</h2></div><button class="nut-phu" onclick="dong_drawer()">✕</button></div>
      <div class="drawer-tabs"><button class="${tab==='binh_luan'?'active':''}" onclick="chon_tab_binh_luan('binh_luan')">Bình luận <span>${soBinhLuanNguoiDung}</span></button><button class="${tab==='phan_hoi'?'active':''}" onclick="chon_tab_binh_luan('phan_hoi')">Phản hồi <span>${soPhanHoi}</span></button></div>
      <div class="drawer-filter-bar"><div class="drawer-filter-label">Lọc theo:</div><div class="bl-loc-wrap"><button type="button" class="bl-loc-trigger" onclick="toggle_bl_loc(event)"><span class="bl-loc-trigger-text"><span class="icon-inline">${ICON_NGUOI}</span><span>${escape_html(nhan_bl_nguoi_gui_dang_chon())}</span></span><span class="icon-inline">${ICON_CHEVRON}</span></button>${render_popup_bl_nguoi_gui(id)}</div></div>
      <div class="drawer-comment-body"><div class="drawer-comment-list">${danhSachHtml||`<div class="drawer-comment-empty">${emptyText}</div>`}</div></div>
      ${tab==='binh_luan'&&nhom?.trang_thai==='dang_hoat_dong'?`<div class="form-bl drawer-comment-form"><div class="rt-compose">${render_rich_text(`bl_${id}`,'bl_tam','noi_dung',lay_du_lieu_binh_luan_tam(id).noi_dung_html||'','Viết bình luận... gõ @ để nhắc tên',`<button type="button" class="nut-tep" onclick="document.getElementById('bl_tep_${id}').click()" title="Thêm tệp">${ICON_TEP}</button><input class="an" id="bl_tep_${id}" type="file" multiple onchange="them_file_binh_luan(${id},this,'tep')"/>`)}<div class="rt-inline-preview">${render_preview_binh_luan(id)}</div></div><div class="mini" style="margin-top:4px;padding:0 2px">Gõ @ để mention thành viên</div><div class="form-bl-actions" style="margin-top:8px"><button type="button" class="nut-chinh nut-gui" onclick="them_binh_luan(${id})">Gửi</button></div></div>`:''}`;
  }

  if (kieu === 'loi_moi') {
    dam_bao_style_loi_moi_ui();
    const tab = giao_dien.loi_moi_tab || 'nhan_duoc';
    const dsNhan = ds_loi_moi_nhan_duoc();
    const dsGui = ds_loi_moi_gui_di();
    const dsChoDuyet = ds_loi_moi_cho_duyet();
    const dangTrongNhom = !!nhom_hien_tai() && la_thanh_vien(u.ten_dang_nhap);
    const laTruong = !!nhom_hien_tai() && la_truong_nhom(u.ten_dang_nhap);
    const soChoDuyet = dsChoDuyet.length;

    // Render từng tab
    const renderTabNhanDuoc = () => dsNhan.length
      ? dsNhan.map(l=>`<div class="invite-row"><div class="invite-main"><div class="avatar">${avatar_chu(l.ho_ten_nguoi_gui||l.nguoi_gui)}</div><div style="min-width:0"><div class="invite-line"><strong>${escape_html(l.ho_ten_nguoi_gui||l.nguoi_gui)}</strong> đã mời bạn vào nhóm <strong>${escape_html(l.ten_nhom||'')}</strong></div><div class="invite-meta">${l.ngay_gui?new Date(l.ngay_gui).toLocaleString('vi-VN'):''}</div></div></div><div class="invite-actions"><button class="nut-chinh" onclick="phan_hoi_loi_moi(${l.id},'chap_nhan')">Đồng ý</button><button class="nut-phu" onclick="phan_hoi_loi_moi(${l.id},'tu_choi')">Từ chối</button></div></div>`).join('')
      : '<div class="invite-empty">Bạn chưa có lời mời nào.</div>';

    const renderTabGuiDi = () => {
      const timKiem = dangTrongNhom ? `<div class="invite-search-block"><div class="invite-scope-text">Mời vào nhóm <strong>${escape_html(ten_nhom_hien_tai())}</strong>${laTruong?'':' · trưởng nhóm sẽ duyệt sau khi người được mời đồng ý'}</div><div class="tim"><span class="icon-inline">${ICON_TIM_KIEM}</span><input placeholder="Tìm người dùng để mời..." oninput="tim_nguoi_dung_de_moi(this.value)" style="flex:1"/></div><div id="tim_moi_input_result"></div></div>` : '';
      const rows = dsGui.length
        ? `<div class="invite-list">${dsGui.map(l=>`<div class="invite-row"><div class="invite-main"><div class="avatar">${avatar_chu(l.ho_ten_nguoi_nhan||l.nguoi_nhan)}</div><div style="min-width:0"><div class="invite-line">Bạn đã mời <strong>${escape_html(l.ho_ten_nguoi_nhan||l.nguoi_nhan)}</strong></div><div class="invite-meta">${l.can_duyet?'Chờ người được mời đồng ý':'Chờ phản hồi'} · ${l.ngay_gui?new Date(l.ngay_gui).toLocaleString('vi-VN'):''}</div></div></div><div class="invite-actions"><button class="nut-phu" onclick="huy_loi_moi(${l.id})">Hủy</button></div></div>`).join('')}</div>`
        : '<div class="invite-empty">Bạn chưa gửi lời mời nào đang chờ.</div>';
      return timKiem + rows;
    };

    const renderTabChoDuyet = () => {
      if (!laTruong) return '<div class="mini" style="padding:12px">Bạn không có quyền xem mục này.</div>';
      if (!dsChoDuyet.length) return '<div class="mini" style="padding:12px">Không có lời mời nào chờ duyệt.</div>';
      return `<div class="cho-duyet-header"><span class="cho-duyet-title">⏳ Chờ duyệt (${dsChoDuyet.length})</span><button class="nut-chinh" style="height:34px;padding:0 12px;font-size:12px" onclick="duyet_tat_ca_loi_moi()">Duyệt tất cả</button></div>
        <div class="invite-list">${dsChoDuyet.map(l=>`<div class="invite-row cho-duyet-row"><div class="invite-main"><div class="avatar">${avatar_chu(l.ho_ten_nguoi_nhan||l.nguoi_nhan)}</div><div style="min-width:0"><div class="invite-line"><strong>${escape_html(l.ho_ten_nguoi_nhan||l.nguoi_nhan)}</strong> được mời bởi <strong>${escape_html(l.ho_ten_nguoi_gui||l.nguoi_gui)}</strong></div><div class="invite-meta">${l.ngay_gui?new Date(l.ngay_gui).toLocaleString('vi-VN'):''}</div></div></div><div class="invite-actions"><button class="nut-chinh" onclick="duyet_loi_moi(${l.id},'chap_nhan')">Duyệt</button><button class="nut-phu" onclick="duyet_loi_moi(${l.id},'tu_choi')">Từ chối</button></div></div>`).join('')}</div>`;
    };

    const tabContent = tab==='nhan_duoc' ? renderTabNhanDuoc() : tab==='gui_di' ? renderTabGuiDi() : renderTabChoDuyet();

    const tabCho = laTruong ? `<button class="${tab==='cho_duyet'?'on':''}" onclick="chon_tab_loi_moi('cho_duyet')">Chờ duyệt${soChoDuyet?` <span class="nav-so" style="background:#e53935">${soChoDuyet}</span>`:''}</button>` : '';

    return `<div class="modal-head"><div><h2>Lời mời</h2></div><button class="nut-phu" onclick="dong_drawer()">✕</button></div>
      <div class="invite-panel"><div class="invite-tabs"><button class="${tab==='nhan_duoc'?'on':''}" onclick="chon_tab_loi_moi('nhan_duoc')">Đã nhận</button><button class="${tab==='gui_di'?'on':''}" onclick="chon_tab_loi_moi('gui_di')">Đã gửi</button>${tabCho}</div>
      <div class="invite-list">${tabContent}</div></div>`;
  }

  return '';
}
