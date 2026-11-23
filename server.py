"""로컬 서버: 투어 보기 + 에디터 저장.
   python server.py [포트] [--open] [--edit]
   이 컴퓨터에서만 접속할 수 있다(127.0.0.1). 인터넷에 올리는 용도가 아니다."""
import datetime, hashlib, json, os, re, subprocess, sys, tempfile, threading, urllib.parse, webbrowser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.dirname(os.path.abspath(__file__))
TOUR = os.path.join(ROOT, 'tour.js')
REQUESTS = os.path.join(ROOT, 'video_requests.json')
CLIPS = os.path.join(ROOT, 'tools', 'clips.json')
BACKUP = os.path.join(ROOT, 'backup')
KEEP = 50
KINDS = {'audio': ('.mp3', '.m4a', '.wav', '.ogg'), 'photo': ('.jpg', '.jpeg', '.png', '.webp')}
LIMIT = {'audio': 60 << 20, 'photo': 40 << 20, 'json': 4 << 20}
TYPES = {'.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.html': 'text/html; charset=utf-8',
         '.json': 'application/json; charset=utf-8', '.mp4': 'video/mp4', '.m4a': 'audio/mp4',
         '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.webp': 'image/webp'}
HEADER = """// ─────────────────────────────────────────────────────────────
// 투어 내용. 에디터(edit.bat)에서 고치거나 이 파일을 직접 고칩니다.
//   yaw   : 좌우 각도 (0 = 영상 정면, + 오른쪽, - 왼쪽, -180~180)
//   pitch : 상하 각도 (+ 위, - 아래)
//   주석은 줄 전체(// 로 시작하는 줄)로만 쓰고, 에디터로 저장하면 이 머리말만 남습니다.
// ─────────────────────────────────────────────────────────────
window.TOUR = """
LOCK = threading.Lock()


class Bad(Exception):
    def __init__(self, code, msg, **extra):
        super().__init__(msg)
        self.code, self.body = code, {'error': msg, **extra}


def read_bytes(p):
    with open(p, 'rb') as f:
        return f.read()


def rev():
    return hashlib.sha1(read_bytes(TOUR)).hexdigest()


def read_json(p, default):
    try:
        return json.loads(read_bytes(p).decode('utf-8'))
    except FileNotFoundError:
        return default


def write_atomic(p, data):
    fd, tmp = tempfile.mkstemp(dir=os.path.dirname(p), prefix='.tmp_')
    try:
        with os.fdopen(fd, 'wb') as f:
            f.write(data)
        os.replace(tmp, p)
    except BaseException:
        if os.path.exists(tmp):
            os.unlink(tmp)
        raise


def is_num(v):
    return isinstance(v, (int, float)) and not isinstance(v, bool)


def check_tour(t):
    if not isinstance(t, dict) or not isinstance(t.get('spots'), dict) or not t['spots']:
        raise Bad(400, '투어 내용이 올바르지 않습니다.')
    if t.get('start') not in t['spots']:
        raise Bad(400, '시작 장소가 없습니다.')
    for s in t['spots'].values():
        if not isinstance(s, dict) or not isinstance(s.get('links'), list) or not isinstance(s.get('points'), list):
            raise Bad(400, '장소 정보가 올바르지 않습니다.')
        for k in s['links']:
            if k.get('to') not in t['spots'] or not is_num(k.get('yaw')):
                raise Bad(400, '이동 화살표 정보가 올바르지 않습니다.')
        for p in s['points']:
            if not (is_num(p.get('yaw')) and is_num(p.get('pitch')) and isinstance(p.get('label'), str)):
                raise Bad(400, '해설 지점 정보가 올바르지 않습니다.')


def save_tour(body):
    t = body.get('tour')
    check_tour(t)
    with LOCK:
        now = rev()
        if body.get('rev') != now:
            raise Bad(409, '그 사이 tour.js가 다른 곳에서 바뀌었습니다.', rev=now)
        os.makedirs(BACKUP, exist_ok=True)
        stamp = datetime.datetime.now().strftime('%Y%m%d-%H%M%S-%f')[:-3]
        write_atomic(os.path.join(BACKUP, f'tour-{stamp}.js'), read_bytes(TOUR))
        for old in sorted(f for f in os.listdir(BACKUP) if re.fullmatch(r'tour-[\d-]+\.js', f))[:-KEEP]:
            os.unlink(os.path.join(BACKUP, old))
        write_atomic(TOUR, (HEADER + json.dumps(t, ensure_ascii=False, indent=2) + ';\n').encode('utf-8'))
        return {'rev': rev()}


