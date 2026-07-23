const { MongoClient } = require('mongodb');

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error('Thiếu MONGODB_URI trong biến môi trường');

let client;
let db;
// FIX 1: dùng promise để tránh race condition khi nhiều request cùng lúc lúc khởi động
let connectingPromise = null;

async function getDb() {
  if (db) return db;
  if (!connectingPromise) {
    connectingPromise = (async () => {
      client = new MongoClient(uri);
      await client.connect();
      db = client.db(process.env.MONGODB_DB || 'groupshare');
      // FIX 8: chỉ tạo index một lần khi kết nối lần đầu
      await createIndexes(db);
    })();
  }
  await connectingPromise;
  return db;
}

async function createIndexes(db) {
  await db.collection('nguoi_dung').createIndex({ ten_dang_nhap: 1 }, { unique: true });
  await db.collection('nhom').createIndex({ id: 1 }, { unique: true });
  await db.collection('thanh_vien').createIndex({ nhom_id: 1, ten_dang_nhap: 1 }, { unique: true });
  await db.collection('bai_viet').createIndex({ id: 1 }, { unique: true });
  await db.collection('bai_viet').createIndex({ nhom_id: 1 });
  await db.collection('binh_luan').createIndex({ id: 1 }, { unique: true });
  await db.collection('binh_luan').createIndex({ bai_id: 1 });
  await db.collection('thong_bao').createIndex({ id: 1 }, { unique: true });
  await db.collection('thong_bao').createIndex({ nguoi_nhan: 1 });
  await db.collection('loi_moi').createIndex({ id: 1 }, { unique: true });
  // FIX 4 hỗ trợ: thêm index cho thich_bai
  await db.collection('thich_bai').createIndex({ bai_id: 1, ten_dang_nhap: 1 }, { unique: true });
  await db.collection('counters').createIndex({ name: 1 }, { unique: true });
}

async function nextId(db, name) {
  const result = await db.collection('counters').findOneAndUpdate(
    { name },
    { $inc: { seq: 1 } },
    { upsert: true, returnDocument: 'after' }
  );
  return result.seq;
}

module.exports = { getDb, nextId };
