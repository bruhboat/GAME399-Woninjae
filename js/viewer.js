'use strict';
// 360 영상 렌더러 (WebGL2 + WebXR, 외부 라이브러리 없음)
const D2R = Math.PI / 180;
const norm180 = a => ((a + 180) % 360 + 360) % 360 - 180;
const dirOf = (yaw, pitch) => { const y = yaw * D2R, p = pitch * D2R; return [Math.sin(y) * Math.cos(p), Math.sin(p), -Math.cos(y) * Math.cos(p)]; };
const yawPitch = d => [Math.atan2(d[0], -d[2]) / D2R, Math.asin(Math.max(-1, Math.min(1, d[1] / Math.hypot(...d)))) / D2R];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
const add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
const scale = (a, s) => a.map(v => v * s);
function mul(a, b) {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; }
  return o;
}

const BG_VS = `#version 300 es
const vec2 P[3]=vec2[3](vec2(-1,-1),vec2(3,-1),vec2(-1,3));
out vec2 p; void main(){ p=P[gl_VertexID]; gl_Position=vec4(p,0,1); }`;
const BG_FS = `#version 300 es
precision highp float; in vec2 p; out vec4 o;
uniform vec4 uP; uniform mat3 uR; uniform sampler2D uA,uB; uniform float uMix,uYa,uYb;
const float PI=3.14159265359;
vec3 s(sampler2D t, vec3 d, float y){ float u=.5+(atan(d.x,-d.z)+y)/(2.*PI); return texture(t,vec2(fract(u),.5-asin(clamp(d.y,-1.,1.))/PI)).rgb; }
void main(){
  vec3 d=normalize(uR*vec3((p.x+uP.z)/uP.x,(p.y+uP.w)/uP.y,-1.));
  vec3 c=s(uB,d,uYb); if(uMix<1.) c=mix(s(uA,d,uYa),c,uMix);
  o=vec4(c,1); }`;
const QD_VS = `#version 300 es
uniform mat4 uVP; uniform vec3 uC,uX,uY; out vec2 t;
void main(){ vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1); t=vec2(q.x,1.-q.y); q=q*2.-1.; gl_Position=uVP*vec4(uC+uX*q.x+uY*q.y,1); }`;
const QD_FS = `#version 300 es
precision mediump float; in vec2 t; out vec4 o; uniform sampler2D uT; uniform float uAl; void main(){ o=texture(uT,t)*uAl; }`;

