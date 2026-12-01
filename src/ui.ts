export function renderFaviconSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <defs>
    <radialGradient id="yg-orb" cx="35%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#a5b4fc"/>
      <stop offset="55%" stop-color="#6366f1"/>
      <stop offset="100%" stop-color="#4338ca"/>
    </radialGradient>
    <radialGradient id="yg-glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#6366f1" stop-opacity="0.42"/>
      <stop offset="100%" stop-color="#6366f1" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="64" height="64" rx="16" fill="#0e0e0d"/>
  <rect x="1" y="1" width="62" height="62" rx="15" stroke="#ffffff" stroke-opacity="0.09" stroke-width="1.5"/>
  <circle cx="44" cy="21" r="14" fill="url(#yg-glow)"/>
  <path
    d="M19 18L32 35.5V48"
    stroke="#f6f5f2"
    stroke-width="7.5"
    stroke-linecap="round"
    stroke-linejoin="round"
  />
  <circle cx="44" cy="21" r="6.5" fill="url(#yg-orb)"/>
</svg>`;
}

export function renderPortalHtml(domain: string, authenticated = false): string {
  const yLogoSvg = `<img src="/favicon.svg?v=2" alt="Y Mail" style="width:100%;height:100%;display:block;border-radius:inherit;" />`;

  return `<!DOCTYPE html>
