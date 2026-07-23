// Action xác thực - điều phối DOM tối thiểu, API, state và render
async function dang_nhap() {
  const { ten, mk } = lay_form_dang_nhap();
  if (!ten || !mk) return toast('Vui lòng nhập đầy đủ');
  try {
    const data = await api_dang_nhap(ten, mk);
    cap_nhat_state_sau_xac_thuc(data);
    await tai_du_lieu_ban_dau();
    dam_bao_realtime_cho_nhom_hien_tai();
    toast(`Chào mừng, ${data.nguoi_dung.ho_ten}!`);
  } catch(e) {
    toast(e.message);
  }
}

async function dang_ky() {
  const { ho_ten, ten, mk } = lay_form_dang_ky();
  if (!ho_ten || !ten || !mk) return toast('Vui lòng nhập đầy đủ');
  if (ten.length < 3) return toast('Tên đăng nhập tối thiểu 3 ký tự');
  if (mk.length < 6) return toast('Mật khẩu tối thiểu 6 ký tự');
  try {
    const data = await api_dang_ky(ten, mk, ho_ten);
    cap_nhat_state_sau_xac_thuc(data);
    await tai_du_lieu_ban_dau();
    dam_bao_realtime_cho_nhom_hien_tai();
    toast('Tạo tài khoản thành công');
  } catch(e) {
    toast(e.message);
  }
}

function dang_xuat() {
  dung_realtime_nhom();
  xoa_state_sau_dang_xuat();
  dong_menu_tai_khoan();
  render();
}

function yeu_cau_dang_xuat() {
  dong_menu_tai_khoan();
  if (!confirm('Bạn có chắc muốn đăng xuất không?')) return;
  dang_xuat();
}

async function xoa_tai_khoan() {
  const u = nguoi_hien_tai();
  if (!u) return;
  if (!confirm('Bạn có chắc muốn xóa tài khoản?')) return;
  try {
    await api_xoa_tai_khoan();
    dang_xuat();
  } catch(e) {
    toast('Lỗi xóa tài khoản: ' + e.message);
  }
}

let _kiem_tra_ten_timeout = null;
async function cap_nhat_ten_dang_nhap_dang_ky(value) {
  const tenGoc = String(value || '').trim();
  const ten = chuan_hoa_ten_dang_nhap(value);
  if (!tenGoc) {
    hien_thi_trang_thai_ten_dang_nhap('trung_tinh', 'Tên đăng nhập sẽ được kiểm tra ngay khi bạn nhập.');
    return;
  }
  if (ten.length < 3) {
    hien_thi_trang_thai_ten_dang_nhap('loi', 'Tên đăng nhập cần ít nhất 3 ký tự.');
    return;
  }
  clearTimeout(_kiem_tra_ten_timeout);
  _kiem_tra_ten_timeout = setTimeout(async () => {
    try {
      const data = await api_kiem_tra_ten_dang_nhap(ten);
      if (data.co_the_dung) hien_thi_trang_thai_ten_dang_nhap('dung', `@${ten} có thể sử dụng.`);
      else hien_thi_trang_thai_ten_dang_nhap('loi', `@${ten} đã tồn tại.`);
    } catch(e) {
      hien_thi_trang_thai_ten_dang_nhap('trung_tinh', 'Không thể kiểm tra.');
    }
  }, 400);
}
