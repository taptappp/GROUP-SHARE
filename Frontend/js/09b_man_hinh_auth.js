// Render - man hinh xac thuc
function man_hinh_auth() {
  return `<div class="auth-wrap"><div class="auth-card">
    <div class="auth-visual">
      <div>
        <div class="logo">GS</div>
        <h1>GroupShare</h1>
        <p>Không gian làm việc chung giúp nhóm bạn trao đổi, giao việc và theo dõi tiến độ một cách rõ ràng.</p>
      </div>
    </div>
    <div class="auth-form">
      <div class="phan-doi">
        <button class="${giao_dien.che_do_auth==='dang_nhap'?'on':''}" onclick="giao_dien.che_do_auth='dang_nhap';render()">Đăng nhập</button>
        <button class="${giao_dien.che_do_auth==='dang_ky'?'on':''}" onclick="giao_dien.che_do_auth='dang_ky';render()">Đăng ký</button>
      </div>
      <h2>${giao_dien.che_do_auth==='dang_nhap'?'Chào mừng trở lại':'Tạo tài khoản'}</h2>
      <p class="sub-auth">${giao_dien.che_do_auth==='dang_nhap'?'Đăng nhập để tiếp tục làm việc cùng nhóm của bạn.':'Bắt đầu bằng cách tạo tài khoản để tham gia nhóm.'}</p>
      ${giao_dien.che_do_auth==='dang_nhap'?`
      <div class="nhom-o">
        <div><div class="truong">Tên đăng nhập</div><input class="o" id="dn_ten" placeholder="Nhập tên đăng nhập" onkeydown="if(event.key==='Enter')dang_nhap()"/></div>
        <div><div class="truong">Mật khẩu</div><div class="mat-khau-wrap"><input class="o" id="dn_mk" type="password" placeholder="Nhập mật khẩu" onkeydown="if(event.key==='Enter')dang_nhap()"/><button type="button" class="nut-mat-khau" onclick="doi_hien_mat_khau('dn_mk',this)">Hiện</button></div></div>
        <button class="nut-chinh" style="width:100%;height:44px" onclick="dang_nhap()">Đăng nhập</button>
      </div>`:`
      <div class="nhom-o">
        <div><div class="truong">Họ tên</div><input class="o" id="dk_ho_ten" placeholder="Nhập họ tên của bạn"/></div>
        <div><div class="truong">Tên đăng nhập</div><input class="o" id="dk_ten" placeholder="Tạo tên đăng nhập" oninput="cap_nhat_ten_dang_nhap_dang_ky(this.value)"/><div id="dk_ten_trang_thai" class="trang-thai-ten trung_tinh">Tên đăng nhập sẽ được kiểm tra ngay khi bạn nhập.</div></div>
        <div><div class="truong">Mật khẩu</div><div class="mat-khau-wrap"><input class="o" id="dk_mk" type="password" placeholder="Tạo mật khẩu"/><button type="button" class="nut-mat-khau" onclick="doi_hien_mat_khau('dk_mk',this)">Hiện</button></div></div>
        <div class="mini">Mật khẩu tối thiểu 6 ký tự.</div>
        <button class="nut-chinh" style="width:100%;height:44px" onclick="dang_ky()">Tạo tài khoản</button>
      </div>`}
    </div>
  </div></div>`;
}

function man_hinh_khong_con_trong_nhom(u) {
  const coLoiMoi = co_loi_moi_cho(u.ten_dang_nhap);
  return `<div class="auth-wrap"><div class="auth-card" style="grid-template-columns:1fr;max-width:560px"><div class="auth-form">
    <h2>Bạn chưa tham gia nhóm nào</h2>
    <p class="sub-auth">Tạo nhóm mới hoặc chờ lời mời từ một trưởng nhóm.</p>
    <div class="empty-stack">
      <div class="status-card note"><h3>Tạo nhóm mới</h3><p>Bắt đầu một không gian làm việc mới, tự trở thành trưởng nhóm và mời thêm thành viên.</p></div>
      ${coLoiMoi ? khung_loi_moi_nhan(u.ten_dang_nhap) : '<div class="status-card"><h3>Chờ lời mời</h3><p>Nếu nhóm đã có sẵn, bạn chỉ cần chờ trưởng nhóm gửi lời mời.</p></div>'}
    </div>
    <div class="empty-actions">
      <button class="nut-chinh" style="width:100%" onclick="tao_nhom_moi()">Tạo nhóm mới</button>
      <button class="nut-phu" style="width:100%" onclick="mo_drawer('loi_moi')">Xem lời mời</button>
      <button class="nut-phu" style="width:100%" onclick="yeu_cau_dang_xuat()">Đăng xuất</button>
    </div>
    <div style="margin-top:10px"><button class="nut-phu" style="width:100%" onclick="xoa_tai_khoan()">Xóa tài khoản</button></div>
  </div></div></div>`;
}
