/* ═══════════════════════════════════════════════
   CONFIG & STATE
═══════════════════════════════════════════════ */
const API_BASE = 'https://groupshare-test.onrender.com/api';
const TOKEN_KEY = 'groupshare_token';
const USER_KEY  = 'groupshare_user';
const GROUP_CACHE_KEY = 'groupshare_last_group';

/* ── UI state (không persist) ── */
let giao_dien = {
  che_do_auth: 'dang_nhap',
  loi_moi_tab: 'nhan_duoc',
  loi_moi_cho_duyet: [],
  kieu_tao: 'tong_hop',
  tim: '',
  tim_nguoi_gui: [],
  tim_nguoi_nhan: [],
  tim_ngay_tu: '',
  tim_ngay_den: '',
  nhanh_ngay: '',
  menu_loc: null,
  mo_goi_y_ngay: false,
  mo_menu: false,
  drawer: null,
  menu_hanh_dong: null,
  menu_tep: null,
  menu_tao_nguoi_nhan: false,
  menu_giao_lai_nguoi_nhan: false,
  tao_anh: [],
  tao_tep: [],
  tao_nhap: { tieu_de:'', noi_dung:'', noi_dung_html:'', nguoi_nhan:['toan_nhom'], deadline:'', tim_nguoi_nhan:'' },
  giao_lai_nhap: { bai_id:null, nhom_id:null, tieu_de:'', noi_dung:'', noi_dung_html:'', nguoi_nhan:[], nguoi_ap_dung:[], deadline:'', tim_nguoi_nhan:'', tep:[], kieu_giao_lai:'giao_lai', pham_vi:'ca_nhan' },
  tao_nhom: { ten:'', mo_ta:'' },
  bl_tam: {},
  sua_bai_tam: {},
  sua_bl_tam: {},
  lua_chon_editor: {},
  tim_bl_nguoi_gui: '',
  loc_bl_nguoi_gui: [],
  mo_bl_loc: false,
  tim_thanh_vien: '',
  dang_tra_loi_bl: {},   /* { [bl_id]: bool } — đang nhập reply comment */
  mo_task_comment: {},    /* { [bl_id]: bool } — mở/đóng bình luận hệ thống của task */
  mo_task_ca_nhan: {},    /* { [bai_id]: bool } — mở/đóng danh sách trạng thái từng người */
  mo_popup_xem: null,    /* bai_id đang mở popup xem ai */
  preview_tep: null,     /* { src, ten, loai, kieu } — tệp đang xem trước */
  mention: { mo:false, editorId:null, query:'', items:[], index:0 },
  /* dữ liệu fetch từ API */
  nhoms: [],
  nhom_hien_tai: null,
  thanh_vien_hien_tai: [],
  bai_viet: [],
  binh_luan: {},   /* { [bai_id]: [...] } */
  thong_bao: [],
  loi_moi_nhan: [],
  loi_moi_gui: [],
  nguoi_dung_cache: {},  /* { [ten_dang_nhap]: ho_ten } */
  dang_tai: false,
  dang_xu_ly: {},
};

let realtime_stream = null;
let realtime_group_id = null;
let reconnect_realtime_timer = null;
let dang_dong_bo_nen = false;
let render_shell_key = '';
let da_hydrate_cache = false;
let dang_xu_ly_token_loi = false;
let lan_cap_nhat_cuc_bo_cuoi = 0;
let realtime_dong_bo_timer = null;

/* ── Icons ── */
const ICON_ANH = `<svg viewBox="0 0 24 24"><rect x="3.75" y="5.25" width="16.5" height="13.5" rx="2.25"/><circle cx="9" cy="10" r="1.25"/><path d="M5.5 16l4.2-4.2a1 1 0 0 1 1.4 0L14 14.7"/><path d="M12.8 13.6l1.2-1.2a1 1 0 0 1 1.4 0l3.1 3.1"/></svg>`;
const ICON_TEP = `<svg viewBox="0 0 24 24"><path d="M14 3.75H7.75a2 2 0 0 0-2 2v12.5a2 2 0 0 0 2 2h8.5a2 2 0 0 0 2-2V8.25z"/><path d="M14 3.75v4.5h4.5"/><path d="M9 12.25h6"/><path d="M9 15.25h6"/></svg>`;
const ICON_TIM = `<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>`;
const ICON_BINH_LUAN = `<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M6 18l-2 2V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6z"/></svg>`;
const ICON_TIM_KIEM = `<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="6"/><path d="M20 20l-4.2-4.2"/></svg>`;
const ICON_NGUOI = `<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M12 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z"/><path d="M5 19a7 7 0 0 1 14 0"/></svg>`;
const ICON_LICH = `<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"><rect x="3.75" y="5.75" width="16.5" height="14.5" rx="2"/><path d="M7.5 3.75v4M16.5 3.75v4M3.75 9.25h16.5"/><path d="M8.5 13h3M8.5 16h7"/></svg>`;
const ICON_CHEVRON = `<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M8 10l4 4 4-4"/></svg>`;
const ICON_MUI_TEN = `<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>`;
const ICON_BA_CHAM = `<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/></svg>`;
const ICON_XEM = `<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.8-6 10-6 10 6 10 6-3.8 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="3"/></svg>`;
const ICON_TAI_XUONG = `<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4.5v10M8.5 11.5l3.5 3.5 3.5-3.5M5 18.5h14"/></svg>`;
const ICON_XOA = `<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6l12 12M18 6 6 18"/></svg>`;
const ICON_CONG = `<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg>`;
const ICON_BELL = `<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`;
const ICON_EDIT = `<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`;

const ICON_REPLY = `<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M9 17l-5-5 5-5"/><path d="M4 12h9a7 7 0 0 1 7 7"/></svg>`;

