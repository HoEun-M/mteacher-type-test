"""
사내 확인용 서버 (배포에는 필요 없습니다)

  python serve-lan.py

같은 사내망의 다른 PC·휴대폰에서 http://내-PC-IP:8080/ 으로 열 수 있습니다.
브라우저가 예전 파일을 기억하지 않도록 매번 새 파일을 보냅니다(캐시 끔).
끄려면 이 창에서 Ctrl+C 를 누릅니다.
"""
import functools
import http.server
import os

PORT = 8080
ROOT = os.path.dirname(os.path.abspath(__file__))


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".js": "text/javascript; charset=utf-8",
        ".html": "text/html; charset=utf-8",
        ".svg": "image/svg+xml",
    }

    def end_headers(self):
        self.send_header("Cache-Control", "no-store, max-age=0")
        super().end_headers()

    def send_head(self):
        # 조건부 요청(If-Modified-Since)에도 항상 새 파일을 보냅니다.
        for h in ("If-Modified-Since", "If-None-Match"):
            if h in self.headers:
                del self.headers[h]
        return super().send_head()


if __name__ == "__main__":
    handler = functools.partial(NoCacheHandler, directory=ROOT)
    with http.server.ThreadingHTTPServer(("0.0.0.0", PORT), handler) as httpd:
        print(f"serving {ROOT} on port {PORT} (no cache)")
        httpd.serve_forever()