def free_path(kind, name):
    base, ext = os.path.splitext(os.path.basename(name.replace('\\', '/')))
    ext = ext.lower()
    if ext not in KINDS[kind]:
        raise Bad(400, f'{", ".join(KINDS[kind])} 파일만 넣을 수 있습니다.')
    base = re.sub(r'[^\w\-]+', '_', base).strip('_')[:60] or kind
    if re.fullmatch(r'(?i)con|prn|aux|nul|com\d|lpt\d', base):
        base = 'f_' + base
    folder = os.path.join(ROOT, 'media', kind)
    os.makedirs(folder, exist_ok=True)
    n = 1
    while True:
        f = f'{base}{"" if n == 1 else f"-{n}"}{ext}'
        if not os.path.exists(os.path.join(folder, f)):
            return os.path.join(folder, f), f'media/{kind}/{f}'
        n += 1


def upload(kind, name, data):
    """기존 파일은 절대 덮어쓰지 않는다(이름이 겹치면 번호를 붙인다)."""
    if not data:
        raise Bad(400, '빈 파일입니다.')
    with LOCK:
        full, rel = free_path(kind, name)
        write_atomic(full, data)
    return {'path': rel}


def tts(body):
    text = str(body.get('text', '')).strip()[:5000]
    if not text:
        raise Bad(400, '설명 글이 비어 있습니다.')
    lang = 'en' if body.get('lang') == 'en' else 'ko'
    if os.name != 'nt':
        raise Bad(501, '글로 음성 만들기는 Windows에서만 됩니다.')
    with tempfile.TemporaryDirectory() as d:
        src, out = os.path.join(d, 't.txt'), os.path.join(d, 'o.wav')
        with open(src, 'w', encoding='utf-8') as f:
            f.write(text)
        try:
            r = subprocess.run(['powershell', '-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File',
                                os.path.join(ROOT, 'tools', 'tts.ps1'), '-TextFile', src, '-Out', out, '-Culture', {'ko': 'ko-KR', 'en': 'en-US'}[lang]],
                               stdin=subprocess.DEVNULL, capture_output=True, timeout=90)
        except subprocess.TimeoutExpired:
            raise Bad(500, '음성을 만드는 데 시간이 너무 오래 걸립니다.')
        if r.returncode or not os.path.exists(out):
            raise Bad(500, f'이 컴퓨터에서 {dict(ko="한국어", en="영어")[lang]} 음성을 만들 수 없습니다.')
        return upload('audio', f'{body.get("name") or "voice"}-tts.wav', read_bytes(out))


def source_time(clip, t):
    """재생 시각 -> 원본 영상 시각. 첫 1초는 반복 이음새로 끝에 붙어 있어 재생 0초가 start+1초다."""
    return round(min(clip['start'] + 1 + t, clip['end']), 2)


def requests_op(body):
    with LOCK:
        items = read_json(REQUESTS, [])
        if 'add' in body:
            a = body['add']
            spot, memo = str(a.get('spot', '')), str(a.get('memo', '')).strip()[:2000]
            item = {'id': datetime.datetime.now().strftime('%Y%m%d-%H%M%S-%f')[:-3], 'status': 'open', 'spot': spot, 'memo': memo}
            clip = read_json(CLIPS, {}).get(spot)
            if clip:
                item['source'] = clip['file']
            for k, sk in (('from', 'source_from'), ('to', 'source_to')):
                if is_num(a.get(k)):
                    item[k] = round(float(a[k]), 2)
                    if clip:
                        item[sk] = source_time(clip, a[k])
            if not memo and 'from' not in item and 'to' not in item:
                raise Bad(400, '구간이나 메모를 넣어 주세요.')
            items.append(item)
        elif 'remove' in body:
            items = [i for i in items if i.get('id') != body['remove']]
        else:
            raise Bad(400, '요청 내용이 올바르지 않습니다.')
        write_atomic(REQUESTS, (json.dumps(items, ensure_ascii=False, indent=2) + '\n').encode('utf-8'))
        return {'requests': items}


class Server(ThreadingHTTPServer):
    allow_reuse_address = os.name != 'nt'   # Windows 에서는 같은 포트에 두 번 열리는 것을 막는다
    daemon_threads = True


