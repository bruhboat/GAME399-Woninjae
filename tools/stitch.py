r"""Insta360 X4 .insv -> 웹용 360(equirectangular) MP4

실행 (numpy 가 있는 파이썬 필요, 여기서는 Blender 내장 파이썬 사용):
  "C:\Program Files\Blender Foundation\Blender 5.2\5.2\python\bin\python.exe" tools\stitch.py [스팟id ...]

tools/clips.json 에 스팟을 추가하거나 start/end(원본 기준 초)를 바꾼 뒤 실행합니다.
결과 길이는 end-start-1 초, 재생 0초 = 원본 start+1초입니다(첫 1초는 반복 이음새로 끝에 붙음).
대기 화면(jpg)도 함께 만듭니다.
"""
import json, os, subprocess, sys, tempfile
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lens import rot, project

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FFMPEG = os.environ.get('FFMPEG', r'C:\Program Files\BlueStacks_nxt\ffmpeg.exe')
W, H, UP = 3840, 1920, 2        # 출력 크기, 원본 확대 배율(계단현상 방지)
FEATHER = 2.5                   # 이음새 블렌딩 폭(도)
# 두 렌즈 겹침 영역을 맞춰서 구한 값: scale, A중심, B중심, B회전(yaw,pitch,roll)
FIT = (0.33405295, 953.2351, 966.9664, 957.6275, 968.0664, 1.38531, 0.13680, -0.72414)

# 촬영자가 화면에 없는 구간만 사용
with open(os.path.join(ROOT, 'tools', 'clips.json'), encoding='utf-8') as _f:
    JOBS = {k: (v['file'], float(v['start']), float(v['end'])) for k, v in json.load(_f).items()}

def make_maps(tmp):
    s, ax, ay, bx, by, yaw, pit, rol = FIT
    lon = ((np.arange(W) + .5) / W - .5) * 2 * np.pi
    lat = (.5 - (np.arange(H) + .5) / H) * np.pi
    LO, LA = np.meshgrid(lon, lat)
    d = np.stack([np.cos(LA) * np.sin(LO), -np.sin(LA), np.cos(LA) * np.cos(LO)], -1)
    dB = (d @ np.diag([-1., 1, -1])) @ rot(yaw, pit, rol)
    for name, dd, lens, cx, cy, off in (('a', d, 0, ax, ay, 0), ('b', dB, 1, bx, by, 1920)):
        x, y = project(dd, lens, s, cx, cy)
        bad = dd[..., 2] < -0.25                      # 시야 밖
        x = np.clip(x, 0, 1919); y = np.clip(y, 0, 1919)
        x[bad] = 0; y[bad] = 0
        X = np.rint((x + off + .5) * UP - .5).astype('<u2'); Y = np.rint((y + .5) * UP - .5).astype('<u2')
        X.tofile(f'{tmp}/{name}x.raw'); Y.tofile(f'{tmp}/{name}y.raw')
    th = np.degrees(np.arccos(np.clip(d[..., 2], -1, 1)))
    w = np.clip((th - (90 - FEATHER)) / (2 * FEATHER), 0, 1); w = w * w * (3 - 2 * w)
    m = np.rint(w * 255).astype(np.uint8)
    np.stack([m, m, m]).tofile(f'{tmp}/mask.raw')

def run(args):
    subprocess.run([FFMPEG, '-hide_banner', '-loglevel', 'error', '-y', *args], check=True, stdin=subprocess.DEVNULL)

def main():
    tmp = os.path.join(tempfile.gettempdir(), 'wij_stitch'); os.makedirs(tmp, exist_ok=True)
    make_maps(tmp)
    raw = lambda f, fmt: ['-f', 'rawvideo', '-pix_fmt', fmt, '-s', f'{W}x{H}', '-r', '30000/1001', '-i', f'{tmp}/{f}.raw']
    maps = raw('ax', 'gray16le') + raw('ay', 'gray16le') + raw('bx', 'gray16le') + raw('by', 'gray16le') + raw('mask', 'yuv444p')
    still = '--still' in sys.argv
    for sid in [a for a in sys.argv[1:] if not a.startswith('-')] or JOBS:
        f, t0, t1 = JOBS[sid]; T = t1 - t0
        src = os.path.join(ROOT, '360_videos', f)
        g = ''.join(f'[{i}:v]loop=-1:1,setpts=N/(30000/1001)/TB[m{i}];' for i in range(1, 6))
        g += (f'[0:v:0][0:v:1]hstack,setpts=PTS-STARTPTS,scale={3840*UP}:{1920*UP}:flags=bicubic,format=yuv444p,split[s1][s2];'
              f'[s1][m1][m2]remap[A];[s2][m3][m4]remap[B];[A][B][m5]maskedmerge,'
              f'scale=in_range=full:out_range=tv,format=yuv420p')
        out = os.path.join(ROOT, 'media', 'video'); os.makedirs(out, exist_ok=True)
        if still:
            run(['-ss', str(t0), '-i', src, *maps, '-filter_complex', g + '[o]', '-map', '[o]', '-frames:v', '1', '-q:v', '2', f'{out}/{sid}.jpg'])
            continue
        # 끝 1초를 첫 1초와 겹쳐 끊김 없이 반복
        g += (f'[st];[st]split[v1][v2];[v1]trim=1:{T},setpts=PTS-STARTPTS,fps=30000/1001[mn];[v2]trim=0:1,setpts=PTS-STARTPTS,fps=30000/1001[hd];'
              f'[mn][hd]xfade=transition=fade:duration=0.9:offset={T-2},format=yuv420p[o]')
        run(['-ss', str(t0), '-t', str(T), '-i', src, *maps, '-filter_complex', g, '-map', '[o]', '-map', '0:a:0',
             '-c:v', 'h264_nvenc', '-preset', 'p6', '-rc', 'vbr', '-cq', '25', '-b:v', '0', '-maxrate', '18M', '-bufsize', '27M', '-g', '60',
             '-pix_fmt', 'yuv420p', '-color_range', 'tv', '-colorspace', 'bt709', '-color_trc', 'bt709', '-color_primaries', 'bt709',
             '-c:a', 'copy', '-t', str(T - 1), '-movflags', '+faststart', f'{out}/{sid}.tmp.mp4'])
        os.replace(f'{out}/{sid}.tmp.mp4', f'{out}/{sid}.mp4')
        run(['-i', f'{out}/{sid}.mp4', '-frames:v', '1', '-vf', 'scale=2048:1024:flags=lanczos:in_range=tv:out_range=full,format=yuvj420p', '-q:v', '3', f'{out}/{sid}.jpg'])
        print(sid, 'done', flush=True)
main()
