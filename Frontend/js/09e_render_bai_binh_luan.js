// Render - bai viet va binh luan
function render_bai_body_chinh(b) {
  if (b.dang_sua) {
    const t = lay_sua_bai_tam(b.id);
    const bid = b.id;
    const richText = render_rich_text('sua_bai_noi_dung_' + bid, 'sua_bai', 'noi_dung', t.noi_dung_html || '', 'Viết nội dung...', '<button type="button" class="nut-tep" onclick="document.getElementById(\'sua_bai_tep_' + bid + '\').click()" title="Thêm tệp">' + ICON_TEP + '</button><input class="an" id="sua_bai_tep_' + bid + '" type="file" multiple onchange="them_file_sua_bai(' + bid + ',this,\'tep\')"/>');
    const preview = render_preview_sua_bai(bid);
    return '<div class="sua-bai-form">'
      + '<div class="form-field"><div class="truong">Tiêu đề</div><input class="o" id="sua_tieu_de_' + bid + '" value="' + escape_html(t.tieu_de || '') + '" placeholder="Tiêu đề..." oninput="cap_nhat_sua_bai(' + bid + ',\'tieu_de\',this.value)"/></div>'
      + '<div class="form-field"><div class="truong">Nội dung</div><div class="rt-compose">' + richText + '<div class="rt-inline-preview">' + preview + '</div></div></div>'
      + '<div class="sua-bai-actions">'
      + '<button class="nut-chinh" onclick="luu_sua_bai(' + bid + ')">Lưu</button>'
      + '<button class="nut-phu" onclick="huy_sua_bai(' + bid + ')">Hủy</button>'
      + '</div></div>';
  }
  return render_noi_dung_html(b, 'noi-dung-bai')
    + render_dinh_kem(b.anh_dinh_kem || [], b.tep_dinh_kem || [], 'bai_' + b.id);
}

function lay_so_tuong_tac_bai_hien_thi(b) {
  const bls = giao_dien.binh_luan[b.id] || [];
  const daTaiBinhLuan = Array.isArray(giao_dien.binh_luan[b.id]);
  const soBinhLuan = daTaiBinhLuan && typeof dem_binh_luan_thuong === 'function'
    ? dem_binh_luan_thuong(b.id)
    : (b.so_binh_luan !== undefined ? b.so_binh_luan : bls.length);
  const soPhanHoi = daTaiBinhLuan && typeof dem_phan_hoi_bai_viet === 'function'
    ? dem_phan_hoi_bai_viet(b.id)
    : (b.so_phan_hoi_task || b.so_phan_hoi || 0);
  return { soBinhLuan, soPhanHoi };
}

function render_tuong_tac_binh_luan_phan_hoi(b) {
  const so = lay_so_tuong_tac_bai_hien_thi(b);
  if (la_task(b)) {
    return `<span class="tt-count-group"><span>${so.soBinhLuan} bình luận</span><span class="tt-sep">•</span><span>${so.soPhanHoi} phản hồi</span></span>`;
  }
  return `<span>${so.soBinhLuan} bình luận</span>`;
}

