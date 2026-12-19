export function GET() {
  return new Response(`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Get STUSH</title><link rel="manifest" href="/manifest.webmanifest"><link rel="apple-touch-icon" href="/api/pwa-icon?size=512">
<meta name="theme-color" content="#090909">
<style>
*{box-sizing:border-box}body{margin:0;background:#090909;color:white;font:17px/1.5 system-ui;display:grid;place-items:center;min-height:100svh;padding:32px 20px;text-align:center}
main{width:min(100%,380px)}img{border-radius:20%}h1{font:normal 48px Georgia;letter-spacing:-.04em;margin:14px 0 8px}p{color:#ccc;margin:8px 0 22px}button,a{display:block;border:0;background:#f2eee7;color:#080808;font:700 17px system-ui;width:100%;padding:16px;border-radius:0px;text-decoration:none;cursor:pointer}a{margin-top:16px;background:transparent;border:1px solid #888;color:white}
#steps{white-space:pre-line;text-align:left;line-height:1.8}#status{overflow-wrap:anywhere}#qr{border-radius:8px} [hidden]{display:none}
</style></head><body data-brand="stush" data-host="stushusa.com"><main>
<img src="/api/pwa-icon?size=512" alt="" width="96" height="96"><h1>STUSH</h1><p>Shop the latest pieces and lookbooks.</p>
<section id="setup"><img id="qr" src="/stush-get.svg" width="210" height="210" alt="Scan to get STUSH" hidden>
<button id="install" hidden>Install STUSH</button><p id="steps">Use your browser menu to add this site to your Home Screen.</p>
<button id="copy" hidden>Copy link</button></section>
<div id="status" role="status"></div><a href="/">Open STUSH</a>
</main><script src="/home-install.js"></script></body></html>`, {headers:{'Content-Type':'text/html; charset=utf-8'}});
}
