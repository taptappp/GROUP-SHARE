const { getDb, nextId } = require('../Database/db');

const MAX_FILE_BYTES = Number(process.env.MAX_UPLOAD_FILE_BYTES || 8 * 1024 * 1024); // 8MB/file

function tinhKichThuocDataUrl(data = '') {
  const str = String(data || '');
  const phanBase64 = str.includes(',') ? str.split(',').pop() : str;
  const clean = phanBase64.replace(/\s/g, '');
  if (!clean) return 0;
  return Math.floor((clean.length * 3) / 4);
}

function kiemTraTepUpload(file) {
  if (!file || typeof file !== 'object') return;
  const ten = file.ten || file.ten_file || 'tep';
  const duLieu = file.du_lieu || file.url || '';
  const kichThuocKhaiBao = Number(file.kich_thuoc || file.size || 0);
  const kichThuocThucTe = duLieu ? tinhKichThuocDataUrl(duLieu) : 0;
  const kichThuoc = Math.max(kichThuocKhaiBao, kichThuocThucTe);

  if (kichThuoc > MAX_FILE_BYTES) {
    const err = new Error(`Tệp "${ten}" quá lớn. Giới hạn mỗi tệp là ${Math.round(MAX_FILE_BYTES / 1024 / 1024)}MB.`);
    err.status = 413;
    throw err;
  }
}

function taoDuLieuTep(file, { id, loaiChu, chuId, loaiFile, now }) {
  kiemTraTepUpload(file);
  return {
    id,
    loai_chu: loaiChu,
    chu_id: chuId,
    loai_file: loaiFile,
    ten: file.ten || file.ten_file || 'tep',
    mime_type: file.loai || file.mime_type || '',
    kich_thuoc: file.kich_thuoc || file.size || tinhKichThuocDataUrl(file.du_lieu || file.url || ''),
    du_lieu: file.du_lieu || file.url || '',
    ngay_tao: now,
  };
}

function rutGonTepDinhKem(file = {}, { kemDuLieu = false } = {}) {
  const data = {
    id: file.id,
    loai_chu: file.loai_chu,
    chu_id: file.chu_id,
    loai_file: file.loai_file,
    ten: file.ten || file.ten_file || 'tep',
    ten_file: file.ten || file.ten_file || 'tep',
    mime_type: file.mime_type || file.loai || '',
    loai: file.mime_type || file.loai || '',
    kich_thuoc: file.kich_thuoc || file.size || 0,
    size: file.kich_thuoc || file.size || 0,
    ngay_tao: file.ngay_tao,
    co_du_lieu: !!file.du_lieu,
  };
  if (kemDuLieu) data.du_lieu = file.du_lieu || '';
  return data;
}

async function themTepDinhKem(db, { loaiChu, chuId, tep = [], loaiFile = 'tep', now = new Date().toISOString() }) {
  if (!Array.isArray(tep) || tep.length === 0) return;
  for (const file of tep) {
    const id = await nextId(db, 'dinh_kem');
    await db.collection('dinh_kem').insertOne(taoDuLieuTep(file, { id, loaiChu, chuId, loaiFile, now }));
  }
}

async function thayTheTepDinhKem(db, { loaiChu, chuId, tep = [], loaiFile = 'tep', now = new Date().toISOString() }) {
  if (!Array.isArray(tep)) return;
  await db.collection('dinh_kem').deleteMany({ loai_chu: loaiChu, chu_id: chuId, loai_file: loaiFile });
  await themTepDinhKem(db, { loaiChu, chuId, tep, loaiFile, now });
}

async function layNhomCuaDinhKem(db, tep) {
  if (!tep) return null;
  if (tep.loai_chu === 'bai_viet') {
    const bai = await db.collection('bai_viet').findOne({ id: Number(tep.chu_id) }, { projection: { nhom_id: 1 } });
    return bai?.nhom_id || null;
  }
  if (tep.loai_chu === 'binh_luan') {
    const bl = await db.collection('binh_luan').findOne({ id: Number(tep.chu_id) }, { projection: { nhom_id: 1 } });
    return bl?.nhom_id || null;
  }
  return null;
}

async function layDinhKemCoDuLieu({ tepId, user }) {
  const db = await getDb();
  const tep = await db.collection('dinh_kem').findOne({ id: Number(tepId) });
  if (!tep) return { status: 404, body: { loi: 'Không tìm thấy tệp' } };

  const nhomId = await layNhomCuaDinhKem(db, tep);
  if (!nhomId) return { status: 404, body: { loi: 'Không tìm thấy nhóm của tệp' } };

  const tv = await db.collection('thanh_vien').findOne({
    nhom_id: Number(nhomId),
    ten_dang_nhap: user,
    trang_thai: 'dang_hoat_dong',
  });
  if (!tv) return { status: 403, body: { loi: 'Bạn không có quyền xem tệp này' } };

  return { status: 200, body: rutGonTepDinhKem(tep, { kemDuLieu: true }) };
}

module.exports = {
  themTepDinhKem,
  thayTheTepDinhKem,
  rutGonTepDinhKem,
  layDinhKemCoDuLieu,
  kiemTraTepUpload,
  MAX_FILE_BYTES,
};
