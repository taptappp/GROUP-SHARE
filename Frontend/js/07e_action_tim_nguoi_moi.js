// Action tìm người dùng để mời
let _tim_nguoi_dung_timeout = null;
async function tim_nguoi_dung_de_moi(value) {
  const el = document.getElementById('tim_moi_input_result');
  if (!el) return;
  if (!value || value.length < 2) {
    xoa_ket_qua_tim_nguoi_moi();
    return;
  }
  clearTimeout(_tim_nguoi_dung_timeout);
  _tim_nguoi_dung_timeout = setTimeout(async () => {
    try {
      const ds = await api_tim_nguoi_dung_de_moi(value);
      const tvHienTai = ds_thanh_vien_hien_tai().map(t => t.ten_dang_nhap);
      const coTheMoi = ds.filter(n => !tvHienTai.includes(n.ten_dang_nhap));
      render_ket_qua_tim_nguoi_moi(coTheMoi);
    } catch(e) {
      render_loi_tim_nguoi_moi();
    }
  }, 350);
}
