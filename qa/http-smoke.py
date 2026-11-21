import functools
import http.server
from pathlib import Path
import threading
import urllib.request
root = Path(__file__).resolve().parents[1]
handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(root))
server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler)
thread = threading.Thread(target=server.serve_forever, daemon=True)
thread.start()
try:
    for path, mime in [('index.html', 'text/html'), ('notice.html', 'text/html'), ('app.js', 'javascript'), ('styles.css', 'text/css')]:
        with urllib.request.urlopen(f'http://127.0.0.1:{server.server_port}/{path}') as response:
            assert response.status == 200
            assert mime in response.headers['Content-Type']
            assert response.read()
            print(f'PASS {path}: HTTP 200, expected content type, nonempty body')
finally:
    server.shutdown()
    server.server_close()
    thread.join()
