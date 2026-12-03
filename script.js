// 公式LINEのURLをここに設定すると、すべての「無料相談」ボタンのリンク先に反映されます
const LINE_URL = 'https://line.me/R/ti/p/@258gbuss';
// セミナー申込ページのURLをここに設定すると、すべての「セミナーに参加する」ボタンに反映されます
const SEMINAR_URL = 'https://seminar-lp-eight.vercel.app/offline.html?v=3';

// ▼ ファーストビュー：今、悩んでいるのはどれ？（個人／チーム／組織）
document.querySelectorAll('.layer-tab').forEach((tab) => tab.addEventListener('click', () => {
  document.querySelectorAll('.layer-tab').forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
  document.querySelectorAll('.layer-panel').forEach((p) => { p.hidden = p.dataset.panel !== tab.dataset.layer; if (!p.hidden) { p.classList.remove('fade-in'); void p.offsetWidth; p.classList.add('fade-in'); } });
}));

function applyLinks(root) {
  if (LINE_URL) root.querySelectorAll('[data-line]').forEach((a) => { a.href = LINE_URL; a.target = '_blank'; a.rel = 'noopener'; });
  if (SEMINAR_URL) root.querySelectorAll('[data-seminar]').forEach((a) => { a.href = SEMINAR_URL; a.target = '_blank'; a.rel = 'noopener'; });
}
applyLinks(document);