class Viewer {
  constructor(canvas) {
    this.canvas = canvas;
    const gl = this.gl = canvas.getContext('webgl2', { antialias: true, alpha: false, xrCompatible: true });
    if (!gl) throw new Error('이 브라우저는 WebGL2를 지원하지 않습니다.');
    this.cam = { yaw: 0, pitch: 0, fov: 68 };
    this.items = [];      // {kind:'point'|'arrow', yaw, pitch, tex, w, h, hover}
    this.offset = 0;      // VR: 머리 방향 -> 영상 방향 보정(도)
    this.cur = null; this.prev = null; this.mix = 1; this.prevYaw = 0; this.itemAlpha = 1;
    this.panel = null;    // VR 패널 {tex,yaw,pitch,w,h}
    this.rays = []; this.session = null;
    this.bg = this._prog(BG_VS, BG_FS);
    this.qd = this._prog(QD_VS, QD_FS);
    this.black = this._solid(this.texture());
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d');
    g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.arc(32, 32, 30, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(32, 32, 20, 0, 7); g.fill();
    this.dotTex = this.canvasTexture(c);
    this.onframe = null;
    this._loop = t => { if (!this.session) { this._desktop(t); requestAnimationFrame(this._loop); } };
    requestAnimationFrame(this._loop);
  }
  _prog(v, f) {
    const gl = this.gl, p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
      const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
      gl.attachShader(p, sh);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
    return { p, u };
  }
  texture() {
    const gl = this.gl, t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }
  _solid(t) { const gl = this.gl; gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([20, 17, 14, 255])); return t; }
  canvasTexture(c, t) {
    const gl = this.gl; t = t || this.texture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
    return t;
  }
  // s: {video, image} -> 최신 프레임을 올린 텍스처
  _upload(s) {
    if (!s) return this.black;
    const gl = this.gl, v = s.video;
    if (!s.tex) { s.tex = this._solid(this.texture()); s.last = -1; s.stage = 0; }
    gl.bindTexture(gl.TEXTURE_2D, s.tex);
    if (v && v.readyState >= 2 && !v.seeking && v.currentTime !== s.last) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, v); s.last = v.currentTime; s.stage = 2;
    } else if (s.stage === 0 && s.image && s.image.complete && s.image.naturalWidth) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, s.image); s.stage = 1;
    }
    return s.tex;
  }
  drop(s) { if (s && s.tex) { this.gl.deleteTexture(s.tex); s.tex = null; s.stage = 0; } }

  _desktop(t) {
    const c = this.canvas, dpr = Math.min(devicePixelRatio || 1, 2), w = Math.round(c.clientWidth * dpr), h = Math.round(c.clientHeight * dpr);
    if (!w || !h) return;
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    if (this.onframe) this.onframe(t);
    this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, null);
    const k = this._camera(w / h), a = this._upload(this.mix < 1 ? this.prev : null), b = this._upload(this.cur);
    this._draw([0, 0, w, h], k.proj, k.rot, [0, 0, 0], [0, 0, 0], a, b);
  }
  // fov 는 세로 시야각. 세로로 긴 화면에서는 조금 넓혀 준다
  _camera(asp) {
    const ty = Math.tan(this.cam.fov * D2R / 2) * (asp < 1 ? Math.min(1.5, 1 / asp) : 1), tx = ty * asp, n = .05, f = 100;
    const proj = new Float32Array([1 / tx, 0, 0, 0, 0, 1 / ty, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]);
    const F = dirOf(this.cam.yaw, this.cam.pitch), R = unit(cross(F, [0, 1, 0])), U = cross(R, F);
    return { proj, rot: [...R, ...U, -F[0], -F[1], -F[2]], tx, ty, F, R, U };
  }
  screenRay(x, y) {
    const c = this.canvas, k = this._camera(c.clientWidth / c.clientHeight);
    return unit(add(add(k.F, k.R, (x / c.clientWidth * 2 - 1) * k.tx), k.U, (1 - y / c.clientHeight * 2) * k.ty));
  }

  // rot: 카메라->세계 3x3 (열 우선), eye: 눈 위치, head: 머리 중심 위치
  _draw(vp, proj, R, eye, head, texA, texB) {
    const gl = this.gl;
    gl.viewport(...vp); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    let { p, u } = this.bg;
    gl.useProgram(p);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, texB);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texA);
    gl.uniform1i(u.uA, 0); gl.uniform1i(u.uB, 1);
    gl.uniform4f(u.uP, proj[0], proj[5], proj[8], proj[9]);
    gl.uniformMatrix3fv(u.uR, false, R);
    gl.uniform1f(u.uMix, this.mix); gl.uniform1f(u.uYa, this.prevYaw * D2R); gl.uniform1f(u.uYb, this.offset * D2R);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    const e = (i) => -(R[i] * eye[0] + R[i + 1] * eye[1] + R[i + 2] * eye[2]);
    const view = new Float32Array([R[0], R[3], R[6], 0, R[1], R[4], R[7], 0, R[2], R[5], R[8], 0, e(0), e(3), e(6), 1]);
    ({ p, u } = this.qd);
    gl.useProgram(p); gl.uniformMatrix4fv(u.uVP, false, mul(proj, view)); gl.uniform1i(u.uT, 0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const quad = (tex, C, X, Y, al) => {
      gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform3fv(u.uC, C); gl.uniform3fv(u.uX, X); gl.uniform3fv(u.uY, Y); gl.uniform1f(u.uAl, al);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    if (this.itemAlpha > 0) for (const it of this.items) { const k = this.quadOf(it); quad(it.tex, add(k.C, head), k.X, k.Y, this.itemAlpha); }
    if (this.panel) { const k = this.panelQuad(); quad(this.panel.tex, add(k.C, head), k.X, k.Y, 1); }
    if (this.session) for (const r of this.rays) {
      const X = unit(cross(r.dir, [0, 1, .001])), Y = cross(X, r.dir), s = .012 * r.dist;
      quad(this.dotTex, add(add(head, r.org), r.dir, r.dist), scale(X, s), scale(Y, s), 1);
    }
  }
  // 표식 사각형 (머리 기준 좌표)
  quadOf(it) {
    const yaw = it.yaw - this.offset, s = 1 + .14 * (it.hover || 0), F = dirOf(yaw, 0), X = [-F[2], 0, F[0]];
    if (it.kind === 'arrow') {
      const H = 1.5, dist = H / Math.tan(-it.pitch * D2R) + .1 * Math.sin(performance.now() / 420);
      return { C: add([0, -H, 0], F, dist), X: scale(X, it.w * s), Y: scale(F, it.h * s) };
    }
    const d = dirOf(yaw, it.pitch);
    return { C: scale(d, 4), X: scale(X, it.w * s), Y: scale(unit(cross(X, d)), it.h * s) };
  }
  panelQuad() {
    const p = this.panel, F = dirOf(p.yaw, p.pitch), H = dirOf(p.yaw, 0), X = [-H[2], 0, H[0]];
    return { C: scale(F, 2.2), X: scale(X, p.w), Y: scale(unit(cross(X, F)), p.h) };
  }
  // 광선과 사각형 교차 -> [u, v, 거리]
  hitQuad(k, org, d, pad = 1) {
    const n = cross(k.X, k.Y), den = dot(n, d); if (Math.abs(den) < 1e-6) return null;
    const t = dot(n, add(k.C, org, -1)) / den; if (t <= 0) return null;
    const q = add(add(org, d, t), k.C, -1), a = dot(q, k.X) / dot(k.X, k.X), b = dot(q, k.Y) / dot(k.Y, k.Y);
    return Math.abs(a) <= pad && Math.abs(b) <= pad ? [(a + 1) / 2, (1 - b) / 2, t] : null;
  }
  pick(d, org = [0, 0, 0]) {
    if (this.panel) { const h = this.hitQuad(this.panelQuad(), org, d); if (h) return { panel: true, u: h[0], v: h[1], t: h[2] }; }
    if (this.itemAlpha < .5) return null;
    for (let i = this.items.length; i--;) { const h = this.hitQuad(this.quadOf(this.items[i]), org, d, 1.08); if (h) return { item: this.items[i], t: h[2] }; }
    return null;
  }

  // ── WebXR ─────────────────────────────────────────────
  async startXR(cb) {
    const s = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor'] });
    await this.gl.makeXRCompatible();
    s.updateRenderState({ baseLayer: new XRWebGLLayer(s, this.gl) });
    const ref = await s.requestReferenceSpace('local');
    this.session = s; this.headYaw = 0; this.head = [0, 0, 0];
    let first = true, snapped = false;
    s.addEventListener('end', () => {
      this.session = null; this.cam.yaw = norm180(this.headYaw + this.offset); this.cam.pitch = 0;
      this.offset = 0; this.panel = null; this.rays = [];
      requestAnimationFrame(this._loop); cb.end();
    });
    s.addEventListener('select', e => {
      const p = e.frame.getPose(e.inputSource.targetRaySpace, ref);
      if (p) { const r = this._ray(p); cb.select(this.pick(r.dir, r.org)); }
    });
    const frame = (t, f) => {
      if (!this.session) return;
      s.requestAnimationFrame(frame);
      const pose = f.getViewerPose(ref); if (!pose) return;
      const hp = pose.transform.position, m = pose.transform.matrix, head = this.head = [hp.x, hp.y, hp.z];
      this.headYaw = yawPitch([-m[8], -m[9], -m[10]])[0];
      if (first) { this.offset = norm180(this.cam.yaw - this.headYaw); first = false; }
      let ax = 0;
      for (const src of s.inputSources) if (src.gamepad) { const a = src.gamepad.axes[2] || 0; if (Math.abs(a) > Math.abs(ax)) ax = a; }
      if (Math.abs(ax) > .7) { if (!snapped) { this.offset = norm180(this.offset + Math.sign(ax) * 30); snapped = true; } } else if (Math.abs(ax) < .3) snapped = false;
      this.rays = [];
      for (const src of s.inputSources) {
        const p = f.getPose(src.targetRaySpace, ref); if (!p) continue;
        const r = this._ray(p); r.hit = this.pick(r.dir, r.org); r.dist = r.hit ? r.hit.t * .98 : 3.5; this.rays.push(r);
      }
      cb.frame(t, this.rays);
      const gl = this.gl, L = s.renderState.baseLayer;
      gl.bindFramebuffer(gl.FRAMEBUFFER, L.framebuffer);
      const A = this._upload(this.mix < 1 ? this.prev : null), B = this._upload(this.cur);
      for (const v of pose.views) {
        const q = L.getViewport(v); if (!q) continue;
        const w = v.transform.matrix, e = v.transform.position;
        this._draw([q.x, q.y, q.width, q.height], v.projectionMatrix, [w[0], w[1], w[2], w[4], w[5], w[6], w[8], w[9], w[10]], [e.x, e.y, e.z], head, A, B);
      }
    };
    s.requestAnimationFrame(frame);
  }
  _ray(p) { const m = p.transform.matrix, h = this.head; return { dir: unit([-m[8], -m[9], -m[10]]), org: [m[12] - h[0], m[13] - h[1], m[14] - h[2]] }; }
}
