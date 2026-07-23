// Drawer - mo dong va panel phai
async function mo_drawer(kieu, id) {
  await chuan_bi_du_lieu_drawer(kieu, id);
  giao_dien.drawer = { kieu, id };
  giao_dien.menu_hanh_dong = null;

  if (dang_desktop()) {
    render();
    return;
  }

  document.getElementById('drawer_back').classList.add('mo');
  const drawer = document.getElementById('drawer');
  drawer.classList.add('mo');
  drawer.innerHTML = render_drawer(kieu, id);
}

function dong_drawer() {
  giao_dien.drawer = null;
  giao_dien.tim_thanh_vien = '';
  document.getElementById('drawer_back').classList.remove('mo');
  document.getElementById('drawer').classList.remove('mo');
  if (dang_desktop()) render();
}

function render_panel_phai() {
  if (!giao_dien.drawer) return '';
  return render_drawer(giao_dien.drawer.kieu, giao_dien.drawer.id);
}
