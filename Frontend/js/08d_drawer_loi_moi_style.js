// Drawer - style loi moi
function dam_bao_style_loi_moi_ui() {
  if (document.getElementById('gs_invite_ui_style')) return;
  const style = document.createElement('style');
  style.id = 'gs_invite_ui_style';
  style.textContent = `
    .invite-panel{display:flex;flex-direction:column;gap:14px;min-width:0;width:100%}
    .invite-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:14px;width:100%}
    .invite-tabs button{height:40px;padding:0 12px;border-radius:12px;border:1px solid var(--border);background:var(--surface);color:var(--text-2);font-size:13px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;box-shadow:none;transition:none}
    .invite-tabs button.on{background:var(--accent-bg);border-color:#93C5FD;color:var(--accent);box-shadow:none}
    .invite-search-block{display:flex;flex-direction:column;gap:10px;padding:12px;border:1px solid var(--border);border-radius:14px;background:var(--surface);min-width:0}
    .invite-scope-text{font-size:13px;color:var(--text-2);line-height:1.45}
    .invite-list{display:flex;flex-direction:column;gap:10px;min-width:0;width:100%}
    .invite-row{display:flex;flex-direction:column;gap:14px;width:100%;min-width:0;padding:16px 18px;border:1px solid var(--border);border-radius:16px;background:var(--surface);box-shadow:none}
    .invite-main{display:flex;flex-direction:row;align-items:center;gap:12px;min-width:0}
    .invite-main .avatar{width:44px;height:44px;min-width:44px;font-size:13px;flex-shrink:0}
    .invite-line{font-size:14px;line-height:1.55;color:var(--text);min-width:0;word-break:break-word;overflow-wrap:anywhere}
    .invite-line strong{font-weight:600;color:var(--text)}
    .invite-meta{margin-top:3px;font-size:12px;color:var(--text-2);line-height:1.35}
    .invite-actions{display:flex;flex-direction:row;align-items:center;justify-content:flex-end;gap:10px;flex-shrink:0;flex-wrap:nowrap}
    .invite-actions .nut-chinh,.invite-actions .nut-phu{height:38px;min-width:96px;padding:0 20px;font-size:13.5px;border-radius:10px;white-space:nowrap;justify-content:center;box-shadow:none}
    .invite-actions .nut-phu{background:var(--surface);border:1px solid var(--border)}
    .invite-empty{padding:22px 12px;text-align:center;color:var(--text-2);font-size:13px;line-height:1.5;border:1px dashed var(--border);border-radius:14px;background:var(--surface)}
    .cho-duyet-header{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;border:1px solid var(--border);border-radius:14px;background:var(--surface);margin-bottom:10px;min-width:0}
    .cho-duyet-title{font-weight:700;font-size:13px;color:var(--text);min-width:0}
    .cho-duyet-row{border-color:var(--border);background:var(--surface)!important}
    @media (max-width:560px){
      .invite-tabs{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
      .invite-tabs button{height:38px;padding:0 8px;font-size:12.5px;border-radius:11px}
      .invite-row{grid-template-columns:minmax(0,1fr) auto;padding:12px;gap:10px;align-items:center}
      .invite-main{grid-template-columns:38px minmax(0,1fr);align-items:center;gap:8px}
      .invite-main .avatar{width:38px;height:38px;min-width:38px;font-size:11px}
      .invite-actions{display:flex;flex-direction:row;gap:8px;flex-wrap:nowrap}
      .invite-actions .nut-chinh,.invite-actions .nut-phu{width:auto;min-width:0;height:38px;padding:0 10px}
      .cho-duyet-header{align-items:stretch;flex-direction:column}
      .cho-duyet-header .nut-chinh{width:100%;height:36px}
    }
  `;
  document.head.appendChild(style);
}