<html lang="en" data-theme="dark" data-density="comfortable">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <meta name="theme-color" content="#0c0e13" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg?v=2" />
  <link rel="apple-touch-icon" href="/favicon.svg?v=2" />
  <title>Y Mail — ${domain}</title>
  <style>
    :root {
      --bg: #090b10;
      --bg-sidebar: #0d1017;
      --bg-surface: #121620;
      --bg-card: #161b27;
      --bg-hover: rgba(255, 255, 255, 0.05);
      --bg-active: rgba(99, 102, 241, 0.14);
      --border: rgba(255, 255, 255, 0.08);
      --border-strong: rgba(255, 255, 255, 0.14);
      --text: #f1f5f9;
      --text-secondary: #cbd5e1;
      --text-muted: #7c879d;
      --accent: #6366f1;
      --accent-hover: #5254e8;
      --accent-text: #a5b4fc;
      --accent-soft: rgba(99, 102, 241, 0.15);
      --danger: #f87171;
      --danger-soft: rgba(239, 68, 68, 0.14);
      --success: #34d399;
      --success-soft: rgba(52, 211, 153, 0.14);
      --star: #fbbf24;
      --radius-sm: 8px;
      --radius: 12px;
      --radius-lg: 16px;
      --shadow-sm: 0 2px 8px rgba(0, 0, 0, 0.25);
      --shadow-lg: 0 20px 50px rgba(0, 0, 0, 0.55);
      --row-py: 12px;
      --bottom-nav-h: 62px;
    }
    [data-theme="light"] {
      --bg: #f8fafc;
      --bg-sidebar: #f1f5f9;
      --bg-surface: #ffffff;
      --bg-card: #ffffff;
      --bg-hover: rgba(15, 23, 42, 0.045);
      --bg-active: rgba(79, 70, 229, 0.09);
      --border: rgba(15, 23, 42, 0.09);
      --border-strong: rgba(15, 23, 42, 0.16);
      --text: #0f172a;
      --text-secondary: #334155;
      --text-muted: #64748b;
      --accent: #4f46e5;
      --accent-hover: #4338ca;
      --accent-text: #4f46e5;
      --accent-soft: rgba(79, 70, 229, 0.1);
      --danger: #dc2626;
      --danger-soft: rgba(220, 38, 38, 0.1);
      --success: #059669;
      --success-soft: rgba(5, 150, 105, 0.1);
      --star: #d97706;
      --shadow-sm: 0 1px 4px rgba(15, 23, 42, 0.06);
      --shadow-lg: 0 20px 50px rgba(15, 23, 42, 0.14);
    }
    [data-density="compact"] {
      --row-py: 8px;
    }

    * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
    html, body {
      margin: 0; padding: 0; height: 100%;
      font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif;
      background: var(--bg); color: var(--text);
      -webkit-font-smoothing: antialiased;
      font-size: 14px;
    }
    button, input, textarea, select { font-family: inherit; color: inherit; }
    button { cursor: pointer; border: none; background: transparent; padding: 0; }
    svg { display: block; flex-shrink: 0; }
    .hidden { display: none !important; }

    input:-webkit-autofill,
    input:-webkit-autofill:hover,
    input:-webkit-autofill:focus,
    textarea:-webkit-autofill {
      -webkit-text-fill-color: var(--text);
      -webkit-box-shadow: 0 0 0 1000px var(--bg-surface) inset;
      transition: background-color 5000s ease-in-out 0s;
    }

    ::-webkit-scrollbar { width: 6px; height: 6px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: var(--border-strong); border-radius: 99px; }

    .icon-btn {
      width: 32px; height: 32px; border-radius: var(--radius-sm);
      display: inline-flex; align-items: center; justify-content: center;
      color: var(--text-muted); transition: background 0.14s, color 0.14s;
    }
    .icon-btn:hover { background: var(--bg-hover); color: var(--text); }
    .icon-btn.active { color: var(--accent-text); background: var(--accent-soft); }

    .btn-primary {
      display: inline-flex; align-items: center; justify-content: center; gap: 8px;
      padding: 10px 16px; border-radius: var(--radius-sm);
      background: var(--accent); color: #fff; font-weight: 600; font-size: 13.5px;
      transition: background 0.15s, transform 0.1s, opacity 0.15s;
    }
    .btn-primary:hover { background: var(--accent-hover); }
    .btn-primary:active { transform: scale(0.98); }
    .btn-primary:disabled { opacity: 0.55; cursor: not-allowed; }

    .btn-secondary {
      display: inline-flex; align-items: center; justify-content: center; gap: 6px;
      padding: 7px 12px; border-radius: var(--radius-sm); font-size: 13px; font-weight: 500;
      border: 1px solid var(--border); background: var(--bg-surface); color: var(--text-secondary);
      transition: background 0.14s, border-color 0.14s, color 0.14s;
    }
    .btn-secondary:hover { background: var(--bg-hover); border-color: var(--border-strong); color: var(--text); }

    .btn-danger {
      display: inline-flex; align-items: center; justify-content: center; gap: 6px;
      padding: 7px 12px; border-radius: var(--radius-sm); font-size: 13px; font-weight: 500;
      background: var(--danger-soft); color: var(--danger);
      transition: opacity 0.14s;
    }
    .btn-danger:hover { opacity: 0.85; }

    .field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 14px; }
    .field label { font-size: 12px; color: var(--text-muted); font-weight: 500; }
    .input, .textarea, .select {
      width: 100%; padding: 10px 12px; border-radius: var(--radius-sm);
      background: var(--bg-surface); border: 1px solid var(--border);
      font-size: 14px; outline: none; transition: border-color 0.15s, box-shadow 0.15s;
    }
    .input:focus, .textarea:focus, .select:focus {
      border-color: var(--accent);
      box-shadow: 0 0 0 3px var(--accent-soft);
    }
    .textarea { resize: vertical; line-height: 1.55; }
    .error-text { color: var(--danger); font-size: 12.5px; margin-top: 6px; min-height: 16px; }
    .kbd {
      font-size: 10.5px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      padding: 2px 5px; border-radius: 5px; border: 1px solid var(--border-strong);
      color: var(--text-muted); background: var(--bg);
    }

    /* Login View */
    #login-view {
      min-height: 100vh; display: flex; align-items: center; justify-content: center;
      padding: 24px;
      background:
        radial-gradient(600px circle at 50% 0%, rgba(99, 102, 241, 0.18), transparent 65%),
        var(--bg);
    }
    .login-card {
      width: 100%; max-width: 390px; background: var(--bg-surface);
      border: 1px solid var(--border); border-radius: var(--radius-lg); padding: 30px 28px;
      box-shadow: var(--shadow-lg);
    }
    .login-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 22px; }
    .brand-row { display: flex; align-items: center; gap: 12px; }
    .brand-mark {
      width: 40px; height: 40px; border-radius: 11px;
      display: grid; place-items: center; overflow: hidden;
      box-shadow: 0 6px 18px rgba(99, 102, 241, 0.3);
    }
    .lang-pill {
      font-size: 11.5px; font-weight: 600; padding: 4px 9px; border-radius: 99px;
      border: 1px solid var(--border); color: var(--text-muted); background: var(--bg);
    }
    .lang-pill:hover { color: var(--text); border-color: var(--border-strong); }
    .login-card h1 { margin: 0 0 6px; font-size: 20px; letter-spacing: -0.02em; }
    .login-card p { margin: 0 0 22px; color: var(--text-muted); font-size: 13.5px; line-height: 1.5; }

    /* App 3-Column Shell */
    #app-view {
      display: grid;
      grid-template-columns: 248px 370px 1fr;
      height: 100vh; height: 100dvh;
      overflow: hidden;
    }

    /* Sidebar */
    .sidebar {
      background: var(--bg-sidebar);
      border-right: 1px solid var(--border);
      display: flex; flex-direction: column;
      padding: 14px 10px;
      overflow-y: auto;
    }
    .sidebar-top {
      display: flex; align-items: center; justify-content: space-between;
      padding: 2px 6px 14px;
    }
    .workspace-pill { display: flex; align-items: center; gap: 9px; min-width: 0; }
    .workspace-logo {
      width: 26px; height: 26px; border-radius: 7px;
      display: grid; place-items: center; overflow: hidden;
    }
    .workspace-name {
      font-weight: 700; font-size: 14px; letter-spacing: -0.01em;
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    .compose-cta {
      width: 100%; padding: 9px 14px; border-radius: 10px;
      background: var(--accent); color: #fff; font-weight: 600; font-size: 13.5px;
      display: flex; align-items: center; justify-content: space-between;
      margin-bottom: 14px; box-shadow: 0 4px 14px rgba(99, 102, 241, 0.28);
      transition: background 0.15s, transform 0.1s;
    }
    .compose-cta:hover { background: var(--accent-hover); }
    .compose-cta:active { transform: scale(0.985); }
    .compose-cta .kbd {
      background: rgba(255, 255, 255, 0.16); border-color: rgba(255, 255, 255, 0.22); color: #fff;
    }

    .nav-group { display: flex; flex-direction: column; gap: 2px; margin-bottom: 18px; }
    .nav-section {
      display: flex; align-items: center; justify-content: space-between;
      padding: 4px 10px 6px; font-size: 11px; font-weight: 600;
      text-transform: uppercase; letter-spacing: 0.06em; color: var(--text-muted);
    }
    .nav-item {
      display: flex; align-items: center; justify-content: space-between;
      padding: 7.5px 10px; border-radius: var(--radius-sm);
      font-size: 13.5px; color: var(--text-muted);
      transition: background 0.12s, color 0.12s; text-align: left; width: 100%;
    }
    .nav-item:hover { background: var(--bg-hover); color: var(--text); }
    .nav-item.active { background: var(--bg-active); color: var(--text); font-weight: 600; }
    .nav-item.active svg { color: var(--accent-text); }
    .nav-left { display: flex; align-items: center; gap: 10px; min-width: 0; }
    .nav-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .badge {
      font-size: 11px; min-width: 20px; text-align: center;
      padding: 1px 6px; border-radius: 99px;
      color: var(--text-muted); font-weight: 600;
    }
    .badge.unread { background: var(--accent); color: #fff; }

    .mb-row { display: flex; align-items: center; gap: 2px; border-radius: var(--radius-sm); }
    .mb-row .nav-item { flex: 1; min-width: 0; }
    .mb-actions { display: flex; align-items: center; opacity: 0; transition: opacity 0.12s; }
    .mb-row:hover .mb-actions { opacity: 1; }
    .mb-mini {
      width: 24px; height: 24px; border-radius: 6px;
      display: grid; place-items: center; color: var(--text-muted);
    }
    .mb-mini:hover { background: var(--bg-hover); color: var(--text); }
    .mb-mini.del:hover { background: var(--danger-soft); color: var(--danger); }

    .sidebar-footer {
      margin-top: auto; padding-top: 12px; border-top: 1px solid var(--border);
      display: flex; align-items: center; justify-content: space-between; gap: 6px;
    }
    .status-chip {
      display: inline-flex; align-items: center; gap: 6px;
      font-size: 11.5px; color: var(--text-muted); padding: 4px 8px;
    }
    .status-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--success); }

    /* Message List Pane */
    .list-pane {
      border-right: 1px solid var(--border);
      display: flex; flex-direction: column;
      background: var(--bg); overflow: hidden;
    }
    .list-header {
      padding: 12px 12px 10px;
      border-bottom: 1px solid var(--border);
      display: flex; align-items: center; gap: 8px;
    }
    .search-wrap { flex: 1; position: relative; display: flex; align-items: center; }
    .search-icon { position: absolute; left: 10px; color: var(--text-muted); pointer-events: none; }
    .search-input {
      width: 100%; padding: 8px 34px 8px 32px; border-radius: var(--radius-sm);
      font-size: 13px; background: var(--bg-surface); border: 1px solid var(--border);
      outline: none; transition: border-color 0.15s;
    }
    .search-input:focus { border-color: var(--accent); }
    .search-kbd { position: absolute; right: 8px; pointer-events: none; }

    .list-subheader {
      padding: 8px 14px; border-bottom: 1px solid var(--border);
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      background: var(--bg);
    }
    .filter-title { font-size: 13px; font-weight: 600; display: flex; align-items: center; gap: 8px; }
    .filter-count { font-size: 12px; color: var(--text-muted); font-weight: 400; }
    .filter-pills { display: flex; gap: 4px; }
    .chip-tab {
      font-size: 11.5px; padding: 3px 9px; border-radius: 99px;
      color: var(--text-muted); font-weight: 500;
      transition: background 0.12s, color 0.12s;
    }
    .chip-tab:hover { background: var(--bg-hover); color: var(--text); }
    .chip-tab.active { background: var(--accent-soft); color: var(--accent-text); font-weight: 600; }

    .msg-list { flex: 1; overflow-y: auto; }
    .date-divider {
      padding: 10px 14px 5px; font-size: 11px; font-weight: 600;
      text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-muted);
      position: sticky; top: 0; background: var(--bg); z-index: 2;
    }
    .msg-item {
      display: grid; grid-template-columns: 36px 1fr; gap: 11px;
      padding: var(--row-py) 14px;
      border-bottom: 1px solid var(--border);
      cursor: pointer; transition: background 0.12s; position: relative;
    }
    .msg-item:hover { background: var(--bg-hover); }
    .msg-item.active { background: var(--bg-active); }
    .msg-item.unread .msg-sender,
    .msg-item.unread .msg-subject { color: var(--text); font-weight: 700; }

    .avatar {
      width: 36px; height: 36px; border-radius: 50%;
      display: grid; place-items: center; font-weight: 700; font-size: 13px;
      color: #fff; flex-shrink: 0; position: relative; margin-top: 2px;
      letter-spacing: 0.02em;
    }
    .unread-dot {
      position: absolute; top: -1px; right: -1px;
      width: 10px; height: 10px; border-radius: 50%;
      background: var(--accent); border: 2px solid var(--bg);
    }
    .msg-main { min-width: 0; }
    .msg-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 3px; }
    .msg-sender {
      font-size: 13.5px; color: var(--text-secondary);
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    .msg-time { font-size: 11.5px; color: var(--text-muted); flex-shrink: 0; }
    .msg-subject {
      font-size: 13px; color: var(--text-secondary); margin-bottom: 3px;
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    .msg-snippet {
      font-size: 12px; color: var(--text-muted);
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    .msg-footer-row {
      display: flex; align-items: center; justify-content: space-between;
      gap: 6px; margin-top: 6px;
    }
    .msg-tags { display: flex; gap: 5px; align-items: center; min-width: 0; }
    .pill {
      font-size: 10.5px; padding: 1.5px 7px; border-radius: 99px;
      background: var(--bg-surface); border: 1px solid var(--border);
      color: var(--text-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
      max-width: 170px;
    }
    .row-hover-actions { display: flex; gap: 2px; opacity: 0; transition: opacity 0.12s; }
    .msg-item:hover .row-hover-actions,
    .msg-item.active .row-hover-actions { opacity: 1; }
    .row-act {
      width: 24px; height: 24px; border-radius: 6px;
      display: grid; place-items: center; color: var(--text-muted);
    }
    .row-act:hover { background: var(--bg-surface); color: var(--text); }
    .row-act.starred { color: var(--star); opacity: 1; }

    /* Empty State */
    .empty-state {
      padding: 56px 24px; text-align: center;
      display: flex; flex-direction: column; align-items: center; gap: 10px;
    }
    .empty-icon {
      width: 52px; height: 52px; border-radius: 14px;
      background: var(--bg-surface); border: 1px solid var(--border);
      display: grid; place-items: center; color: var(--text-muted); margin-bottom: 4px;
    }
    .empty-title { font-weight: 600; font-size: 14.5px; color: var(--text); }
    .empty-sub { font-size: 12.5px; color: var(--text-muted); max-width: 270px; line-height: 1.5; }
    .empty-actions { display: flex; gap: 8px; margin-top: 8px; flex-wrap: wrap; justify-content: center; }

    /* Reader Pane */
    .reader-pane {
      display: flex; flex-direction: column;
      background: var(--bg-surface); overflow: hidden;
    }
    .reader-empty {
      flex: 1; display: flex; flex-direction: column; align-items: center;
      justify-content: center; padding: 32px; text-align: center; gap: 10px;
    }
    .reader-toolbar {
      padding: 10px 18px; border-bottom: 1px solid var(--border);
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      background: var(--bg-surface);
    }
    .toolbar-group { display: flex; align-items: center; gap: 6px; }
    .reader-scroll { flex: 1; overflow-y: auto; display: flex; flex-direction: column; }
    .reader-header { padding: 20px 24px 16px; border-bottom: 1px solid var(--border); }
    .reader-subject {
      font-size: 19px; font-weight: 700; letter-spacing: -0.02em;
      margin: 0 0 14px; line-height: 1.3;
    }
    .sender-card { display: flex; align-items: flex-start; gap: 12px; }
    .sender-info { flex: 1; min-width: 0; }
    .sender-line {
      display: flex; align-items: baseline; justify-content: space-between;
      gap: 10px; flex-wrap: wrap;
    }
    .sender-name { font-weight: 600; font-size: 14px; color: var(--text); }
    .sender-email { font-size: 12.5px; color: var(--text-muted); }
    .sender-date { font-size: 12px; color: var(--text-muted); }
    .recipient-line { font-size: 12.5px; color: var(--text-muted); margin-top: 3px; }

    .attachments-bar {
      display: flex; gap: 8px; flex-wrap: wrap; padding: 10px 24px;
      border-bottom: 1px solid var(--border); background: var(--bg);
    }
    .att-chip {
      display: inline-flex; align-items: center; gap: 7px; padding: 6px 11px;
      border-radius: var(--radius-sm); font-size: 12px; text-decoration: none;
      background: var(--bg-surface); border: 1px solid var(--border); color: var(--text);
      transition: border-color 0.14s;
    }
    .att-chip:hover { border-color: var(--accent); }

    .reader-body-wrap { padding: 16px 24px; flex: 1; display: flex; flex-direction: column; }
    .reader-paper {
      border-radius: var(--radius); overflow: hidden;
      border: 1px solid var(--border); background: var(--bg-card);
      flex: 1; min-height: 220px; display: flex; flex-direction: column;
    }
    .reader-paper.light-paper { background: #ffffff; }
    .reader-iframe { width: 100%; flex: 1; min-height: 220px; border: none; background: transparent; }
    .reader-text {
      margin: 0; padding: 18px 20px; white-space: pre-wrap; word-break: break-word;
      font-size: 13.5px; line-height: 1.65; color: var(--text-secondary);
      background: var(--bg-card); border: 1px solid var(--border); border-radius: var(--radius);
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    }

    /* Inline Quick Reply */
    .quick-reply {
      margin: 0 24px 20px; padding: 12px 14px;
      border-radius: var(--radius); border: 1px solid var(--border);
      background: var(--bg);
    }
    .quick-reply-head {
      display: flex; align-items: center; justify-content: space-between;
      font-size: 12px; color: var(--text-muted); margin-bottom: 8px;
    }
    .quick-reply textarea {
      width: 100%; border: none; background: transparent; outline: none;
      font-size: 13.5px; line-height: 1.5; resize: none; min-height: 54px;
    }
    .quick-reply-foot {
      display: flex; align-items: center; justify-content: space-between;
      padding-top: 8px; border-top: 1px solid var(--border); margin-top: 6px;
    }

    /* Modals / Sheets */
    .modal-backdrop {
      position: fixed; inset: 0; background: rgba(0, 0, 0, 0.62);
      backdrop-filter: blur(4px);
      display: flex; align-items: center; justify-content: center; padding: 16px; z-index: 60;
    }
    .modal {
      width: 100%; max-width: 580px; background: var(--bg-surface);
      border: 1px solid var(--border-strong); border-radius: var(--radius-lg);
      box-shadow: var(--shadow-lg); overflow: hidden;
      animation: modalIn 0.16s ease-out;
    }
    @keyframes modalIn {
      from { opacity: 0; transform: translateY(8px) scale(0.985); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
    .modal-header {
      padding: 14px 18px; border-bottom: 1px solid var(--border);
      display: flex; align-items: center; justify-content: space-between;
      font-weight: 600; font-size: 14.5px;
    }
    .modal-body { padding: 18px; max-height: 75vh; overflow-y: auto; }
    .modal-footer {
      padding: 12px 18px; border-top: 1px solid var(--border);
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
    }
    .domain-input-wrap { display: flex; align-items: center; }
    .domain-input-wrap .input { border-top-right-radius: 0; border-bottom-right-radius: 0; }
    .domain-suffix {
      padding: 10px 12px; background: var(--bg); border: 1px solid var(--border);
      border-left: none; border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
      font-size: 13.5px; color: var(--text-muted); white-space: nowrap;
    }
    .provider-pill {
      display: inline-flex; align-items: center; gap: 6px;
      padding: 5px 10px; border-radius: 99px; font-size: 12px; font-weight: 600;
      background: var(--success-soft); color: var(--success);
    }
    .provider-pill.fallback { background: var(--accent-soft); color: var(--accent-text); }

    .shortcut-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .shortcut-row {
      display: flex; align-items: center; justify-content: space-between;
      padding: 7px 10px; border-radius: var(--radius-sm);
      background: var(--bg); border: 1px solid var(--border); font-size: 12.5px;
    }

    .toast {
      position: fixed; bottom: 22px; left: 50%; transform: translateX(-50%); z-index: 100;
      padding: 10px 16px; border-radius: 99px; background: var(--bg-card);
      border: 1px solid var(--border-strong); box-shadow: var(--shadow-lg);
      font-size: 13px; font-weight: 500; display: flex; align-items: center; gap: 8px;
      white-space: nowrap;
    }
    .toast.error { border-color: var(--danger); color: var(--danger); }
    .toast.success { border-color: var(--success); }

    /* Mobile Drawer & Bottom Nav */
    .mobile-only { display: none; }
    .drawer-backdrop {
      display: none; position: fixed; inset: 0; background: rgba(0, 0, 0, 0.55);
      backdrop-filter: blur(2px); z-index: 35;
    }
    .drawer-backdrop.open { display: block; }
    .bottom-nav {
      display: none;
      position: fixed; left: 0; right: 0; bottom: 0;
      height: calc(var(--bottom-nav-h) + env(safe-area-inset-bottom));
      padding-bottom: env(safe-area-inset-bottom);
      background: var(--bg-sidebar); border-top: 1px solid var(--border);
      z-index: 25;
      grid-template-columns: repeat(4, 1fr);
      align-items: center;
    }
    .bnav-btn {
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      gap: 4px; height: 100%; font-size: 11px; color: var(--text-muted); font-weight: 500;
    }
    .bnav-btn.active { color: var(--accent-text); font-weight: 600; }
    .bnav-btn.primary-action { color: var(--accent-text); }
    .bnav-compose-pill {
      display: inline-flex; align-items: center; justify-content: center;
      width: 40px; height: 28px; border-radius: 99px;
      background: var(--accent); color: #fff;
    }

    @media (max-width: 980px) {
      #app-view { grid-template-columns: 230px 1fr; }
      .reader-pane { position: fixed; inset: 0; z-index: 45; }
      .reader-pane.mobile-hidden { display: none; }
      #back-mobile-btn { display: inline-flex !important; }
    }
    @media (max-width: 720px) {
      #app-view { grid-template-columns: 1fr; }
      .mobile-only { display: inline-flex; }
      .search-kbd { display: none; }
      .list-pane { padding-bottom: calc(var(--bottom-nav-h) + env(safe-area-inset-bottom)); }
      .bottom-nav { display: grid; }
      .sidebar {
        position: fixed; top: 0; bottom: 0; left: 0; width: 280px; max-width: 84vw;
        z-index: 50; transform: translateX(-105%); transition: transform 0.2s ease;
        box-shadow: var(--shadow-lg);
      }
      .sidebar.open { transform: translateX(0); }
      .mb-actions { opacity: 1; }
      .input, .textarea, .select, .search-input { font-size: 16px; }
      .modal-backdrop { align-items: flex-end; padding: 0; }
      .modal {
        max-width: 100%; border-bottom-left-radius: 0; border-bottom-right-radius: 0;
        border-bottom: none;
      }
      .reader-toolbar { padding: 8px 10px; gap: 4px; }
      .toolbar-group { gap: 4px; }
      .reader-toolbar .btn-label { display: none; }
      .reader-toolbar .btn-secondary,
      .reader-toolbar .btn-danger { padding: 7px 9px; }
      .reader-header { padding: 14px 16px; }
      .reader-subject { font-size: 17px; margin-bottom: 12px; }
      .reader-body-wrap { padding: 12px 14px; }
      .quick-reply { margin: 0 14px 16px; }
      .toast { bottom: calc(var(--bottom-nav-h) + 14px); }
    }
  </style>
</head>
<body>
  <!-- Login View -->
  <div id="login-view"${authenticated ? ' class="hidden"' : ""}>
    <div class="login-card">
      <div class="login-top">
        <div class="brand-row">
          <div class="brand-mark">${yLogoSvg}</div>
          <div>
            <div style="font-weight:700;font-size:15px;">Y Mail</div>
            <div style="font-size:12px;color:var(--text-muted);">mail.${domain}</div>
          </div>
        </div>
        <button id="login-lang-btn" type="button" class="lang-pill" title="Switch language">EN</button>
      </div>
      <h1 data-i18n="loginTitle">Sign in to Y Mail</h1>
      <p id="login-subtitle"></p>
      <form id="login-form">
        <div class="field">
          <label for="login-password" data-i18n="adminPassword">Admin password</label>
          <input id="login-password" class="input" type="password" data-i18n-placeholder="passwordPlaceholder" placeholder="Enter your password" required autofocus />
        </div>
        <button id="login-btn" class="btn-primary" style="width:100%;" type="submit" data-i18n="signIn">Sign in</button>
        <div id="login-error" class="error-text"></div>
      </form>
    </div>
  </div>

  <!-- Main App View -->
  <div id="app-view"${authenticated ? "" : ' class="hidden"'}>
    <div id="drawer-backdrop" class="drawer-backdrop"></div>

    <aside id="sidebar" class="sidebar">
      <div class="sidebar-top">
        <div class="workspace-pill">
          <div class="workspace-logo">${yLogoSvg}</div>
          <span class="workspace-name">${domain}</span>
        </div>
        <div style="display:flex;gap:2px;">
          <button id="theme-btn" class="icon-btn" data-i18n-title="toggleTheme" title="Switch theme">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>
          </button>
          <button id="settings-btn" class="icon-btn" data-i18n-title="settings" title="Settings">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
          </button>
        </div>
      </div>

      <button id="compose-btn" class="compose-cta">
        <span style="display:flex;align-items:center;gap:8px;">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
          <span data-i18n="compose">Compose</span>
        </span>
        <span class="kbd">C</span>
      </button>

      <div class="nav-group" id="folder-nav">
        <button class="nav-item active" data-folder="inbox">
          <span class="nav-left">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/></svg>
            <span class="nav-label" data-i18n="inbox">Inbox</span>
          </span>
          <span id="cnt-inbox" class="badge">0</span>
        </button>
        <button class="nav-item" data-folder="starred">
          <span class="nav-left">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            <span class="nav-label" data-i18n="starred">Starred</span>
          </span>
          <span id="cnt-starred" class="badge">0</span>
        </button>
        <button class="nav-item" data-folder="sent">
          <span class="nav-left">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>
            <span class="nav-label" data-i18n="sent">Sent</span>
          </span>
          <span id="cnt-sent" class="badge">0</span>
        </button>
        <button class="nav-item" data-folder="all">
          <span class="nav-left">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
            <span class="nav-label" data-i18n="allMail">All Mail</span>
          </span>
          <span id="cnt-all" class="badge">0</span>
        </button>
        <button class="nav-item" data-folder="trash">
          <span class="nav-left">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
            <span class="nav-label" data-i18n="trash">Trash</span>
          </span>
          <span id="cnt-trash" class="badge">0</span>
        </button>
      </div>

      <div class="nav-section">
        <span data-i18n="mailboxes">Mailboxes</span>
        <button id="new-mailbox-btn" class="icon-btn" style="width:24px;height:24px;" data-i18n-title="newMailboxTitle" title="Create new mailbox">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
        </button>
      </div>
      <div class="nav-group" id="mailbox-list"></div>

      <div class="sidebar-footer">
        <span class="status-chip"><span class="status-dot"></span> <span data-i18n="connected">Connected</span></span>
        <div style="display:flex;gap:4px;">
          <button id="shortcuts-btn" class="icon-btn" data-i18n-title="shortcutsTitle" title="Keyboard shortcuts (?)">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="M6 8h.001"/><path d="M10 8h.001"/><path d="M14 8h.001"/><path d="M18 8h.001"/><path d="M8 12h.001"/><path d="M12 12h.001"/><path d="M16 12h.001"/><path d="M7 16h10"/></svg>
          </button>
          <button id="logout-btn" class="icon-btn" data-i18n-title="signOut" title="Sign out">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>
          </button>
        </div>
      </div>
    </aside>

    <!-- Message List -->
    <section class="list-pane">
      <div class="list-header">
        <button id="menu-btn" class="icon-btn mobile-only" data-i18n-title="menu" title="Menu">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>
        </button>
        <div class="search-wrap">
          <span class="search-icon">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          </span>
          <input id="search-input" class="search-input" type="search" data-i18n-placeholder="searchPlaceholder" placeholder="Search mail..." />
          <span class="kbd search-kbd">/</span>
        </div>
        <button id="refresh-btn" class="icon-btn" data-i18n-title="refresh" title="Refresh">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>
        </button>
      </div>

      <div class="list-subheader">
        <div class="filter-title">
          <span id="active-filter-label">Inbox</span>
          <span id="list-count" class="filter-count">0</span>
        </div>
        <div class="filter-pills">
          <button id="filter-all-btn" class="chip-tab active" data-i18n="filterAll">All</button>
          <button id="filter-unread-btn" class="chip-tab" data-i18n="filterUnread">Unread</button>
        </div>
      </div>

      <div id="msg-list" class="msg-list"></div>
    </section>

    <!-- Reader Pane -->
    <main id="reader-pane" class="reader-pane mobile-hidden">
      <div id="reader-empty" class="reader-empty">
        <div class="empty-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
        </div>
        <div class="empty-title" data-i18n="selectMessage">Select a message to read</div>
        <div id="reader-empty-sub" class="empty-sub"></div>
      </div>

      <div id="reader-content" class="hidden" style="display:flex;flex-direction:column;height:100%;">
        <div class="reader-toolbar">
          <div class="toolbar-group">
            <button id="back-mobile-btn" class="btn-secondary hidden" data-i18n-title="back" title="Back">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
              <span class="btn-label" data-i18n="back">Back</span>
            </button>
            <button id="reply-btn" class="btn-secondary" data-i18n-title="replyShortcut" title="Reply (R)">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 17 4 12 9 7"/><path d="M20 18v-2a4 4 0 0 0-4-4H4"/></svg>
              <span class="btn-label" data-i18n="reply">Reply</span>
            </button>
            <button id="star-btn" class="icon-btn" data-i18n-title="starShortcut" title="Star (S)">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            </button>
            <button id="unread-btn" class="icon-btn" data-i18n-title="markUnread" title="Mark as unread">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
            </button>
            <button id="paper-toggle-btn" class="icon-btn" data-i18n-title="togglePaper" title="Toggle email background (dark/light)">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
            </button>
            <button id="toggle-mode-btn" class="icon-btn" data-i18n-title="toggleFormat" title="Toggle HTML / Plain Text">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
            </button>
          </div>
          <div class="toolbar-group">
            <button id="trash-btn" class="btn-danger" data-i18n-title="deleteShortcut" title="Delete (E)">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
              <span id="trash-label" class="btn-label" data-i18n="delete">Delete</span>
            </button>
          </div>
        </div>

        <div class="reader-scroll">
          <div class="reader-header">
            <h2 id="reader-subject" class="reader-subject"></h2>
            <div class="sender-card">
              <div id="reader-avatar" class="avatar"></div>
              <div class="sender-info">
                <div class="sender-line">
                  <div>
                    <span id="reader-from-name" class="sender-name"></span>
                    <span id="reader-from-email" class="sender-email"></span>
                  </div>
                  <span id="reader-date" class="sender-date"></span>
                </div>
                <div class="recipient-line"><span data-i18n="toPrefix">To:</span> <span id="reader-to"></span></div>
              </div>
            </div>
          </div>

          <div id="reader-attachments" class="attachments-bar hidden"></div>

          <div class="reader-body-wrap">
            <div id="reader-paper" class="reader-paper">
              <iframe id="reader-iframe" class="reader-iframe" sandbox="allow-popups allow-popups-to-escape-sandbox"></iframe>
            </div>
            <pre id="reader-text" class="reader-text hidden"></pre>
          </div>

          <!-- Inline Quick Reply -->
          <div id="quick-reply-box" class="quick-reply">
            <div class="quick-reply-head">
              <span id="quick-reply-label"></span>
              <button id="expand-reply-btn" class="chip-tab" data-i18n="openFullEditor">Full editor</button>
            </div>
            <textarea id="quick-reply-input" data-i18n-placeholder="quickReplyPlaceholder" placeholder="Write a quick reply..."></textarea>
            <div class="quick-reply-foot">
              <span style="font-size:11.5px;color:var(--text-muted);" id="quick-reply-from"></span>
              <button id="quick-reply-send" class="btn-primary" style="padding:7px 14px;font-size:12.5px;" data-i18n="sendReply">Send reply</button>
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- Mobile Bottom Nav -->
    <nav class="bottom-nav" id="bottom-nav">
      <button class="bnav-btn active" data-bfolder="inbox">
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/></svg>
        <span data-i18n="inbox">Inbox</span>
      </button>
      <button class="bnav-btn" data-bfolder="sent">
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>
        <span data-i18n="sent">Sent</span>
      </button>
      <button class="bnav-btn" id="bnav-mailboxes">
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8"/></svg>
        <span data-i18n="mailboxes">Mailboxes</span>
      </button>
      <button class="bnav-btn primary-action" id="bnav-compose">
        <span class="bnav-compose-pill">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
        </span>
        <span data-i18n="compose">Compose</span>
      </button>
    </nav>
  </div>

  <!-- Compose Modal -->
  <div id="compose-modal" class="modal-backdrop hidden">
    <div class="modal">
      <div class="modal-header">
        <span id="compose-title">New message</span>
        <button class="icon-btn" data-close="compose-modal">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </div>
      <form id="compose-form">
        <div class="modal-body">
          <div class="field">
            <label for="compose-from" data-i18n="from">From</label>
            <select id="compose-from" class="select" required></select>
          </div>
          <div class="field">
            <label for="compose-to" data-i18n="to">To</label>
            <input id="compose-to" class="input" type="email" multiple placeholder="name@example.com" required />
          </div>
          <div class="field">
            <label for="compose-subject" data-i18n="subject">Subject</label>
            <input id="compose-subject" class="input" type="text" data-i18n-placeholder="subjectPlaceholder" placeholder="Email subject" required />
          </div>
          <div class="field" style="margin-bottom:0;">
            <label for="compose-body" data-i18n="message">Message</label>
            <textarea id="compose-body" class="textarea" rows="8" data-i18n-placeholder="messagePlaceholder" placeholder="Write your message..." required></textarea>
          </div>
          <div id="compose-error" class="error-text"></div>
        </div>
        <div class="modal-footer">
          <span style="font-size:11.5px;color:var(--text-muted);" data-i18n="ctrlEnterHint">Ctrl + Enter to send</span>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn-secondary" data-close="compose-modal" data-i18n="cancel">Cancel</button>
            <button id="send-submit-btn" type="submit" class="btn-primary" data-i18n="sendEmail">Send email</button>
          </div>
        </div>
      </form>
    </div>
  </div>

  <!-- New Mailbox Modal -->
  <div id="mailbox-modal" class="modal-backdrop hidden">
    <div class="modal" style="max-width:440px;">
      <div class="modal-header">
        <span data-i18n="newMailboxTitle">Create new mailbox</span>
        <button class="icon-btn" data-close="mailbox-modal">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </div>
      <form id="mailbox-form">
        <div class="modal-body">
          <div class="field">
            <label for="mb-local" data-i18n="emailAddress">Email address</label>
            <div class="domain-input-wrap">
              <input id="mb-local" class="input" type="text" placeholder="hi, admin, support..." required />
              <span class="domain-suffix">@${domain}</span>
            </div>
          </div>
          <div class="field" style="margin-bottom:0;">
            <label for="mb-name" data-i18n="displayName">Display name</label>
            <input id="mb-name" class="input" type="text" placeholder="Your name" />
          </div>
          <div id="mb-error" class="error-text"></div>
        </div>
        <div class="modal-footer">
          <span></span>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn-secondary" data-close="mailbox-modal" data-i18n="cancel">Cancel</button>
            <button type="submit" class="btn-primary" data-i18n="createMailbox">Create mailbox</button>
          </div>
        </div>
      </form>
    </div>
  </div>

  <!-- Settings Modal -->
  <div id="settings-modal" class="modal-backdrop hidden">
    <div class="modal" style="max-width:460px;">
      <div class="modal-header">
        <span data-i18n="settingsTitle">Settings</span>
        <button class="icon-btn" data-close="settings-modal">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </div>
      <div class="modal-body">
        <div class="field">
          <label for="language-select" data-i18n="language">Language</label>
          <select id="language-select" class="select">
            <option value="en">English (Default)</option>
            <option value="id">Bahasa Indonesia</option>
          </select>
        </div>
        <div class="field">
          <label for="density-select" data-i18n="density">Display density</label>
          <select id="density-select" class="select">
            <option value="comfortable" data-i18n="densityComfortable">Comfortable</option>
            <option value="compact" data-i18n="densityCompact">Compact</option>
          </select>
        </div>
        <div class="field">
          <label for="catch-all-select" id="catch-all-label">Catch-all mode (*@${domain})</label>
          <select id="catch-all-select" class="select">
            <option value="accept" id="catch-all-opt-accept"></option>
            <option value="reject" id="catch-all-opt-reject"></option>
          </select>
        </div>

        <div style="padding:12px;border-radius:10px;background:var(--bg);border:1px solid var(--border);margin-bottom:14px;">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
            <label for="discord-enabled" style="display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;cursor:pointer;">
              <input id="discord-enabled" type="checkbox" style="accent-color:var(--accent);width:15px;height:15px;" />
              <span data-i18n="discordTitle">Discord webhook notifications</span>
            </label>
            <span id="discord-status-badge" class="pill" style="font-size:11px;"></span>
          </div>
          <div style="display:flex;gap:6px;">
            <input id="discord-url-input" class="input" type="url" placeholder="https://discord.com/api/webhooks/..." style="font-size:12.5px;padding:8px 10px;" />
            <button id="discord-test-btn" type="button" class="btn-secondary" style="white-space:nowrap;" data-i18n="test">Test</button>
          </div>
          <div id="discord-hint" style="font-size:11.5px;color:var(--text-muted);margin-top:6px;"></div>
        </div>

        <div style="padding:12px;border-radius:10px;background:var(--bg);border:1px solid var(--border);margin-bottom:14px;">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
            <label for="telegram-enabled" style="display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;cursor:pointer;">
              <input id="telegram-enabled" type="checkbox" style="accent-color:var(--accent);width:15px;height:15px;" />
              <span data-i18n="telegramTitle">Telegram bot notifications</span>
            </label>
            <span id="telegram-status-badge" class="pill" style="font-size:11px;"></span>
          </div>
          <div style="display:flex;flex-direction:column;gap:6px;">
            <input id="telegram-token-input" class="input" type="password" autocomplete="off" data-i18n-placeholder="telegramTokenPlaceholder" placeholder="Bot token (123456:ABC-DEF...)" style="font-size:12.5px;padding:8px 10px;" />
            <div style="display:flex;gap:6px;">
              <input id="telegram-chat-input" class="input" type="text" data-i18n-placeholder="telegramChatPlaceholder" placeholder="Chat ID (e.g. 123456789 or @channel)" style="font-size:12.5px;padding:8px 10px;" />
              <button id="telegram-test-btn" type="button" class="btn-secondary" style="white-space:nowrap;" data-i18n="test">Test</button>
            </div>
          </div>
          <div id="telegram-hint" style="font-size:11.5px;color:var(--text-muted);margin-top:6px;"></div>
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 12px;border-radius:10px;background:var(--bg);border:1px solid var(--border);">
          <div>
            <div style="font-size:12px;color:var(--text-muted);" data-i18n="outboundProvider">Outbound provider</div>
            <div style="font-size:12.5px;margin-top:2px;">mail.${domain}</div>
          </div>
          <span id="outbound-provider-label" class="provider-pill">-</span>
        </div>
      </div>
      <div class="modal-footer">
        <span></span>
        <div style="display:flex;gap:8px;">
          <button type="button" class="btn-secondary" data-close="settings-modal" data-i18n="close">Close</button>
          <button id="save-settings-btn" type="button" class="btn-primary" data-i18n="save">Save</button>
        </div>
      </div>
    </div>
  </div>

  <!-- Shortcuts Modal -->
  <div id="shortcuts-modal" class="modal-backdrop hidden">
    <div class="modal" style="max-width:440px;">
      <div class="modal-header">
        <span data-i18n="shortcutsTitle">Keyboard shortcuts</span>
        <button class="icon-btn" data-close="shortcuts-modal">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </div>
      <div class="modal-body">
        <div class="shortcut-grid">
          <div class="shortcut-row"><span data-i18n="scCompose">Compose email</span><span class="kbd">C</span></div>
          <div class="shortcut-row"><span data-i18n="scReply">Reply</span><span class="kbd">R</span></div>
          <div class="shortcut-row"><span data-i18n="scNext">Next message</span><span class="kbd">J</span></div>
          <div class="shortcut-row"><span data-i18n="scPrev">Previous message</span><span class="kbd">K</span></div>
          <div class="shortcut-row"><span data-i18n="scStar">Star / Unstar</span><span class="kbd">S</span></div>
          <div class="shortcut-row"><span data-i18n="scDelete">Delete</span><span class="kbd">E</span></div>
          <div class="shortcut-row"><span data-i18n="scSearch">Search</span><span class="kbd">/</span></div>
          <div class="shortcut-row"><span data-i18n="scClose">Close dialog</span><span class="kbd">Esc</span></div>
        </div>
      </div>
    </div>
  </div>

  <div id="toast" class="toast hidden"></div>

  <script>
    const DOMAIN = ${JSON.stringify(domain)};
    const INITIAL_AUTH = ${authenticated ? "true" : "false"};
    const AVATAR_COLORS = ["#6366f1","#8b5cf6","#ec4899","#f43f5e","#f59e0b","#10b981","#06b6d4","#3b82f6"];

    const I18N = {
      en: {
        locale: "en-US",
        loginTitle: "Sign in to Y Mail",
        loginSubtitle: "Manage your @{domain} addresses, read incoming mail, and send messages from one place.",
        adminPassword: "Admin password",
        passwordPlaceholder: "Enter your password",
        signIn: "Sign in",
        signOut: "Sign out",
        compose: "Compose",
        inbox: "Inbox",
        starred: "Starred",
        sent: "Sent",
        allMail: "All Mail",
        trash: "Trash",
        mailboxes: "Mailboxes",
        newMailboxTitle: "Create new mailbox",
        connected: "Connected",
        toggleTheme: "Switch theme (Dark/Light)",
        settings: "Settings",
        settingsTitle: "Settings",
        shortcutsTitle: "Keyboard shortcuts",
        menu: "Menu",
        searchPlaceholder: "Search mail...",
        refresh: "Refresh",
        filterAll: "All",
        filterUnread: "Unread",
        selectMessage: "Select a message to read",
        selectMessageSub: "Press C to compose a new email or ? to view keyboard shortcuts.",
        back: "Back",
        reply: "Reply",
        replyShortcut: "Reply (R)",
        starShortcut: "Star (S)",
        markUnread: "Mark as unread",
        togglePaper: "Toggle email background (dark/light)",
        toggleFormat: "Toggle HTML / Plain text",
        deleteShortcut: "Delete (E)",
        delete: "Delete",
        deleteForever: "Delete forever",
        toPrefix: "To:",
        fromPrefix: "From:",
        openFullEditor: "Full editor",
        quickReplyPlaceholder: "Write a quick reply...",
        sendReply: "Send reply",
        sending: "Sending...",
        replyTo: "Reply to {target}",
        newMessage: "New message",
        replyMessage: "Reply",
        from: "From",
        to: "To",
        subject: "Subject",
        subjectPlaceholder: "Email subject",
        message: "Message",
        messagePlaceholder: "Write your message...",
        ctrlEnterHint: "Ctrl + Enter to send",
        cancel: "Cancel",
        close: "Close",
        save: "Save",
        sendEmail: "Send email",
        emailAddress: "Email address",
        displayName: "Display name",
        createMailbox: "Create mailbox",
        language: "Language",
        density: "Display density",
        densityComfortable: "Comfortable",
        densityCompact: "Compact",
        catchAllLabel: "Catch-all mode (*@{domain})",
        catchAllAccept: "Accept all mail to *@{domain} (recommended)",
        catchAllReject: "Only accept registered mailboxes",
        outboundProvider: "Outbound provider",
        providerResend: "Resend API (Active)",
        providerCloudflare: "Cloudflare Native",
        discordTitle: "Discord webhook notifications",
        discordConfiguredDb: "Configured",
        discordConfiguredEnv: "Configured (Secret)",
        discordNotSet: "Not set",
        discordHintEmpty: "Paste a Discord webhook URL to receive alerts for incoming emails.",
        discordHintSaved: "Webhook is saved. Leave blank to keep current URL, or paste a new one to replace it.",
        test: "Test",
        testing: "Testing...",
        discordTestOk: "Test notification sent to Discord",
        telegramTitle: "Telegram bot notifications",
        telegramTokenPlaceholder: "Bot token (123456:ABC-DEF...)",
        telegramChatPlaceholder: "Chat ID (e.g. 123456789 or @channel)",
        telegramHintEmpty: "Create a bot with @BotFather and enter your bot token & chat ID.",
        telegramHintSaved: "Telegram bot is saved. Leave token blank to keep current credentials.",
        telegramTestOk: "Test notification sent to Telegram",
        scCompose: "Compose email",
        scReply: "Reply",
        scNext: "Next message",
        scPrev: "Previous message",
        scStar: "Star / Unstar",
        scDelete: "Delete",
        scSearch: "Search",
        scClose: "Close dialog",
        today: "Today",
        yesterday: "Yesterday",
        thisWeek: "This week",
        earlier: "Earlier",
        msgCount: "{n} messages",
        msgCountOne: "1 message",
        emptyTitle: "No messages here",
        emptySub: "Incoming mail to {addr} will appear here automatically.",
        copyAddress: "Copy {addr}",
        copied: "Copied: {addr}",
        copyTooltip: "Copy address",
        deleteMailboxTooltip: "Delete mailbox",
        confirmDeleteMailbox: "Delete mailbox {addr}?",
        mailboxDeleted: "Mailbox deleted",
        mailboxCreated: "Mailbox {addr} created",
        noBody: "(No content)",
        noPlainText: "(No plain text content)",
        attachment: "Attachment",
        attachmentTooLarge: "Files over 512 KB are not stored inline",
        inboxRefreshed: "Inbox refreshed",
        replySent: "Reply sent",
        emailSent: "Email sent",
        markedUnread: "Marked as unread",
        movedToTrash: "Moved to Trash",
        deletedForever: "Deleted permanently",
        settingsSaved: "Settings saved",
      },
      id: {
        locale: "id-ID",
        loginTitle: "Masuk ke Y Mail",
        loginSubtitle: "Kelola alamat @{domain}, baca email masuk, dan kirim pesan dari satu tempat.",
        adminPassword: "Password admin",
        passwordPlaceholder: "Masukkan password",
        signIn: "Masuk",
        signOut: "Keluar",
        compose: "Tulis",
        inbox: "Kotak Masuk",
        starred: "Berbintang",
        sent: "Terkirim",
        allMail: "Semua Email",
        trash: "Sampah",
        mailboxes: "Alamat Email",
        newMailboxTitle: "Buat alamat email baru",
        connected: "Terhubung",
        toggleTheme: "Ganti tema (Gelap/Terang)",
        settings: "Pengaturan",
        settingsTitle: "Pengaturan",
        shortcutsTitle: "Pintasan keyboard",
        menu: "Menu",
        searchPlaceholder: "Cari email...",
        refresh: "Muat ulang",
        filterAll: "Semua",
        filterUnread: "Belum dibaca",
        selectMessage: "Pilih pesan untuk dibaca",
        selectMessageSub: "Tekan C untuk menulis email baru atau ? untuk melihat pintasan keyboard.",
        back: "Kembali",
        reply: "Balas",
        replyShortcut: "Balas (R)",
        starShortcut: "Bintang (S)",
        markUnread: "Tandai belum dibaca",
        togglePaper: "Ganti latar email (gelap/terang)",
        toggleFormat: "Ganti HTML / Teks biasa",
        deleteShortcut: "Hapus (E)",
        delete: "Hapus",
        deleteForever: "Hapus permanen",
        toPrefix: "Kepada:",
        fromPrefix: "Dari:",
        openFullEditor: "Editor penuh",
        quickReplyPlaceholder: "Tulis balasan cepat...",
        sendReply: "Kirim balasan",
        sending: "Mengirim...",
        replyTo: "Balas ke {target}",
        newMessage: "Pesan baru",
        replyMessage: "Balas pesan",
        from: "Dari",
        to: "Kepada",
        subject: "Subjek",
        subjectPlaceholder: "Subjek email",
        message: "Pesan",
        messagePlaceholder: "Tulis pesan di sini...",
        ctrlEnterHint: "Ctrl + Enter untuk kirim",
        cancel: "Batal",
        close: "Tutup",
        save: "Simpan",
        sendEmail: "Kirim email",
        emailAddress: "Alamat email",
        displayName: "Nama pengirim",
        createMailbox: "Buat alamat",
        language: "Bahasa",
        density: "Kepadatan tampilan",
        densityComfortable: "Nyaman",
        densityCompact: "Ringkas",
        catchAllLabel: "Mode Catch-All (*@{domain})",
        catchAllAccept: "Terima semua email ke *@{domain} (disarankan)",
        catchAllReject: "Hanya terima alamat yang terdaftar",
        outboundProvider: "Layanan kirim keluar",
        providerResend: "Resend API (Aktif)",
        providerCloudflare: "Cloudflare Native",
        discordTitle: "Notifikasi webhook Discord",
        discordConfiguredDb: "Terpasang",
        discordConfiguredEnv: "Terpasang (Secret)",
        discordNotSet: "Belum diatur",
        discordHintEmpty: "Tempel URL webhook Discord untuk menerima notifikasi setiap ada email masuk.",
        discordHintSaved: "Webhook sudah tersimpan. Kosongkan jika tidak ingin mengubah, atau tempel URL baru.",
        test: "Tes",
        testing: "Mengirim...",
        discordTestOk: "Notifikasi tes terkirim ke Discord",
        telegramTitle: "Notifikasi bot Telegram",
        telegramTokenPlaceholder: "Token bot (123456:ABC-DEF...)",
        telegramChatPlaceholder: "Chat ID (mis. 123456789 atau @channel)",
        telegramHintEmpty: "Buat bot lewat @BotFather lalu masukkan token bot & chat ID.",
        telegramHintSaved: "Bot Telegram sudah tersimpan. Kosongkan token jika tidak ingin mengubah.",
        telegramTestOk: "Notifikasi tes terkirim ke Telegram",
        scCompose: "Tulis email",
        scReply: "Balas",
        scNext: "Pesan berikutnya",
        scPrev: "Pesan sebelumnya",
        scStar: "Bintang / Hapus bintang",
        scDelete: "Hapus",
        scSearch: "Cari",
        scClose: "Tutup dialog",
        today: "Hari Ini",
        yesterday: "Kemarin",
        thisWeek: "Minggu Ini",
        earlier: "Sebelumnya",
        msgCount: "{n} pesan",
        msgCountOne: "1 pesan",
        emptyTitle: "Belum ada pesan",
        emptySub: "Email yang masuk ke {addr} akan muncul di sini secara otomatis.",
        copyAddress: "Salin {addr}",
        copied: "Disalin: {addr}",
        copyTooltip: "Salin alamat",
        deleteMailboxTooltip: "Hapus alamat",
        confirmDeleteMailbox: "Hapus alamat {addr}?",
        mailboxDeleted: "Alamat dihapus",
        mailboxCreated: "Alamat {addr} berhasil dibuat",
        noBody: "(Tanpa isi)",
        noPlainText: "(Tidak ada teks biasa)",
        attachment: "Lampiran",
        attachmentTooLarge: "Lampiran di atas 512 KB tidak disimpan inline",
        inboxRefreshed: "Kotak masuk diperbarui",
        replySent: "Balasan terkirim",
        emailSent: "Email berhasil dikirim",
        markedUnread: "Ditandai belum dibaca",
        movedToTrash: "Dipindahkan ke Sampah",
        deletedForever: "Dihapus permanen",
        settingsSaved: "Pengaturan disimpan",
      },
    };

    const state = {
      lang: localStorage.getItem("ymail_lang") === "id" ? "id" : "en",
      folder: "inbox",
      mailbox: "",
      query: "",
      unreadOnly: false,
      mailboxes: [],
      messages: [],
      selectedMessage: null,
      viewMode: "html",
      paperLight: false,
      inReplyTo: "",
    };

    const $ = (id) => document.getElementById(id);

    function t(key, vars = {}) {
      const dict = I18N[state.lang] || I18N.en;
      let str = dict[key] ?? I18N.en[key] ?? key;
      for (const [k, v] of Object.entries(vars)) {
        str = str.replace(new RegExp("\\\\{" + k + "\\\\}", "g"), String(v));
      }
      return str;
    }

    function applyLocale() {
      document.documentElement.lang = state.lang;
      $("login-lang-btn").textContent = state.lang.toUpperCase();
      document.querySelectorAll("[data-i18n]").forEach((el) => {
        el.textContent = t(el.dataset.i18n);
      });
      document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
        el.placeholder = t(el.dataset.i18nPlaceholder);
      });
      document.querySelectorAll("[data-i18n-title]").forEach((el) => {
        el.title = t(el.dataset.i18nTitle);
      });
      $("login-subtitle").innerHTML = escapeHtml(t("loginSubtitle", { domain: DOMAIN }))
        .replace("@" + DOMAIN, "<strong>@" + escapeHtml(DOMAIN) + "</strong>");
      $("reader-empty-sub").innerHTML = escapeHtml(t("selectMessageSub"))
        .replace(" C ", ' <span class="kbd">C</span> ')
        .replace(" ? ", ' <span class="kbd">?</span> ');
      $("catch-all-label").textContent = t("catchAllLabel", { domain: DOMAIN });
      $("catch-all-opt-accept").textContent = t("catchAllAccept", { domain: DOMAIN });
      $("catch-all-opt-reject").textContent = t("catchAllReject", { domain: DOMAIN });
      updateNavActive();
      if (state.selectedMessage) renderReader();
    }

    const savedTheme = localStorage.getItem("ymail_theme") || "dark";
    const savedDensity = localStorage.getItem("ymail_density") || "comfortable";
    document.documentElement.setAttribute("data-theme", savedTheme);
    document.documentElement.setAttribute("data-density", savedDensity);

    function openDrawer() {
      $("sidebar").classList.add("open");
      $("drawer-backdrop").classList.add("open");
    }
    function closeDrawer() {
      $("sidebar").classList.remove("open");
      $("drawer-backdrop").classList.remove("open");
    }

    function showToast(msg, type = "success") {
      const el = $("toast");
      el.textContent = msg;
      el.className = "toast " + type;
      clearTimeout(el._t);
      el._t = setTimeout(() => el.classList.add("hidden"), 3200);
    }

    async function api(path, opts = {}) {
      const res = await fetch(path, {
        headers: { "Content-Type": "application/json", ...(opts.headers || {}) },
        ...opts,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Request failed (" + res.status + ")");
      return data;
    }

    function buildEmailIframeDoc(rawHtml) {
      const appTheme = document.documentElement.getAttribute("data-theme") || "dark";
      const useDark = appTheme === "dark" && !state.paperLight;
      const baseCss = useDark
        ? "html,body{margin:0;padding:18px 20px;background:#161b27 !important;color:#e2e8f0 !important;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:14px;line-height:1.6;word-break:break-word;} " +
          "body,div,p,span,li,td,th,h1,h2,h3,h4,h5,h6{color:#e2e8f0 !important;background-color:transparent !important;} " +
          "a{color:#93c5fd !important;} img{max-width:100%;height:auto;border-radius:6px;} pre,code{background:#0d1017 !important;color:#cbd5e1 !important;padding:2px 5px;border-radius:4px;}"
        : "html,body{margin:0;padding:18px 20px;background:#ffffff;color:#111827;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:14px;line-height:1.6;word-break:break-word;} img{max-width:100%;height:auto;}";
      return "<!DOCTYPE html><html><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'><style>" + baseCss + "</style></head><body>" + rawHtml + "</body></html>";
    }

    function getReplyTarget(m) {
      if (!m) return "";
      return m.folder === "sent" ? m.to_address : (m.reply_to || m.from_address);
    }

    function escapeHtml(s) {
      return String(s || "").replace(/[&<>"']/g, (c) => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
    }

    function avatarStyle(seed) {
      let hash = 0;
      const str = String(seed || "?");
      for (let i = 0; i < str.length; i++) hash = (hash * 31 + str.charCodeAt(i)) | 0;
      const color = AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
      const clean = str.replace(/[^a-zA-Z0-9 ]/g, " ").trim();
      const parts = clean.split(/\\s+/).filter(Boolean);
      const initials = parts.length >= 2
        ? (parts[0][0] + parts[1][0]).toUpperCase()
        : (clean.slice(0, 2) || "@").toUpperCase();
      return { color, initials };
    }

    function fmtTime(ts) {
      const d = new Date(ts);
      const now = new Date();
      const loc = t("locale");
      if (d.toDateString() === now.toDateString()) {
        return d.toLocaleTimeString(loc, { hour: "2-digit", minute: "2-digit" });
      }
      return d.toLocaleDateString(loc, { day: "2-digit", month: "short" });
    }

    function dateGroupLabel(ts) {
      const d = new Date(ts);
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
      const target = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
      const diffDays = Math.round((today - target) / 86400000);
      if (diffDays === 0) return t("today");
      if (diffDays === 1) return t("yesterday");
      if (diffDays < 7) return t("thisWeek");
      return t("earlier");
    }

    function folderLabel(folder) {
      const map = { inbox: "inbox", starred: "starred", sent: "sent", all: "allMail", trash: "trash" };
      return t(map[folder] || "inbox");
    }

    async function checkAuth() {
      try {
        const res = await api("/api/auth/status");
        if (res.authenticated) {
          $("login-view").classList.add("hidden");
          $("app-view").classList.remove("hidden");
          await refreshAll();
        } else {
          $("login-view").classList.remove("hidden");
          $("app-view").classList.add("hidden");
        }
      } catch (e) {
        console.error(e);
      }
    }

    async function refreshAll() {
      await loadMailboxes();
      await loadMessages();
    }

    async function loadMailboxes() {
      const data = await api("/api/mailboxes");
      state.mailboxes = data.mailboxes || [];
      const c = data.counts || {};
      $("cnt-inbox").textContent = c.inbox_unread || 0;
      $("cnt-inbox").className = "badge" + ((c.inbox_unread || 0) > 0 ? " unread" : "");
      $("cnt-starred").textContent = c.starred_total || 0;
      $("cnt-sent").textContent = c.sent_total || 0;
      $("cnt-all").textContent = c.all_total || 0;
      $("cnt-trash").textContent = c.trash_total || 0;

      const listEl = $("mailbox-list");
      listEl.innerHTML = "";
      for (const mb of state.mailboxes) {
        const row = document.createElement("div");
        row.className = "mb-row";

        const btn = document.createElement("button");
        btn.className = "nav-item" + (state.mailbox === mb.address ? " active" : "");
        btn.innerHTML =
          '<span class="nav-left">' +
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8"/></svg>' +
            '<span class="nav-label">' + escapeHtml(mb.address) + '</span>' +
          '</span>' +
          (mb.unread_count > 0 ? '<span class="badge unread">' + mb.unread_count + '</span>' : '');
        btn.onclick = () => {
          state.mailbox = state.mailbox === mb.address ? "" : mb.address;
          state.folder = "all";
          updateNavActive();
          loadMessages();
          closeDrawer();
        };

        const actions = document.createElement("div");
        actions.className = "mb-actions";

        const copyBtn = document.createElement("button");
        copyBtn.className = "mb-mini";
        copyBtn.title = t("copyTooltip");
        copyBtn.innerHTML = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>';
        copyBtn.onclick = async (e) => {
          e.stopPropagation();
          await navigator.clipboard?.writeText(mb.address).catch(() => {});
          showToast(t("copied", { addr: mb.address }));
        };

        const delBtn = document.createElement("button");
        delBtn.className = "mb-mini del";
        delBtn.title = t("deleteMailboxTooltip");
        delBtn.innerHTML = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';
        delBtn.onclick = async (e) => {
          e.stopPropagation();
          if (!confirm(t("confirmDeleteMailbox", { addr: mb.address }))) return;
          await api("/api/mailboxes/" + encodeURIComponent(mb.id), { method: "DELETE" });
          if (state.mailbox === mb.address) state.mailbox = "";
          showToast(t("mailboxDeleted"));
          await refreshAll();
        };

        actions.appendChild(copyBtn);
        actions.appendChild(delBtn);
        row.appendChild(btn);
        row.appendChild(actions);
        listEl.appendChild(row);
      }

      const select = $("compose-from");
      const prev = select.value;
      select.innerHTML = "";
      for (const mb of state.mailboxes) {
        if (!mb.is_active) continue;
        const opt = document.createElement("option");
        opt.value = mb.address;
        opt.textContent = mb.display_name ? mb.display_name + " <" + mb.address + ">" : mb.address;
        select.appendChild(opt);
      }
      if (prev && [...select.options].some((o) => o.value === prev)) select.value = prev;
    }

    function updateNavActive() {
      document.querySelectorAll("#folder-nav .nav-item").forEach((el) => {
        el.classList.toggle("active", !state.mailbox && el.dataset.folder === state.folder);
      });
      document.querySelectorAll("#bottom-nav [data-bfolder]").forEach((el) => {
        el.classList.toggle("active", !state.mailbox && el.dataset.bfolder === state.folder);
      });
      document.querySelectorAll("#mailbox-list .nav-item").forEach((el) => {
        const label = el.querySelector(".nav-label")?.textContent;
        el.classList.toggle("active", state.mailbox === label);
      });
      $("active-filter-label").textContent = state.mailbox ? state.mailbox : folderLabel(state.folder);
    }

    async function loadMessages() {
      const qs = new URLSearchParams({ folder: state.folder });
      if (state.mailbox) qs.set("mailbox", state.mailbox);
      if (state.query) qs.set("q", state.query);
      const data = await api("/api/messages?" + qs.toString());
      let list = data.messages || [];
      if (state.unreadOnly) list = list.filter((m) => !m.is_read);
      state.messages = list;
      $("list-count").textContent = list.length === 1 ? t("msgCountOne") : t("msgCount", { n: list.length });

      const el = $("msg-list");
      if (list.length === 0) {
        const primaryAddr = state.mailbox || state.mailboxes[0]?.address || ("hi@" + DOMAIN);
        el.innerHTML =
          '<div class="empty-state">' +
            '<div class="empty-icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/></svg></div>' +
            '<div class="empty-title">' + escapeHtml(t("emptyTitle")) + '</div>' +
            '<div class="empty-sub">' + escapeHtml(t("emptySub", { addr: primaryAddr })).replace(escapeHtml(primaryAddr), "<strong>" + escapeHtml(primaryAddr) + "</strong>") + '</div>' +
            '<div class="empty-actions">' +
              '<button class="btn-primary" id="empty-compose-btn" style="padding:8px 14px;font-size:13px;">' + escapeHtml(t("compose")) + '</button>' +
              '<button class="btn-secondary" id="empty-copy-btn">' + escapeHtml(t("copyAddress", { addr: primaryAddr })) + '</button>' +
            '</div>' +
          '</div>';
        $("empty-compose-btn").onclick = () => openCompose();
        $("empty-copy-btn").onclick = async () => {
          await navigator.clipboard?.writeText(primaryAddr).catch(() => {});
          showToast(t("copied", { addr: primaryAddr }));
        };
        return;
      }

      el.innerHTML = "";
      let lastGroup = "";
      for (const m of list) {
        const grp = dateGroupLabel(m.created_at);
        if (grp !== lastGroup) {
          const div = document.createElement("div");
          div.className = "date-divider";
          div.textContent = grp;
          el.appendChild(div);
          lastGroup = grp;
        }

        const primary = m.folder === "sent" ? m.to_address : (m.from_name || m.from_address);
        const av = avatarStyle(primary);
        const item = document.createElement("div");
        item.className = "msg-item" + (m.is_read ? "" : " unread") + (state.selectedMessage?.id === m.id ? " active" : "");
        item.innerHTML =
          '<div class="avatar" style="background:' + av.color + ';">' +
            escapeHtml(av.initials) +
            (m.is_read ? '' : '<span class="unread-dot"></span>') +
          '</div>' +
          '<div class="msg-main">' +
            '<div class="msg-top">' +
              '<span class="msg-sender">' + (m.folder === "sent" ? escapeHtml(t("toPrefix")) + " " : "") + escapeHtml(primary) + '</span>' +
              '<span class="msg-time">' + fmtTime(m.created_at) + '</span>' +
            '</div>' +
            '<div class="msg-subject">' + escapeHtml(m.subject) + '</div>' +
            '<div class="msg-snippet">' + escapeHtml(m.snippet || t("noBody")) + '</div>' +
            '<div class="msg-footer-row">' +
              '<div class="msg-tags">' +
                '<span class="pill">' + escapeHtml(m.mailbox_address) + '</span>' +
                (m.has_attachments ? '<span class="pill">📎 ' + escapeHtml(t("attachment")) + '</span>' : '') +
              '</div>' +
              '<div class="row-hover-actions">' +
                '<button class="row-act ' + (m.is_starred ? 'starred' : '') + '" data-act="star" title="' + escapeHtml(t("starShortcut")) + '">' +
                  '<svg width="14" height="14" viewBox="0 0 24 24" fill="' + (m.is_starred ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>' +
                '</button>' +
                '<button class="row-act" data-act="trash" title="' + escapeHtml(t("delete")) + '">' +
                  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/></svg>' +
                '</button>' +
              '</div>' +
            '</div>' +
          '</div>';

        item.querySelector('[data-act="star"]').onclick = async (e) => {
          e.stopPropagation();
          const next = m.is_starred ? 0 : 1;
          m.is_starred = next;
          await api("/api/messages/" + encodeURIComponent(m.id), {
            method: "PATCH",
            body: JSON.stringify({ is_starred: next }),
          });
          await refreshAll();
        };

        item.querySelector('[data-act="trash"]').onclick = async (e) => {
          e.stopPropagation();
          if (m.folder === "trash") {
            await api("/api/messages/" + encodeURIComponent(m.id), { method: "DELETE" });
            showToast(t("deletedForever"));
          } else {
            await api("/api/messages/" + encodeURIComponent(m.id), {
              method: "PATCH",
              body: JSON.stringify({ folder: "trash" }),
            });
            showToast(t("movedToTrash"));
          }
          if (state.selectedMessage?.id === m.id) {
            state.selectedMessage = null;
            renderReader();
          }
          await refreshAll();
        };

        item.onclick = () => openMessage(m.id);
        el.appendChild(item);
      }
    }

    async function openMessage(id) {
      const data = await api("/api/messages/" + encodeURIComponent(id));
      const m = data.message;
      state.selectedMessage = m;
      state.viewMode = m.html_body ? "html" : "text";
      renderReader();
      $("reader-pane").classList.remove("mobile-hidden");
      await loadMailboxes();
      await loadMessages();
    }

    function renderReader() {
      const m = state.selectedMessage;
      if (!m) {
        $("reader-empty").classList.remove("hidden");
        $("reader-content").classList.add("hidden");
        return;
      }
      $("reader-empty").classList.add("hidden");
      $("reader-content").classList.remove("hidden");

      const displaySender = m.from_name || m.from_address;
      const av = avatarStyle(displaySender);
      $("reader-avatar").textContent = av.initials;
      $("reader-avatar").style.background = av.color;
      $("reader-subject").textContent = m.subject || "(No Subject)";
      $("reader-from-name").textContent = m.from_name || m.from_address;
      $("reader-from-email").textContent = m.from_name ? " <" + m.from_address + ">" : "";
      $("reader-to").textContent = m.to_address;
      $("reader-date").textContent = new Date(m.created_at).toLocaleString(t("locale"), {
        day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit"
      });

      const starSvg = $("star-btn").querySelector("svg");
      starSvg.setAttribute("fill", m.is_starred ? "currentColor" : "none");
      $("star-btn").style.color = m.is_starred ? "var(--star)" : "";
      $("trash-label").textContent = m.folder === "trash" ? t("deleteForever") : t("delete");

      const replyTarget = getReplyTarget(m);
      $("quick-reply-label").textContent = t("replyTo", { target: replyTarget });
      $("quick-reply-from").textContent = t("fromPrefix") + " " + m.mailbox_address;
      $("quick-reply-input").value = "";

      const attBar = $("reader-attachments");
      if (m.attachments && m.attachments.length > 0) {
        attBar.classList.remove("hidden");
        attBar.innerHTML = "";
        for (const a of m.attachments) {
          const chip = document.createElement("a");
          chip.className = "att-chip";
          chip.textContent = "📎 " + a.filename + " (" + Math.max(1, Math.round(a.size / 1024)) + " KB)";
          if (a.downloadable) {
            chip.href = "/api/messages/" + encodeURIComponent(m.id) + "/attachments/" + a.index;
          } else {
            chip.title = t("attachmentTooLarge");
            chip.style.opacity = "0.55";
          }
          attBar.appendChild(chip);
        }
      } else {
        attBar.classList.add("hidden");
      }

      const paper = $("reader-paper");
      const iframe = $("reader-iframe");
      const pre = $("reader-text");
      const appTheme = document.documentElement.getAttribute("data-theme") || "dark";
      paper.classList.toggle("light-paper", appTheme === "light" || state.paperLight);
      $("paper-toggle-btn").classList.toggle("active", state.paperLight);
      $("toggle-mode-btn").classList.toggle("active", state.viewMode === "text");

      if (state.viewMode === "html" && m.html_body) {
        paper.classList.remove("hidden");
        pre.classList.add("hidden");
        iframe.srcdoc = buildEmailIframeDoc(m.html_body);
      } else {
        paper.classList.add("hidden");
        pre.classList.remove("hidden");
        pre.textContent = m.text_body || t("noPlainText");
      }
    }

    function openCompose(prefill = {}) {
      $("compose-error").textContent = "";
      $("compose-title").textContent = prefill.title || t("newMessage");
      if (prefill.from) $("compose-from").value = prefill.from;
      $("compose-to").value = prefill.to || "";
      $("compose-subject").value = prefill.subject || "";
      $("compose-body").value = prefill.body || "";
      state.inReplyTo = prefill.inReplyTo || "";
      $("compose-modal").classList.remove("hidden");
      (prefill.to ? $("compose-body") : $("compose-to")).focus();
    }

    // Events
    $("login-lang-btn").onclick = () => {
      state.lang = state.lang === "en" ? "id" : "en";
      localStorage.setItem("ymail_lang", state.lang);
      applyLocale();
    };

    $("login-form").onsubmit = async (e) => {
      e.preventDefault();
      $("login-error").textContent = "";
      $("login-btn").disabled = true;
      try {
        await api("/api/auth/login", {
          method: "POST",
          body: JSON.stringify({ password: $("login-password").value }),
        });
        $("login-password").value = "";
        await checkAuth();
      } catch (err) {
        $("login-error").textContent = err.message;
      } finally {
        $("login-btn").disabled = false;
      }
    };

    $("logout-btn").onclick = async () => {
      await api("/api/auth/logout", { method: "POST" });
      state.selectedMessage = null;
      await checkAuth();
    };

    document.querySelectorAll("#folder-nav .nav-item").forEach((el) => {
      el.onclick = () => {
        state.folder = el.dataset.folder;
        state.mailbox = "";
        updateNavActive();
        loadMessages();
        closeDrawer();
      };
    });

    document.querySelectorAll("#bottom-nav [data-bfolder]").forEach((el) => {
      el.onclick = () => {
        state.folder = el.dataset.bfolder;
        state.mailbox = "";
        updateNavActive();
        loadMessages();
      };
    });
    $("bnav-mailboxes").onclick = () => openDrawer();
    $("bnav-compose").onclick = () => openCompose();
    $("menu-btn").onclick = () => openDrawer();
    $("drawer-backdrop").onclick = () => closeDrawer();

    $("filter-all-btn").onclick = () => {
      state.unreadOnly = false;
      $("filter-all-btn").classList.add("active");
      $("filter-unread-btn").classList.remove("active");
      loadMessages();
    };
    $("filter-unread-btn").onclick = () => {
      state.unreadOnly = true;
      $("filter-unread-btn").classList.add("active");
      $("filter-all-btn").classList.remove("active");
      loadMessages();
    };

    $("search-input").oninput = (e) => {
      state.query = e.target.value.trim();
      clearTimeout(window._st);
      window._st = setTimeout(loadMessages, 220);
    };

    $("refresh-btn").onclick = async () => {
      await refreshAll();
      showToast(t("inboxRefreshed"));
    };

    $("theme-btn").onclick = () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("ymail_theme", next);
      if (state.selectedMessage) renderReader();
    };

    $("paper-toggle-btn").onclick = () => {
      state.paperLight = !state.paperLight;
      renderReader();
    };

    document.querySelectorAll("[data-close]").forEach((btn) => {
      btn.onclick = () => $(btn.dataset.close).classList.add("hidden");
    });

    $("compose-btn").onclick = () => { closeDrawer(); openCompose(); };

    function triggerReply(prefillBody = "") {
      const m = state.selectedMessage;
      if (!m) return;
      const to = getReplyTarget(m);
      const subj = m.subject?.toLowerCase().startsWith("re:") ? m.subject : "Re: " + (m.subject || "");
      openCompose({
        title: t("replyMessage"),
        from: m.mailbox_address,
        to,
        subject: subj,
        body: prefillBody,
        inReplyTo: m.message_id || "",
      });
    }

    $("reply-btn").onclick = () => triggerReply();
    $("expand-reply-btn").onclick = () => triggerReply($("quick-reply-input").value);

    $("quick-reply-send").onclick = async () => {
      const m = state.selectedMessage;
      const text = $("quick-reply-input").value.trim();
      if (!m || !text) return;
      const btn = $("quick-reply-send");
      btn.disabled = true;
      btn.textContent = t("sending");
      try {
        const to = getReplyTarget(m);
        const subject = m.subject?.toLowerCase().startsWith("re:") ? m.subject : "Re: " + (m.subject || "");
        await api("/api/send", {
          method: "POST",
          body: JSON.stringify({
            from: m.mailbox_address,
            to,
            subject,
            text,
            inReplyTo: m.message_id || "",
          }),
        });
        $("quick-reply-input").value = "";
        showToast(t("replySent"));
        await refreshAll();
      } catch (err) {
        showToast(err.message, "error");
      } finally {
        btn.disabled = false;
        btn.textContent = t("sendReply");
      }
    };

    $("compose-form").onsubmit = async (e) => {
      e.preventDefault();
      $("compose-error").textContent = "";
      const btn = $("send-submit-btn");
      btn.disabled = true;
      btn.textContent = t("sending");
      try {
        await api("/api/send", {
          method: "POST",
          body: JSON.stringify({
            from: $("compose-from").value,
            to: $("compose-to").value,
            subject: $("compose-subject").value,
            text: $("compose-body").value,
            inReplyTo: state.inReplyTo,
          }),
        });
        $("compose-modal").classList.add("hidden");
        showToast(t("emailSent"));
        await refreshAll();
      } catch (err) {
        $("compose-error").textContent = err.message;
      } finally {
        btn.disabled = false;
        btn.textContent = t("sendEmail");
      }
    };

    $("new-mailbox-btn").onclick = () => {
      closeDrawer();
      $("mb-error").textContent = "";
      $("mb-local").value = "";
      $("mb-name").value = "";
      $("mailbox-modal").classList.remove("hidden");
      $("mb-local").focus();
    };

    $("mailbox-form").onsubmit = async (e) => {
      e.preventDefault();
      $("mb-error").textContent = "";
      try {
        const res = await api("/api/mailboxes", {
          method: "POST",
          body: JSON.stringify({
            localPart: $("mb-local").value,
            displayName: $("mb-name").value,
          }),
        });
        $("mailbox-modal").classList.add("hidden");
        showToast(t("mailboxCreated", { addr: res.mailbox.address }));
        await loadMailboxes();
      } catch (err) {
        $("mb-error").textContent = err.message;
      }
    };

    $("star-btn").onclick = async () => {
      const m = state.selectedMessage;
      if (!m) return;
      const next = m.is_starred ? 0 : 1;
      m.is_starred = next;
      renderReader();
      await api("/api/messages/" + encodeURIComponent(m.id), {
        method: "PATCH",
        body: JSON.stringify({ is_starred: next }),
      });
      await refreshAll();
    };

    $("unread-btn").onclick = async () => {
      const m = state.selectedMessage;
      if (!m) return;
      await api("/api/messages/" + encodeURIComponent(m.id), {
        method: "PATCH",
        body: JSON.stringify({ is_read: 0 }),
      });
      m.is_read = 0;
      showToast(t("markedUnread"));
      await refreshAll();
    };

    $("toggle-mode-btn").onclick = () => {
      state.viewMode = state.viewMode === "html" ? "text" : "html";
      renderReader();
    };

    $("trash-btn").onclick = async () => {
      const m = state.selectedMessage;
      if (!m) return;
      if (m.folder === "trash") {
        await api("/api/messages/" + encodeURIComponent(m.id), { method: "DELETE" });
        showToast(t("deletedForever"));
      } else {
        await api("/api/messages/" + encodeURIComponent(m.id), {
          method: "PATCH",
          body: JSON.stringify({ folder: "trash" }),
        });
        showToast(t("movedToTrash"));
      }
      state.selectedMessage = null;
      renderReader();
      $("reader-pane").classList.add("mobile-hidden");
      await refreshAll();
    };

    $("back-mobile-btn").onclick = () => $("reader-pane").classList.add("mobile-hidden");

    $("settings-btn").onclick = async () => {
      closeDrawer();
      const data = await api("/api/settings");
      $("language-select").value = state.lang;
      $("catch-all-select").value = data.catch_all_mode || "accept";
      $("density-select").value = localStorage.getItem("ymail_density") || "comfortable";
      $("discord-enabled").checked = data.discord_webhook_enabled !== false;
      $("discord-url-input").value = "";
      if (data.discord_webhook_configured) {
        $("discord-status-badge").textContent =
          data.discord_webhook_source === "env" ? t("discordConfiguredEnv") : t("discordConfiguredDb");
        $("discord-hint").textContent = t("discordHintSaved");
      } else {
        $("discord-status-badge").textContent = t("discordNotSet");
        $("discord-hint").textContent = t("discordHintEmpty");
      }
      $("telegram-enabled").checked = data.telegram_enabled !== false;
      $("telegram-token-input").value = "";
      $("telegram-chat-input").value = data.telegram_chat_id || "";
      if (data.telegram_configured) {
        $("telegram-status-badge").textContent =
          data.telegram_source === "env" ? t("discordConfiguredEnv") : t("discordConfiguredDb");
        $("telegram-hint").textContent = t("telegramHintSaved");
      } else {
        $("telegram-status-badge").textContent = t("discordNotSet");
        $("telegram-hint").textContent = t("telegramHintEmpty");
      }
      const pill = $("outbound-provider-label");
      if (data.outbound_provider === "resend") {
        pill.textContent = t("providerResend");
        pill.className = "provider-pill";
      } else {
        pill.textContent = t("providerCloudflare");
        pill.className = "provider-pill fallback";
      }
      $("settings-modal").classList.remove("hidden");
    };

    $("discord-test-btn").onclick = async () => {
      const btn = $("discord-test-btn");
      btn.disabled = true;
      btn.textContent = t("testing");
      try {
        await api("/api/settings/discord/test", {
          method: "POST",
          body: JSON.stringify({ webhook_url: $("discord-url-input").value.trim() }),
        });
        showToast(t("discordTestOk"));
      } catch (err) {
        showToast(err.message, "error");
      } finally {
        btn.disabled = false;
        btn.textContent = t("test");
      }
    };

    $("telegram-test-btn").onclick = async () => {
      const btn = $("telegram-test-btn");
      btn.disabled = true;
      btn.textContent = t("testing");
      try {
        await api("/api/settings/telegram/test", {
          method: "POST",
          body: JSON.stringify({
            bot_token: $("telegram-token-input").value.trim(),
            chat_id: $("telegram-chat-input").value.trim(),
          }),
        });
        showToast(t("telegramTestOk"));
      } catch (err) {
        showToast(err.message, "error");
      } finally {
        btn.disabled = false;
        btn.textContent = t("test");
      }
    };

    $("save-settings-btn").onclick = async () => {
      const nextLang = $("language-select").value === "id" ? "id" : "en";
      state.lang = nextLang;
      localStorage.setItem("ymail_lang", nextLang);
      const density = $("density-select").value;
      document.documentElement.setAttribute("data-density", density);
      localStorage.setItem("ymail_density", density);
      const patchBody = {
        catch_all_mode: $("catch-all-select").value,
        discord_webhook_enabled: $("discord-enabled").checked,
        telegram_enabled: $("telegram-enabled").checked,
      };
      const newDiscordUrl = $("discord-url-input").value.trim();
      if (newDiscordUrl) {
        patchBody.discord_webhook_url = newDiscordUrl;
      }
      const newTgToken = $("telegram-token-input").value.trim();
      if (newTgToken) {
        patchBody.telegram_bot_token = newTgToken;
      }
      const newTgChat = $("telegram-chat-input").value.trim();
      if (newTgChat) {
        patchBody.telegram_chat_id = newTgChat;
      }
      try {
        await api("/api/settings", {
          method: "PATCH",
          body: JSON.stringify(patchBody),
        });
        applyLocale();
        await loadMailboxes();
        await loadMessages();
        $("settings-modal").classList.add("hidden");
        showToast(t("settingsSaved"));
      } catch (err) {
        showToast(err.message, "error");
      }
    };

    $("shortcuts-btn").onclick = () => {
      closeDrawer();
      $("shortcuts-modal").classList.remove("hidden");
    };

    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && !$("compose-modal").classList.contains("hidden")) {
        $("compose-form").requestSubmit();
        return;
      }
      if (e.key === "Escape") {
        ["compose-modal", "mailbox-modal", "settings-modal", "shortcuts-modal"].forEach((id) => $(id).classList.add("hidden"));
        closeDrawer();
        return;
      }
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if ($("app-view").classList.contains("hidden")) return;

      const k = e.key.toLowerCase();
      if (k === "c") { e.preventDefault(); openCompose(); }
      else if (k === "/") { e.preventDefault(); $("search-input").focus(); }
      else if (k === "r" && state.selectedMessage) { e.preventDefault(); triggerReply(); }
      else if (k === "s" && state.selectedMessage) { e.preventDefault(); $("star-btn").click(); }
      else if (k === "e" && state.selectedMessage) { e.preventDefault(); $("trash-btn").click(); }
      else if (k === "?") { e.preventDefault(); $("shortcuts-modal").classList.remove("hidden"); }
      else if (k === "j" || k === "k") {
        if (!state.messages.length) return;
        const idx = state.messages.findIndex((m) => m.id === state.selectedMessage?.id);
        const nextIdx = k === "j"
          ? Math.min(state.messages.length - 1, idx + 1)
          : Math.max(0, idx <= 0 ? 0 : idx - 1);
        openMessage(state.messages[nextIdx].id);
      }
    });

    setInterval(() => {
      if (!document.hidden && !$("app-view").classList.contains("hidden")) {
        refreshAll().catch(() => {});
      }
    }, 10000);

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && !$("app-view").classList.contains("hidden")) {
        refreshAll().catch(() => {});
      }
    });

    applyLocale();
    if (INITIAL_AUTH) {
      refreshAll();
    } else {
      checkAuth();
    }
  </script>
</body>
</html>`;
}
