"""Insta360 X4 렌즈 모델 (insv 파일에 들어 있는 보정값을 사용)."""
import numpy as np
XI = 1.948170
LENS = [dict(f=4625.9, k=(0.37649134, 1.41024947, -4.14606714)),
        dict(f=4614.9, k=(0.37571239, 1.43779898, -4.21367311))]

def rot(yaw, pitch, roll):
    y, p, r = np.radians([yaw, pitch, roll])
    cy, sy, cp, sp, cr, sr = np.cos(y), np.sin(y), np.cos(p), np.sin(p), np.cos(r), np.sin(r)
    Ry = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]])
    Rx = np.array([[1, 0, 0], [0, cp, -sp], [0, sp, cp]])
    Rz = np.array([[cr, -sr, 0], [sr, cr, 0], [0, 0, 1]])
    return Ry @ Rx @ Rz

def project(d, lens, scale, cx, cy):
    """d: (...,3) 렌즈 좌표 방향(x 오른쪽, y 아래, z 앞) -> 픽셀 x,y"""
    L = LENS[lens]
    w = d[..., 2] + XI
    x, y = d[..., 0] / w, d[..., 1] / w
    r2 = x * x + y * y
    k = L['k']
    g = 1 + r2 * (k[0] + r2 * (k[1] + r2 * k[2]))
    return cx + scale * L['f'] * x * g, cy + scale * L['f'] * y * g