function render_bai(b, u) {
  const la_tac_gia = b.tac_gia === u.ten_dang_nhap;
  const thoi_gian_hien = b.thoi_gian || (b.ngay_tao ? new Date(b.ngay_tao).toLocaleString('vi-VN', {hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit'}) : '');
  const laTaskCoDeadline = la_task(b);
  const soNguoiNhan = laTaskCoDeadline ? (la_gui_toan_nhom(b) ? 'To\u00e0n nh\u00f3m' : (lay_ds_nguoi_nhan(b).length + ' ng\u01b0\u1eddi nh\u1eadn')) : '';
  const menuHanhDong = !b.dang_sua ? render_menu_hanh_dong('bai', b.id, la_tac_gia) : '';
  return '<article class="the">'
    + '<div class="the-head">'
    + '<div class="meta">'
    + '<div class="avatar">' + avatar_chu(lay_ten(b.tac_gia)||b.tac_gia) + '</div>'
    + '<div><div class="ten">' + escape_html(lay_ten(b.tac_gia)||b.tac_gia) + '</div><div class="sub">' + thoi_gian_hien + '</div></div>'
    + '</div>'
    + '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">'
    + (soNguoiNhan ? '<span class="nhan">' + soNguoiNhan + '</span>' : '')
    + menuHanhDong
    + '</div></div>'
    + (!b.dang_sua && b.tieu_de ? '<div class="post-title">' + escape_html(b.tieu_de) + '</div>' : '')
    + (!b.dang_sua ? render_task_box(b, u) : '')
    + render_bai_body_chinh(b)
    + '<div class="tuong-tac">'
    + '<button class="tt-btn" onclick="mo_drawer(\'binh_luan\',' + b.id + ')"><span class="icon-inline">' + ICON_BINH_LUAN + '</span>' + render_tuong_tac_binh_luan_phan_hoi(b) + '</button>'
    + '</div>'
    + '</article>';
}

function render_bl(bl, u, baiId) {
  const la_tac_gia = bl.tac_gia === u.ten_dang_nhap;
  const thoi_gian_hien = bl.thoi_gian || (bl.ngay_tao ? new Date(bl.ngay_tao).toLocaleString('vi-VN',{hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit'}) : '');
  const tenHienThi = bl.ho_ten || lay_ten(bl.tac_gia) || bl.tac_gia;
  const nhom = nhom_hien_tai();
  const coTheBL = nhom?.trang_thai === 'dang_hoat_dong';

  if (bl.reply_id || la_log_task(bl)) return '';

  const dsReply = (baiId ? (giao_dien.binh_luan[baiId] || []) : Object.values(giao_dien.binh_luan).flat())
    .filter(r => Number(r.reply_id) === Number(bl.id) && la_binh_luan_thuong(r, baiId))
    .sort((a,b) => new Date(a.ngay_tao).getTime() - new Date(b.ngay_tao).getTime());

  const soReply = dsReply.length;
  const dangTraLoi = !!giao_dien.dang_tra_loi_bl[bl.id];

  return `<div class="bl">
    <div class="bl-top">
      <div style="display:flex;align-items:center;gap:8px">
        <div class="avatar" style="width:28px;height:28px;font-size:10px">${avatar_chu(tenHienThi)}</div>
        <span class="bl-ten">${escape_html(tenHienThi)}</span>
        <span class="bl-time">${thoi_gian_hien}${bl.da_sua?' · <span class="da-sua">đã sửa</span>':''}</span>
      </div>
      ${render_menu_hanh_dong('bl', bl.id, la_tac_gia)}
    </div>
    ${bl.dang_sua
      ? (()=>{const t=lay_sua_bl_tam(bl.id);return `<div style="margin-top:8px;display:grid;gap:8px">${render_rich_text(`sua_bl_${bl.id}`,'sua_bl','noi_dung',t.noi_dung_html||'','Sửa bình luận...',`<button type="button" class="nut-tep" onclick="document.getElementById('sua_bl_tep_${bl.id}').click()" title="Thêm tệp">${ICON_TEP}</button><input class="an" id="sua_bl_tep_${bl.id}" type="file" multiple onchange="them_file_sua_binh_luan(${bl.id},this,'tep')"/>`)}<div class="rt-inline-preview">${render_preview_sua_binh_luan(bl.id)}</div><div style="display:flex;gap:6px"><button class="nut-chinh nut-gui" onclick="luu_sua_binh_luan(${bl.id})">Lưu</button><button class="nut-phu nut-gui" onclick="huy_sua_binh_luan(${bl.id})">Hủy</button></div></div>`;})()
      : `${render_noi_dung_html(bl,'bl-nd')}${render_dinh_kem(bl.anh_dinh_kem||[],bl.tep_dinh_kem||[],`bl_${bl.id}`)}`
    }
    <div class="bl-actions-bar">
      ${coTheBL ? `<button class="bl-tra-loi-btn ${dangTraLoi?'on':''}" onclick="toggle_tra_loi_bl(${bl.id})"><span class="icon-inline">${ICON_REPLY}</span> Trả lời${soReply?' · '+soReply:''}</button>` : ''}
    </div>
    ${soReply ? `<div class="bl-replies">
      ${dsReply.map(r => {
        const tenR = r.ho_ten || lay_ten(r.tac_gia) || r.tac_gia;
        const tgR = r.ngay_tao ? new Date(r.ngay_tao).toLocaleString('vi-VN',{hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit'}) : '';
        return `<div class="bl-reply-item">
          <div class="bl-reply-line"></div>
          <div class="bl-reply-body">
            <div class="bl-top">
              <div style="display:flex;align-items:center;gap:8px">
                <div class="avatar" style="width:22px;height:22px;font-size:8px">${avatar_chu(tenR)}</div>
                <span class="bl-ten">${escape_html(tenR)}</span>
                <span class="bl-time">${tgR}${r.da_sua?' · <span class="da-sua">đã sửa</span>':''}</span>
              </div>
              ${render_menu_hanh_dong('bl', r.id, r.tac_gia === u.ten_dang_nhap)}
            </div>
            ${r.dang_sua
              ? (()=>{const t=lay_sua_bl_tam(r.id);return `<div style="margin-top:8px;display:grid;gap:8px">${render_rich_text(`sua_bl_${r.id}`,'sua_bl','noi_dung',t.noi_dung_html||'','Sửa trả lời...',`<button type="button" class="nut-tep" onclick="document.getElementById('sua_bl_tep_${r.id}').click()" title="Thêm tệp">${ICON_TEP}</button><input class="an" id="sua_bl_tep_${r.id}" type="file" multiple onchange="them_file_sua_binh_luan(${r.id},this,'tep')"/>`)}<div class="rt-inline-preview">${render_preview_sua_binh_luan(r.id)}</div><div style="display:flex;gap:6px"><button class="nut-chinh nut-gui" onclick="luu_sua_binh_luan(${r.id})">Lưu</button><button class="nut-phu nut-gui" onclick="huy_sua_binh_luan(${r.id})">Hủy</button></div></div>`;})()
              : `${render_noi_dung_html(r,'bl-nd')}${render_dinh_kem(r.anh_dinh_kem||[],r.tep_dinh_kem||[],`bl_${r.id}`)}`
            }
            ${coTheBL ? `<div class="bl-actions-bar reply-actions"><button class="bl-tra-loi-btn" onclick="toggle_tra_loi_bl(${bl.id})"><span class="icon-inline">${ICON_REPLY}</span> Trả lời</button></div>` : ''}
          </div>
        </div>`;
      }).join('')}
    </div>` : ''}
    ${dangTraLoi && coTheBL ? `<div class="bl-reply-form">
      ${render_rich_text(`tra_loi_bl_${bl.id}`,'bl_tam','noi_dung',lay_du_lieu_binh_luan_tam('reply_'+bl.id).noi_dung_html||'','Trả lời bình luận...',`<button type="button" class="nut-tep" onclick="document.getElementById('tra_loi_bl_tep_${bl.id}').click()" title="Thêm tệp">${ICON_TEP}</button><input class="an" id="tra_loi_bl_tep_${bl.id}" type="file" multiple onchange="them_file_binh_luan('reply_${bl.id}',this,'tep')"/>`)}
      <div class="rt-inline-preview">${render_preview_binh_luan('reply_'+bl.id)}</div><div style="display:flex;gap:6px;margin-top:6px">
        <button class="nut-chinh nut-gui" onclick="gui_tra_loi_bl(${baiId},${bl.id})">Gửi</button>
        <button class="nut-phu nut-gui" onclick="toggle_tra_loi_bl(${bl.id})">Hủy</button>
      </div>
    </div>` : ''}
  </div>`;
}

function nhan_trang_thai_phan_hoi_task(bl) {
  return 'Bài nộp task';
}

function render_bl_phan_hoi_doc_lap(bl, u, baiId) {
  if (!la_bai_nop_task(bl)) return '';
  const laTacGia = bl.tac_gia === u.ten_dang_nhap;
  const thoiGian = bl.thoi_gian || (bl.ngay_tao ? new Date(bl.ngay_tao).toLocaleString('vi-VN',{hour:'2-digit',minute:'2-digit',month:'2-digit',day:'2-digit'}) : '');
  const ten = bl.ho_ten || lay_ten(bl.tac_gia) || bl.tac_gia;
  const nhom = nhom_hien_tai();
  const coTheBL = nhom?.trang_thai === 'dang_hoat_dong';
  const dsGopY = (giao_dien.binh_luan[baiId] || [])
    .filter(r => Number(r.reply_id) === Number(bl.id) && !la_log_task(r))
    .sort((a,b) => new Date(a.ngay_tao).getTime() - new Date(b.ngay_tao).getTime());
  const soGopY = dsGopY.length;
  const dangGopY = !!giao_dien.dang_tra_loi_bl[bl.id];

  return `<div class="bl task-comment-bl task-submission-bl">
    <div class="bl-top task-submission-head">
      <div class="task-submission-head-main">
        <div class="avatar task-submission-avatar">${avatar_chu(ten)}</div>
        <div class="task-submission-title-wrap">
          <div class="task-submission-name-line">
            <span class="bl-ten task-submission-name" title="${escape_html(ten)}">${escape_html(ten)}</span>
            <span class="task-response-type">Bài nộp task</span>
          </div>
          <div class="bl-time task-submission-time">${thoiGian}${bl.da_sua?' · <span class="da-sua">đã sửa</span>':''}</div>
        </div>
      </div>
      <div class="task-submission-menu">${render_menu_hanh_dong('bl', bl.id, laTacGia)}</div>
    </div>
    ${bl.dang_sua
      ? (()=>{const t=lay_sua_bl_tam(bl.id);return `<div style="margin-top:8px;display:grid;gap:8px">${render_rich_text(`sua_bl_${bl.id}`,'sua_bl','noi_dung',t.noi_dung_html||'','Sửa bài nộp...',`<button type="button" class="nut-tep" onclick="document.getElementById('sua_bl_tep_${bl.id}').click()" title="Thêm tệp">${ICON_TEP}</button><input class="an" id="sua_bl_tep_${bl.id}" type="file" multiple onchange="them_file_sua_binh_luan(${bl.id},this,'tep')"/>`)}<div class="rt-inline-preview">${render_preview_sua_binh_luan(bl.id)}</div><div style="display:flex;gap:6px"><button class="nut-chinh nut-gui" onclick="luu_sua_binh_luan(${bl.id})">Lưu</button><button class="nut-phu nut-gui" onclick="huy_sua_binh_luan(${bl.id})">Hủy</button></div></div>`;})()
      : `${render_noi_dung_html(bl,'bl-nd')}${render_dinh_kem(bl.anh_dinh_kem||[],bl.tep_dinh_kem||[],`bl_${bl.id}`)}`
    }
    <div class="bl-actions-bar">
      ${coTheBL ? `<button class="bl-tra-loi-btn ${dangGopY?'on':''}" onclick="toggle_tra_loi_bl(${bl.id})"><span class="icon-inline">${ICON_REPLY}</span> Góp ý${soGopY?' · '+soGopY:''}</button>` : (soGopY ? `<span class="mini">${soGopY} bình luận</span>` : '')}
    </div>
    ${soGopY ? `<div class="bl-replies task-submission-replies">
      ${dsGopY.map(r => {
        const tenR = r.ho_ten || lay_ten(r.tac_gia) || r.tac_gia;
        const tgR = r.ngay_tao ? new Date(r.ngay_tao).toLocaleString('vi-VN',{hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit'}) : '';
        return `<div class="bl-reply-item">
          <div class="bl-reply-line"></div>
          <div class="bl-reply-body">
            <div class="bl-top">
              <div style="display:flex;align-items:center;gap:8px">
                <div class="avatar" style="width:22px;height:22px;font-size:8px">${avatar_chu(tenR)}</div>
                <span class="bl-ten">${escape_html(tenR)}</span>
                <span class="bl-time">${tgR}${r.da_sua?' · <span class="da-sua">đã sửa</span>':''}</span>
              </div>
              ${render_menu_hanh_dong('bl', r.id, r.tac_gia === u.ten_dang_nhap)}
            </div>
            ${r.dang_sua
              ? (()=>{const t=lay_sua_bl_tam(r.id);return `<div style="margin-top:8px;display:grid;gap:8px">${render_rich_text(`sua_bl_${r.id}`,'sua_bl','noi_dung',t.noi_dung_html||'','Sửa góp ý...',`<button type="button" class="nut-tep" onclick="document.getElementById('sua_bl_tep_${r.id}').click()" title="Thêm tệp">${ICON_TEP}</button><input class="an" id="sua_bl_tep_${r.id}" type="file" multiple onchange="them_file_sua_binh_luan(${r.id},this,'tep')"/>`)}<div class="rt-inline-preview">${render_preview_sua_binh_luan(r.id)}</div><div style="display:flex;gap:6px"><button class="nut-chinh nut-gui" onclick="luu_sua_binh_luan(${r.id})">Lưu</button><button class="nut-phu nut-gui" onclick="huy_sua_binh_luan(${r.id})">Hủy</button></div></div>`;})()
              : `${render_noi_dung_html(r,'bl-nd')}${render_dinh_kem(r.anh_dinh_kem||[],r.tep_dinh_kem||[],`bl_${r.id}`)}`
            }
          </div>
        </div>`;
      }).join('')}
    </div>` : ''}
    ${dangGopY && coTheBL ? `<div class="bl-reply-form task-submission-comment-form">
      ${render_rich_text(`tra_loi_bl_${bl.id}`,'bl_tam','noi_dung',lay_du_lieu_binh_luan_tam('reply_'+bl.id).noi_dung_html||'','Viết góp ý cho bài nộp...',`<button type="button" class="nut-tep" onclick="document.getElementById('tra_loi_bl_tep_${bl.id}').click()" title="Thêm tệp">${ICON_TEP}</button><input class="an" id="tra_loi_bl_tep_${bl.id}" type="file" multiple onchange="them_file_binh_luan('reply_${bl.id}',this,'tep')"/>`)}
      <div class="rt-inline-preview">${render_preview_binh_luan('reply_'+bl.id)}</div><div style="display:flex;gap:6px;margin-top:6px">
        <button class="nut-chinh nut-gui" onclick="gui_tra_loi_bl(${baiId},${bl.id})">Gửi góp ý</button>
        <button class="nut-phu nut-gui" onclick="toggle_tra_loi_bl(${bl.id})">Hủy</button>
      </div>
    </div>` : ''}
  </div>`;
}
