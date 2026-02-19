#!/usr/bin/env python3
"""
Temenos Corporate Lending Dashboard — Web Server
Serves the dashboard on port 8899 with a RAG API proxy
and a pass-through for Transact Explorer with auto-login.
"""

import http.server
import ssl
import urllib.request
import urllib.error
import json
import os
import sys
from pathlib import Path
from dotenv import load_dotenv

# Load .env from project root
load_dotenv(Path(__file__).parent.parent / ".env")

PORT = 8899
PUBLIC_DIR = Path(__file__).parent / "public"
TBSG_BASE = "https://tbsg.temenos.com/api/v1.0"
TBSG_TOKEN = os.environ.get("TBSG_API_TOKEN", "")

UPSTREAM = "https://poceur.temenos.com"
PROXY_PREFIXES = ("/transact-explorer-wa", "/tb-server")

# SSL context for upstream calls (cert issues on this machine)
ssl_ctx = ssl.create_default_context()
ssl_ctx.check_hostname = False
ssl_ctx.verify_mode = ssl.CERT_NONE

# Auto-login script — injected into the Transact Explorer HTML only
AUTO_LOGIN_SCRIPT = """<script>
(function(){
  var ov=document.createElement('div');
  ov.id='_alOv';
  ov.style.cssText='position:fixed;inset:0;z-index:99999;background:#fff;display:flex;align-items:center;justify-content:center;flex-direction:column;font-family:sans-serif;';
  ov.innerHTML='<div style="width:32px;height:32px;border:3px solid #C9D9F2;border-top-color:#293276;border-radius:50%;animation:_s .7s linear infinite;margin-bottom:1rem"></div><div style="color:#293276;font-weight:600">Connecting to Temenos Transact</div><div style="color:#888;font-size:.85rem;margin-top:.3rem">Logging in...</div>';
  var st=document.createElement('style');st.textContent='@keyframes _s{to{transform:rotate(360deg)}}';
  document.head.appendChild(st);document.body.appendChild(ov);
  var t=setInterval(function(){
    var u=document.querySelector('input[type=text],input:not([type])');
    var p=document.querySelector('input[type=password]');
    if(!u||!p)return;
    clearInterval(t);
    var s=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;
    s.call(u,'INPUTT');u.dispatchEvent(new Event('input',{bubbles:true}));
    s.call(p,'123456');p.dispatchEvent(new Event('input',{bubbles:true}));
    setTimeout(function(){
      var btns=document.querySelectorAll('button');
      for(var j=0;j<btns.length;j++){
        var txt=(btns[j].textContent||'').toLowerCase();
        if(txt.indexOf('sign')>-1||txt.indexOf('log')>-1||btns[j].type==='submit'){btns[j].click();break;}
      }
      setTimeout(function(){
        var o=document.getElementById('_alOv');
        if(o){o.style.transition='opacity .4s';o.style.opacity='0';}
        setTimeout(function(){if(o&&o.parentNode)o.parentNode.removeChild(o);},500);
      },2000);
    },400);
  },500);
  setTimeout(function(){clearInterval(t);var o=document.getElementById('_alOv');if(o&&o.parentNode)o.parentNode.removeChild(o);},20000);
})();
</script>"""


