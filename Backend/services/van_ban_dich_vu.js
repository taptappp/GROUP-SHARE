function thoatHtml(giaTri = '') {
  return String(giaTri).replace(/[&<>"]/g, kyTu => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
  }[kyTu]));
}

function chuanHoaTenDangNhap(giaTri = '') {
  return String(giaTri).trim().toLowerCase();
}

module.exports = {
  thoatHtml,
  chuanHoaTenDangNhap,
};
