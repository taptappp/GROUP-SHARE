const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getDb, nextId } = require('../Database/db');
const { JWT_SECRET } = require('../middleware/auth');
const { xoaBaiVietTheoTacGia } = require('./xoa_du_lieu_lien_quan');
const { chuyenQuyenHoacXoaNhomKhiMatTruong } = require('./phan_quyen_nhom_dich_vu');
const { xoaThongBaoCuaNguoiDung } = require('./thong_bao_dich_vu');

function thanhCong(body, status = 200) {
  return { status, body };
}

function thatBai(status, loi, chiTiet) {
  const body = { loi };
  if (chiTiet) body.chi_tiet = chiTiet;
  return { status, body };
}

function taoToken(user) {
  return jwt.sign(
    { id: user.id, ten_dang_nhap: user.ten_dang_nhap, ho_ten: user.ho_ten },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

async function dangKyTaiKhoan({ tenDangNhapRaw, matKhau, hoTen }) {
  if (!tenDangNhapRaw || !matKhau || !hoTen) return thatBai(400, 'Vui lòng nhập đầy đủ thông tin');
  if (matKhau.length < 6) return thatBai(400, 'Mật khẩu tối thiểu 6 ký tự');

  const db = await getDb();
  const tenDangNhap = tenDangNhapRaw.trim().toLowerCase();
  const tonTai = await db.collection('nguoi_dung').findOne({ ten_dang_nhap: tenDangNhap });
  if (tonTai) return thatBai(409, 'Tên đăng nhập đã tồn tại');

  const now = new Date().toISOString();
  const user = {
    id: await nextId(db, 'nguoi_dung'),
    ten_dang_nhap: tenDangNhap,
    mat_khau_hash: bcrypt.hashSync(matKhau, 10),
    ho_ten: hoTen.trim(),
    avatar_url: null,
    ngay_tao: now,
    ngay_cap_nhat: now,
  };
  await db.collection('nguoi_dung').insertOne(user);

  const { mat_khau_hash, _id, ...userPublic } = user;
  return thanhCong({ token: taoToken(userPublic), nguoi_dung: userPublic }, 201);
}

async function dangNhapTaiKhoan({ tenDangNhapRaw, matKhau }) {
  if (!tenDangNhapRaw || !matKhau) return thatBai(400, 'Vui lòng nhập tên đăng nhập và mật khẩu');

  const db = await getDb();
  const user = await db.collection('nguoi_dung').findOne({ ten_dang_nhap: tenDangNhapRaw.trim().toLowerCase() });
  if (!user || !bcrypt.compareSync(matKhau, user.mat_khau_hash)) return thatBai(401, 'Sai tên đăng nhập hoặc mật khẩu');

  return thanhCong({
    token: taoToken(user),
    nguoi_dung: { id: user.id, ten_dang_nhap: user.ten_dang_nhap, ho_ten: user.ho_ten },
  });
}

async function kiemTraTenDangNhap({ tenDangNhapRaw }) {
  const tenDangNhap = String(tenDangNhapRaw || '').trim().toLowerCase();
  if (!tenDangNhap) return thatBai(400, 'Thiếu tên đăng nhập');
  const db = await getDb();
  const tonTai = await db.collection('nguoi_dung').findOne({ ten_dang_nhap: tenDangNhap });
  return thanhCong({ ten_dang_nhap: tenDangNhap, co_the_dung: !tonTai });
}

async function xoaTaiKhoan({ tenDangNhap }) {
  const db = await getDb();
  const nhomLaTruong = await db.collection('nhom').find({ truong_nhom: tenDangNhap }).toArray();
  const now = new Date().toISOString();

  for (const nhom of nhomLaTruong) {
    await chuyenQuyenHoacXoaNhomKhiMatTruong(db, { nhom, tenDangNhap, now });
  }

  await xoaBaiVietTheoTacGia(db, tenDangNhap);
  await db.collection('thanh_vien').updateMany({ ten_dang_nhap: tenDangNhap }, { $set: { trang_thai: 'da_roi_nhom', vai_tro: 'thanh_vien' } });
  await db.collection('loi_moi').updateMany(
    { $or: [{ nguoi_gui: tenDangNhap }, { nguoi_nhan: tenDangNhap }], trang_thai: 'cho_phan_hoi' },
    { $set: { trang_thai: 'da_huy' } }
  );
  await xoaThongBaoCuaNguoiDung(db, tenDangNhap);
  await db.collection('nguoi_dung').deleteOne({ ten_dang_nhap: tenDangNhap });

  return thanhCong({ thong_bao: 'Tài khoản đã được xóa' });
}

module.exports = {
  dangKyTaiKhoan,
  dangNhapTaiKhoan,
  kiemTraTenDangNhap,
  xoaTaiKhoan,
};