class AppHandler(http.server.SimpleHTTPRequestHandler):
    """Serves static files, proxies RAG and passes through Transact Explorer."""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(PUBLIC_DIR), **kwargs)

    def _is_proxy_path(self):
        return any(self.path.startswith(p) for p in PROXY_PREFIXES)

    def do_GET(self):
        if self._is_proxy_path():
            self._passthrough("GET")
            return
        if self.path == "/":
            self.path = "/index.html"
        super().do_GET()

    def do_POST(self):
        if self._is_proxy_path():
            self._passthrough("POST")
            return
        if self.path == "/api/query":
            self._rag_query()
            return
        self.send_error(405)

    def do_PUT(self):
        if self._is_proxy_path():
            self._passthrough("PUT")
            return
        self.send_error(405)

    def do_DELETE(self):
        if self._is_proxy_path():
            self._passthrough("DELETE")
            return
        self.send_error(405)

    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization")
        self.end_headers()

    # ── Transact Explorer pass-through ──

    def _passthrough(self, method):
        """Pass requests through to poceur.temenos.com."""
        url = UPSTREAM + self.path
        try:
            body = None
            length = int(self.headers.get("Content-Length", 0))
            if length > 0:
                body = self.rfile.read(length)

            # Forward headers but NOT Accept-Encoding (we want uncompressed)
            fwd = {"Host": "poceur.temenos.com", "Accept-Encoding": "identity"}
            for key in ("Content-Type", "Authorization", "Accept", "Accept-Language"):
                val = self.headers.get(key)
                if val:
                    fwd[key] = val

            req = urllib.request.Request(url, data=body, headers=fwd, method=method)
            resp = urllib.request.urlopen(req, context=ssl_ctx, timeout=60)
            content = resp.read()
            ct = resp.headers.get("Content-Type", "application/octet-stream")

            # Inject auto-login into the main HTML page only
            path_clean = self.path.split("?")[0].split("#")[0].rstrip("/")
            if "text/html" in ct and path_clean in (
                    "/transact-explorer-wa",
                    "/transact-explorer-wa/index.html"):
                html = content.decode("utf-8", errors="replace")
                html = html.replace("</body>", AUTO_LOGIN_SCRIPT + "\n</body>")
                content = html.encode("utf-8")

            self.send_response(resp.status)
            self.send_header("Content-Type", ct)
            self.send_header("Content-Length", len(content))
            self.send_header("Access-Control-Allow-Origin", "*")
            for key in ("Cache-Control", "ETag", "Last-Modified"):
                val = resp.headers.get(key)
                if val:
                    self.send_header(key, val)
            self.end_headers()
            self.wfile.write(content)

        except urllib.error.HTTPError as e:
            err_body = e.read()
            self.send_response(e.code)
            self.send_header("Content-Type",
                             e.headers.get("Content-Type", "text/plain"))
            self.send_header("Content-Length", len(err_body))
            self.end_headers()
            self.wfile.write(err_body)
        except Exception as e:
            self._json_response(502, {"error": str(e)})

    # ── RAG API Proxy ──

    def _rag_query(self):
        """Proxy a question to the TBSG RAG API and return the answer."""
        try:
            length = int(self.headers.get("Content-Length", 0))
            body = self.rfile.read(length) if length > 0 else b"{}"
            payload = json.loads(body)

            question = payload.get("question", "")
            if not question:
                self._json_response(400, {"error": "question is required"})
                return

            rag_body = json.dumps({
                "question": question,
                "region": payload.get("region", "global"),
                "RAGmodelId": payload.get("RAGmodelId", "FuncTransactGeneric"),
            }).encode("utf-8")

            req = urllib.request.Request(
                f"{TBSG_BASE}/query",
                data=rag_body,
                headers={
                    "Content-Type": "application/json",
                    "Authorization": f"Bearer {TBSG_TOKEN}",
                },
                method="POST",
            )
            resp = urllib.request.urlopen(req, context=ssl_ctx, timeout=90)
            result = json.loads(resp.read().decode("utf-8"))

            answer = result.get("data", {}).get("answer", "No answer available.")
            self._json_response(200, {"answer": answer, "status": "success"})

        except urllib.error.HTTPError as e:
            err_body = e.read().decode("utf-8", errors="replace")
            self._json_response(e.code, {"error": err_body})
        except Exception as e:
            self._json_response(502, {"error": str(e)})

    def _json_response(self, code, data):
        body = json.dumps(data).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", len(body))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, format, *args):
        sys.stdout.write(f"[{self.log_date_time_string()}] {format % args}\n")
        sys.stdout.flush()


def main():
    if not TBSG_TOKEN:
        print("WARNING: TBSG_API_TOKEN not found in .env — RAG queries will fail")
    os.chdir(PUBLIC_DIR)
    server = http.server.HTTPServer(("0.0.0.0", PORT), AppHandler)
    print(f"\n  Temenos Corporate Lending Dashboard")
    print(f"  http://localhost:{PORT}")
    print(f"  RAG API: POST /api/query")
    print(f"  Token: {'loaded' if TBSG_TOKEN else 'MISSING'}")
    print(f"  Press Ctrl+C to stop\n")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down.")
        server.shutdown()


if __name__ == "__main__":
    main()
