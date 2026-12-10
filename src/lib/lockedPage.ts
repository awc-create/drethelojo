// src/lib/lockedPage.ts
// What a visitor without an unlock key sees: a plain "can't be reached" screen,
// styled like the browser's own error page, so the site looks offline.

const escape = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!
  );

export function lockedPageHtml(host: string): string {
  const h = escape(host || 'this site');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${h}</title>
<link rel="icon" href="data:,">
<style>
  :root { color-scheme: light dark; --bg:#fff; --fg:#202124; --muted:#5f6368; --btn:#1a73e8; --btnfg:#fff; }
  @media (prefers-color-scheme: dark) { :root { --bg:#202124; --fg:#e8eaed; --muted:#9aa0a6; --btn:#8ab4f8; --btnfg:#202124; } }
  * { box-sizing: border-box; margin: 0; }
  html, body { background: var(--bg); color: var(--fg); }
  body { font: 15px/1.55 system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
  .wrap { max-width: 600px; width: calc(100% - 64px); margin: 14vh auto 0; }
  .icon { width: 72px; height: 72px; margin-bottom: 40px; color: var(--muted); }
  h1 { font-size: 1.6em; font-weight: 500; line-height: 1.25; margin-bottom: 16px; }
  p { color: var(--muted); }
  .code { margin-top: 16px; font-size: .82em; color: var(--muted); text-transform: uppercase; }
  .actions { display: flex; justify-content: flex-end; margin-top: 52px; }
  button { border: 0; border-radius: 999px; background: var(--btn); color: var(--btnfg); font: 500 .93em system-ui, -apple-system, sans-serif; padding: 9px 24px; cursor: pointer; }
  @media (max-width: 600px) { .wrap { margin-top: 10vh; } .actions { justify-content: stretch; } button { width: 100%; } }
</style>
</head>
<body>
  <div class="wrap">
    <svg class="icon" viewBox="0 0 18 22" fill="currentColor" aria-hidden="true" shape-rendering="crispEdges">
      <path d="M0 0h12v1H0zM0 1h1v21H0zM17 6h1v16h-1zM0 21h18v1H0zM11 1h1v5h-1zM11 6h7v1h-7zM12 2h1v1h-1zM13 3h1v1h-1zM14 4h1v1h-1zM15 5h1v1h-1z"/>
      <path d="M5 10h2v2H5zM11 10h2v2h-2zM6 16h6v1H6zM5 17h1v1H5zM12 17h1v1h-1z"/>
    </svg>
    <h1>This site can’t be reached</h1>
    <p>Check if there is a typo in ${h}.</p>
    <div class="code">DNS_PROBE_FINISHED_NXDOMAIN</div>
    <div class="actions"><button type="button" onclick="location.reload()">Reload</button></div>
  </div>
</body>
</html>`;
}