class H(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, **TYPES}
    protocol_version = 'HTTP/1.1'
    left = None

    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        self.send_header('Accept-Ranges', 'bytes')
        super().end_headers()

    # ── 에디터 API ──
    def guard(self):
        """다른 웹사이트가 이 서버에 몰래 쓰지 못하게 막는다."""
        port = self.server.server_address[1]
        hosts = {f'localhost:{port}', f'127.0.0.1:{port}'}
        origin = self.headers.get('Origin')
        if self.headers.get('Host') not in hosts or self.headers.get('X-Editor') != '1' \
                or (origin and origin not in {f'http://{h}' for h in hosts}):
            raise Bad(403, '허용되지 않은 요청입니다.')

    def body(self, limit):
        try:
            n = int(self.headers.get('Content-Length', ''))
        except ValueError:
            raise Bad(411, '길이를 알 수 없는 요청입니다.')
        if n < 0 or n > limit:
            raise Bad(413, f'파일이 너무 큽니다. {limit >> 20}MB까지 넣을 수 있습니다.')
        data = self.rfile.read(n)
        if len(data) != n:
            raise Bad(400, '전송이 중간에 끊겼습니다.')
        return data

    def json_body(self):
        return json.loads(self.body(LIMIT['json']).decode('utf-8'))

    def reply(self, code, obj):
        data = json.dumps(obj, ensure_ascii=False).encode('utf-8')
        self.send_response(code)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(data)))
        if code >= 400:
            self.send_header('Connection', 'close')
            self.close_connection = True
        self.end_headers()
        self.wfile.write(data)

    def api(self, fn):
        try:
            self.guard()
            code, obj = 200, fn()
        except Bad as e:
            code, obj = e.code, e.body
        except (ValueError, AttributeError, TypeError, KeyError):
            code, obj = 400, {'error': '요청 내용이 올바르지 않습니다.'}
        except OSError as e:
            code, obj = 500, {'error': f'파일을 쓸 수 없습니다: {e.strerror}'}
        self.reply(code, obj)

    def do_GET(self):
        if urllib.parse.urlsplit(self.path).path == '/api/state':
            return self.api(lambda: {'rev': rev(), 'tts': ['ko', 'en'], 'clips': read_json(CLIPS, {}), 'requests': read_json(REQUESTS, [])})
        return super().do_GET()

    def do_POST(self):
        u = urllib.parse.urlsplit(self.path)
        q = dict(urllib.parse.parse_qsl(u.query))

        def run():
            if u.path == '/api/save':
                return save_tour(self.json_body())
            if u.path == '/api/upload' and q.get('kind') in KINDS:
                return upload(q['kind'], q.get('name', ''), self.body(LIMIT[q['kind']]))
            if u.path == '/api/tts':
                return tts(self.json_body())
            if u.path == '/api/requests':
                return requests_op(self.json_body())
            raise Bad(404, '없는 기능입니다.')
        self.api(run)

    # ── Range 지원 ──
    def send_head(self):
        self.left = None
        m = re.fullmatch(r'bytes=(\d*)-(\d*)', self.headers.get('Range', '').strip())
        path = self.translate_path(self.path)
        if not m or not (m[1] or m[2]) or not os.path.isfile(path):
            return super().send_head()
        size = os.path.getsize(path)
        if m[1]:
            a, b = int(m[1]), min(int(m[2]) if m[2] else size - 1, size - 1)
        else:
            a, b = max(0, size - int(m[2])), size - 1
        if a > b:
            self.send_response(416)
            self.send_header('Content-Range', f'bytes */{size}')
            self.send_header('Content-Length', '0')
            self.end_headers()
            return None
        f = open(path, 'rb')
        f.seek(a)
        self.left = b - a + 1
        self.send_response(206)
        self.send_header('Content-Type', self.guess_type(path))
        self.send_header('Content-Range', f'bytes {a}-{b}/{size}')
        self.send_header('Content-Length', str(self.left))
        self.end_headers()
        return f

    def copyfile(self, src, dst):
        try:
            if self.left is None:
                return super().copyfile(src, dst)
            while self.left > 0:
                buf = src.read(min(262144, self.left))
                if not buf:
                    break
                dst.write(buf)
                self.left -= len(buf)
        except (ConnectionError, TimeoutError):
            self.close_connection = True

    def log_message(self, *a):
        pass


if __name__ == '__main__':
    port = next((int(a) for a in sys.argv[1:] if a.isdigit()), 8360)
    url = f'http://localhost:{port}/' + ('?edit' if '--edit' in sys.argv else '')
    try:
        srv = Server(('127.0.0.1', port), H)
    except OSError:
        print(f'Already running. Opening {url}')
        if '--open' in sys.argv:
            webbrowser.open(url)
        sys.exit(0)
    print(f'{url}  (close this window to stop)', flush=True)
    if '--open' in sys.argv:
        webbrowser.open(url)
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass
