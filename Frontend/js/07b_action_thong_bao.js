// Action thông báo
async function doc_het_thong_bao() {
  try {
    await api_doc_het_thong_bao();
    giao_dien.thong_bao.forEach(t => t.da_doc = true);
    render();
  } catch(e) {
    toast('Lỗi: ' + e.message);
  }
}
