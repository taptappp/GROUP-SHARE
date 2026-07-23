// File - xem truoc va tai tep
/* ── Image/file view ── */
function dam_bao_modal_preview_tep() {
  let m = document.getElementById('preview_tep_modal');
  if (m) return m;
  m = document.createElement('div');
  m.id = 'preview_tep_modal';
  m.className = 'modal-xem-anh';
  m.innerHTML = `<div class="preview-tep-card" onclick="event.stopPropagation()"><div class="preview-tep-head"><div><div class="preview-tep-title" id="preview_tep_ten"></div><div class="mini" id="preview_tep_loai"></div></div><div style="display:flex;gap:8px;align-items:center"><button type="button" class="nut-phu" id="preview_tep_tai">Tải xuống</button><button type="button" class="nut-phu" onclick="dong_preview_tep()">✕</button></div></div><div class="preview-tep-body" id="preview_tep_body"></div></div>`;
  m.addEventListener('click', dong_preview_tep);
  document.body.appendChild(m);

  if (!document.getElementById('preview_tep_style')) {
    const style = document.createElement('style');
    style.id = 'preview_tep_style';
    style.textContent = `
      #preview_tep_modal{position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,.72);display:none;align-items:center;justify-content:center;padding:18px}
      #preview_tep_modal.mo{display:flex}
      .preview-tep-card{width:min(980px,96vw);height:min(760px,90vh);background:var(--card,#fff);border-radius:18px;box-shadow:0 24px 80px rgba(15,23,42,.28);display:flex;flex-direction:column;overflow:hidden}
      .preview-tep-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px;border-bottom:1px solid var(--border,#e5e7eb)}
      .preview-tep-title{font-weight:700;max-width:620px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .preview-tep-body{flex:1;min-height:0;background:var(--bg,#f8fafc);display:flex;align-items:center;justify-content:center;padding:12px}
      .preview-tep-body img,.preview-tep-body video{max-width:100%;max-height:100%;border-radius:12px}
      .preview-tep-body iframe{width:100%;height:100%;border:0;border-radius:12px;background:#fff}
      .preview-office-text{width:100%;height:100%;overflow:auto;background:#fff;border:1px solid #dbe4f2;border-radius:12px;padding:22px;text-align:left}
      .preview-office-text pre{margin:0;white-space:pre-wrap;word-break:break-word;font:500 15px/1.65 'Be Vietnam Pro',Arial,sans-serif;color:#14213d}
      .preview-tep-empty{text-align:center;color:var(--text-2,#64748b);padding:24px;max-width:520px}
      .preview-tep-empty .ten{font-weight:700;color:var(--text,#0f172a);margin-bottom:6px;word-break:break-word}
      @media(max-width:700px){.preview-tep-card{width:100vw;height:100vh;border-radius:0}.preview-tep-title{max-width:210px}}
    `;
    document.head.appendChild(style);
  }
  return m;
}
function loai_preview_file(src='', ten='', mime='') {
  const m = String(mime||'').toLowerCase();
  const t = String(ten||'').toLowerCase();
  const s = String(src||'').toLowerCase();
  const duoi = (t.match(/\.([a-z0-9]+)(?:$|[?#])/) || s.match(/\.([a-z0-9]+)(?:$|[?#])/) || [,''])[1];
  if (m.startsWith('image/') || ['png','jpg','jpeg','gif','webp','bmp','svg'].includes(duoi) || s.startsWith('data:image/')) return 'anh';
  if (m === 'application/pdf' || duoi === 'pdf' || s.startsWith('data:application/pdf')) return 'pdf';
  if (m.startsWith('video/') || ['mp4','webm','ogg','mov'].includes(duoi)) return 'video';
  if (m.startsWith('audio/') || ['mp3','wav','ogg','m4a'].includes(duoi)) return 'audio';
  if (['doc','docx','xls','xlsx','ppt','pptx'].includes(duoi)) return 'office';
  if (m.startsWith('text/') || ['txt','csv','json','xml','md'].includes(duoi)) return 'text';
  return 'khac';
}
function url_public_de_xem_office(src) { return /^https?:\/\//i.test(String(src||'')) && !String(src||'').startsWith('data:'); }
function lay_duoi_file_preview(ten='') {
  return (String(ten || '').toLowerCase().match(/\.([a-z0-9]+)(?:$|[?#])/) || [,''])[1];
}
function doan_mime_tu_ten_file(ten='', mime='') {
  if (mime) return mime;
  const duoi = lay_duoi_file_preview(ten);
  const bang = {
    png:'image/png', jpg:'image/jpeg', jpeg:'image/jpeg', gif:'image/gif', webp:'image/webp', svg:'image/svg+xml', bmp:'image/bmp',
    pdf:'application/pdf', txt:'text/plain', csv:'text/csv', json:'application/json', xml:'text/xml', md:'text/markdown',
    mp4:'video/mp4', webm:'video/webm', mp3:'audio/mpeg', wav:'audio/wav',
    doc:'application/msword', docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    xls:'application/vnd.ms-excel', xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    ppt:'application/vnd.ms-powerpoint', pptx:'application/vnd.openxmlformats-officedocument.presentationml.presentation'
  };
  return bang[duoi] || 'application/octet-stream';
}
function co_ve_la_base64_thuan(src='') {
  const chuoi = String(src || '').trim();
  if (!chuoi || chuoi.startsWith('data:') || /^https?:\/\//i.test(chuoi) || chuoi.startsWith('blob:')) return false;
  if (chuoi.length < 24) return false;
  return /^[A-Za-z0-9+/=\r\n]+$/.test(chuoi) && chuoi.replace(/\s/g, '').length % 4 === 0;
}
function chuan_hoa_src_tep(src='', ten='', mime='') {
  const chuoi = String(src || '').trim();
  if (!chuoi) return '';
  if (chuoi.startsWith('data:') || /^https?:\/\//i.test(chuoi) || chuoi.startsWith('blob:')) return chuoi;
  if (co_ve_la_base64_thuan(chuoi)) return `data:${doan_mime_tu_ten_file(ten, mime)};base64,${chuoi.replace(/\s/g, '')}`;
  return chuoi;
}
function tao_url_blob_tu_base64(src='', mime='', ten='') {
  try {
    const chuoi = chuan_hoa_src_tep(src, ten, mime);
    const khop = chuoi.match(/^data:([^;,]+)?(;base64)?,(.*)$/);
    if (!khop) return chuoi;
    const loai = mime || khop[1] || doan_mime_tu_ten_file(ten) || 'application/octet-stream';
    const laBase64 = !!khop[2];
    const duLieu = khop[3] || '';
    let bytes;
    if (laBase64) {
      const binary = atob(duLieu.replace(/\s/g, ''));
      bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    } else {
      const text = decodeURIComponent(duLieu);
      bytes = new TextEncoder().encode(text);
    }
    return URL.createObjectURL(new Blob([bytes], { type: loai }));
  } catch (e) {
    return chuan_hoa_src_tep(src, ten, mime) || src;
  }
}

function bytes_tu_data_url(src='', ten='', mime='') {
  const chuoi = chuan_hoa_src_tep(src, ten, mime);
  const khop = chuoi.match(/^data:([^;,]+)?(;base64)?,(.*)$/);
  if (!khop) return null;
  if (khop[2]) {
    const binary = atob((khop[3] || '').replace(/\s/g, ''));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  }
  return new TextEncoder().encode(decodeURIComponent(khop[3] || ''));
}
function doc_u16_le(bytes, offset) { return bytes[offset] | (bytes[offset + 1] << 8); }
function doc_u32_le(bytes, offset) { return (bytes[offset] | (bytes[offset + 1] << 8) | (bytes[offset + 2] << 16) | (bytes[offset + 3] << 24)) >>> 0; }
async function giai_nen_deflate_raw(bytes) {
  if (!('DecompressionStream' in window)) throw new Error('Trình duyệt chưa hỗ trợ giải nén tệp Office');
  const ds = new DecompressionStream('deflate-raw');
  const stream = new Blob([bytes]).stream().pipeThrough(ds);
  return new Uint8Array(await new Response(stream).arrayBuffer());
}
async function doc_file_trong_zip(bytes, tenFile) {
  let eocd = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 66000); i--) {
    if (doc_u32_le(bytes, i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error('Không đọc được cấu trúc tệp Office');
  const soMuc = doc_u16_le(bytes, eocd + 10);
  let p = doc_u32_le(bytes, eocd + 16);
  for (let i = 0; i < soMuc; i++) {
    if (doc_u32_le(bytes, p) !== 0x02014b50) break;
    const method = doc_u16_le(bytes, p + 10);
    const compSize = doc_u32_le(bytes, p + 20);
    const nameLen = doc_u16_le(bytes, p + 28);
    const extraLen = doc_u16_le(bytes, p + 30);
    const commentLen = doc_u16_le(bytes, p + 32);
    const localOffset = doc_u32_le(bytes, p + 42);
    const name = new TextDecoder().decode(bytes.slice(p + 46, p + 46 + nameLen));
    p += 46 + nameLen + extraLen + commentLen;
    if (name !== tenFile) continue;
    if (doc_u32_le(bytes, localOffset) !== 0x04034b50) throw new Error('Không đọc được phần dữ liệu tệp');
    const lNameLen = doc_u16_le(bytes, localOffset + 26);
    const lExtraLen = doc_u16_le(bytes, localOffset + 28);
    const dataStart = localOffset + 30 + lNameLen + lExtraLen;
    const data = bytes.slice(dataStart, dataStart + compSize);
    if (method === 0) return data;
    if (method === 8) return await giai_nen_deflate_raw(data);
    throw new Error('Kiểu nén chưa hỗ trợ');
  }
  return null;
}
function text_tu_xml_office(xml='') {
  return String(xml || '')
    .replace(/<w:tab\/?>(?!<)/g, ' ')
    .replace(/<a:br\/?>(?!<)|<w:br\/?>(?!<)/g, '\n')
    .replace(/<\/w:p>|<\/a:p>|<\/row>|<\/si>/g, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&apos;/g, "'")
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
async function tao_html_preview_office_base64(src='', ten='', mime='') {
  const bytes = bytes_tu_data_url(src, ten, mime);
  if (!bytes) return '';
  const duoi = lay_duoi_file_preview(ten);
  const dsFile = duoi === 'docx'
    ? ['word/document.xml']
    : duoi === 'xlsx'
      ? ['xl/sharedStrings.xml']
      : duoi === 'pptx'
        ? Array.from({ length: 60 }, (_, i) => `ppt/slides/slide${i + 1}.xml`)
        : [];
  if (!dsFile.length) return '';
  const doan = [];
  for (const tenTrongZip of dsFile) {
    const xmlBytes = await doc_file_trong_zip(bytes, tenTrongZip);
    if (!xmlBytes) continue;
    const xml = new TextDecoder('utf-8').decode(xmlBytes);
    const text = text_tu_xml_office(xml);
    if (text) doan.push(text);
    if (doan.join('\n\n').length > 12000) break;
  }
  const text = doan.join('\n\n').trim();
  if (!text) return '';
  return `<div class="preview-office-text"><pre>${escape_html(text)}</pre></div>`;
}
function html_preview_khong_doc_truc_tiep(ten='') {
  return `<div class="preview-tep-empty"><div class="ten">${escape_html(ten || 'Tệp')}</div><button class="nut-chinh" onclick="document.getElementById('preview_tep_tai')?.click()">Tải xuống</button></div>`;
}

async 
async function lay_du_lieu_tep_tu_server(tepId) {
  if (!tepId) throw new Error('Thiếu mã tệp');
  return apiGet(`/dinh-kem/${encodeURIComponent(tepId)}`, { timeoutMs: 30000 });
}

async function mo_preview_tep_theo_id(tepId, ten='', mime='') {
  try {
    const tep = await lay_du_lieu_tep_tu_server(tepId);
    return mo_preview_tep(tep.du_lieu || '', tep.ten || ten || 'Tệp', tep.mime_type || tep.loai || mime || '');
  } catch (e) {
    console.error('Không tải được dữ liệu tệp:', e);
    toast(e.message || 'Không tải được tệp');
  }
}

async function tai_tep_theo_id(tepId, ten='') {
  try {
    const tep = await lay_du_lieu_tep_tu_server(tepId);
    return tai_tep(tep.du_lieu || '', tep.ten || ten || 'tep');
  } catch (e) {
    console.error('Không tải được dữ liệu tệp:', e);
    toast(e.message || 'Không tải được tệp');
  }
}

async function mo_preview_tep(src, ten='', mime='') {
  const srcChuan = chuan_hoa_src_tep(src, ten, mime);
  if (!srcChuan) return toast('Không có dữ liệu tệp để xem');
  const mimeChuan = mime || doan_mime_tu_ten_file(ten, '');
  const kieu = loai_preview_file(srcChuan, ten, mimeChuan);
  giao_dien.preview_tep = { src: srcChuan, ten, loai: mimeChuan, kieu };
  const modal = dam_bao_modal_preview_tep();
  const title = document.getElementById('preview_tep_ten');
  const type = document.getElementById('preview_tep_loai');
  const body = document.getElementById('preview_tep_body');
  const btnTai = document.getElementById('preview_tep_tai');
  if (title) title.textContent = ten || 'Xem trước tệp';
  if (type) type.textContent = mimeChuan || kieu.toUpperCase();
  if (btnTai) btnTai.onclick = () => tai_tep(srcChuan, ten || 'tep');

  const srcXemTruoc = tao_url_blob_tu_base64(srcChuan, mimeChuan, ten);
  const srcAnToan = escape_html(srcXemTruoc);
  if (kieu === 'anh') body.innerHTML = `<img src="${srcAnToan}" alt="${escape_html(ten||'Ảnh')}"/>`;
  else if (kieu === 'pdf') body.innerHTML = `<iframe src="${srcAnToan}" title="${escape_html(ten||'PDF')}"></iframe>`;
  else if (kieu === 'video') body.innerHTML = `<video controls src="${srcAnToan}"></video>`;
  else if (kieu === 'audio') body.innerHTML = `<div class="preview-tep-empty"><div class="ten">${escape_html(ten||'Âm thanh')}</div><audio controls src="${srcAnToan}" style="width:min(420px,80vw)"></audio></div>`;
  else if (kieu === 'office' && url_public_de_xem_office(srcChuan)) body.innerHTML = `<iframe src="https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(srcChuan)}" title="${escape_html(ten||'Office')}"></iframe>`;
  else if (kieu === 'office') {
    body.innerHTML = '<div class="preview-tep-empty"><div class="ten">Đang mở tệp...</div></div>';
    try {
      const htmlOffice = await tao_html_preview_office_base64(srcChuan, ten, mimeChuan);
      body.innerHTML = htmlOffice || html_preview_khong_doc_truc_tiep(ten);
    } catch (e) {
      body.innerHTML = html_preview_khong_doc_truc_tiep(ten);
    }
  }
  else if (kieu === 'text') body.innerHTML = `<iframe src="${srcAnToan}" title="${escape_html(ten||'Tệp văn bản')}"></iframe>`;
  else body.innerHTML = `<iframe src="${srcAnToan}" title="${escape_html(ten||'Tệp')}"></iframe>`;
  modal.classList.add('mo');
}
function dong_preview_tep() {
  giao_dien.preview_tep = null;
  const m = document.getElementById('preview_tep_modal');
  const body = document.getElementById('preview_tep_body');
  if (body) body.innerHTML = '';
  if (m) m.classList.remove('mo');
}
function mo_xem_anh(src) { mo_preview_tep(src, 'Ảnh', 'image'); }
function dong_xem_anh() { dong_preview_tep(); }
function mo_tep(du_lieu,ten) { mo_preview_tep(du_lieu, ten || 'Tệp', ''); }
function tai_tep(du_lieu,ten) {
  const src = chuan_hoa_src_tep(du_lieu, ten, '');
  const a=document.createElement('a');
  a.href=src;
  a.download=bo_ky_tu_nguy_hiem(ten||'tep');
  document.body.appendChild(a);
  a.click();
  a.remove();
}
