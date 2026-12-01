// ============================================================================
// POST: scene -> sRGB render target -> quarter-res blur chain -> composite.
// Composite handles: drowsy blur, eyelids, vignette, double vision, wobble,
// chromatic aberration, glow, grain, colour grading, fades and red flash.
// ============================================================================
(function () {
  const r = G.renderer;
  const P = G.post = {};
  const isGL2 = r.capabilities.isWebGL2;
  const mkRT = (w, h, ms) => {
    const opts = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat, encoding: THREE.sRGBEncoding, depthBuffer: true, stencilBuffer: false };
    let rt;
    if (ms && isGL2 && THREE.WebGLMultisampleRenderTarget) { rt = new THREE.WebGLMultisampleRenderTarget(w, h, opts); rt.samples = 4; }
    else rt = new THREE.WebGLRenderTarget(w, h, opts);
    rt.texture.encoding = THREE.sRGBEncoding;
    return rt;
  };
  let W = 2, H = 2;
  P.rt = mkRT(W, H, G.set.q >= 1);
  P.rtA = mkRT(2, 2, false); P.rtA.depthBuffer = false;
  P.rtB = mkRT(2, 2, false); P.rtB.depthBuffer = false;

  const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  quad.frustumCulled = false;
  const qScene = new THREE.Scene(); qScene.add(quad);
  const VS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

  const blurMat = new THREE.ShaderMaterial({
    uniforms: { t: { value: null }, dir: { value: new THREE.Vector2(1, 0) } },
    vertexShader: VS, depthTest: false, depthWrite: false,
    fragmentShader: `uniform sampler2D t; uniform vec2 dir; varying vec2 vUv;
      void main(){ vec3 c = texture2D(t, vUv).rgb * 0.227;
        c += texture2D(t, vUv + dir*1.384).rgb * 0.316; c += texture2D(t, vUv - dir*1.384).rgb * 0.316;
        c += texture2D(t, vUv + dir*3.230).rgb * 0.070; c += texture2D(t, vUv - dir*3.230).rgb * 0.070;
        gl_FragColor = vec4(c, 1.0); }`
  });
  const copyMat = new THREE.ShaderMaterial({
    uniforms: { t: { value: null }, px: { value: new THREE.Vector2() } }, vertexShader: VS, depthTest: false, depthWrite: false,
    fragmentShader: `uniform sampler2D t; uniform vec2 px; varying vec2 vUv;
      void main(){ vec3 c = texture2D(t, vUv + px*vec2(-1.,-1.)).rgb + texture2D(t, vUv + px*vec2(1.,-1.)).rgb + texture2D(t, vUv + px*vec2(-1.,1.)).rgb + texture2D(t, vUv + px*vec2(1.,1.)).rgb;
        gl_FragColor = vec4(c*0.25, 1.0); }`
  });
  const U = P.u = {
    tS: { value: null }, tB: { value: null }, res: { value: new THREE.Vector2(1, 1) },
    uBlur: { value: 0 }, uLid: { value: 0 }, uVig: { value: 0.45 }, uDark: { value: 0 }, uTime: { value: 0 },
    uGrain: { value: 0.045 }, uChroma: { value: 0 }, uWob: { value: 0 }, uDbl: { value: 0 }, uRed: { value: 0 },
    uSat: { value: 0.82 }, uBloom: { value: 0.55 }, uLidTint: { value: 0 }, uWhite: { value: 0 }, uPulse: { value: 0 },
  };
  const compMat = new THREE.ShaderMaterial({
    uniforms: U, vertexShader: VS, depthTest: false, depthWrite: false,
    fragmentShader: `
      uniform sampler2D tS, tB; uniform vec2 res;
      uniform float uBlur,uLid,uVig,uDark,uTime,uGrain,uChroma,uWob,uDbl,uRed,uSat,uBloom,uLidTint,uWhite,uPulse;
      varying vec2 vUv;
      float h21(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
      void main(){
        vec2 uv = vUv;
        uv += uWob * vec2(sin(uv.y*7.0 + uTime*1.3) + sin(uv.y*13.0 - uTime*0.7)*0.5, cos(uv.x*6.0 + uTime*1.1)) * 0.0045;
        vec2 d = uv - 0.5;
        float ca = uChroma * 0.010 + uPulse*0.004;
        vec3 c;
        c.r = texture2D(tS, uv + d*ca).r;
        c.g = texture2D(tS, uv).g;
        c.b = texture2D(tS, uv - d*ca).b;
        if (uDbl > 0.001) {
          vec2 o = vec2(sin(uTime*0.63), cos(uTime*0.41)) * uDbl * 0.016;
          c = mix(c, texture2D(tS, uv + o).rgb, 0.4 * clamp(uDbl*2.5, 0.0, 1.0));
        }
        vec3 b = texture2D(tB, uv).rgb;
        float bm = clamp(uBlur * (0.55 + length(d) * 1.4), 0.0, 1.0);
        c = mix(c, b, bm);
        c += max(b - 0.42, 0.0) * uBloom * 1.4 + b * 0.05 * uBloom;
        // grade: cool desaturated shadows, slightly warm highlights
        float l = dot(c, vec3(0.299, 0.587, 0.114));
        c = mix(vec3(l), c, uSat);
        c = mix(c * vec3(0.92, 1.0, 1.04), c * vec3(1.05, 1.0, 0.92), smoothstep(0.15, 0.7, l));
        c = c * 1.03 - 0.008;
        // vignette
        float vig = smoothstep(0.95, 0.22, length(d * vec2(1.0, 0.82)));
        c *= mix(1.0, vig, uVig);
        // eyelids
        float lx = d.x;
        float yT = 1.0 - uLid * 0.64 + lx*lx*(0.55 + uLid*0.6);
        float yB = uLid * 0.42 - lx*lx*(0.35 + uLid*0.3);
        float s = 0.025 + 0.07 * uLid;
        float open = smoothstep(yB - s, yB + s, uv.y) * (1.0 - smoothstep(yT - s, yT + s, uv.y));
        vec3 lidc = vec3(0.09, 0.015, 0.01) * (0.4 + 2.0 * dot(b, vec3(0.33))) * uLidTint;
        c = mix(lidc, c, open);
        // flashes and fades
        c = mix(c, vec3(0.32, 0.0, 0.0) + c * vec3(0.6, 0.0, 0.0), uRed);
        c = mix(c, vec3(0.9, 0.92, 0.88), uWhite);
        c *= 1.0 - uDark;
        c += (h21(uv * res + fract(uTime) * 91.7) - 0.5) * uGrain;
        gl_FragColor = vec4(max(c, 0.0), 1.0);
      }`
  });

  P.resize = function () {
    const pr = r.getPixelRatio();
    W = Math.max(2, Math.floor(innerWidth * pr)); H = Math.max(2, Math.floor(innerHeight * pr));
    P.rt.setSize(W, H);
    const bw = Math.max(2, W >> 2), bh = Math.max(2, H >> 2);
    P.rtA.setSize(bw, bh); P.rtB.setSize(bw, bh);
    U.res.value.set(W, H);
  };
  G.on('resize', P.resize);
  P.rebuild = function () {
    P.rt.dispose(); P.rt = mkRT(W, H, G.set.q >= 1); P.resize();
  };

  function pass(mat, target) { quad.material = mat; r.setRenderTarget(target); r.render(qScene, quadCam); }
  P.render = function (scene, camera) {
    r.setRenderTarget(P.rt);
    r.render(scene, camera);
    copyMat.uniforms.t.value = P.rt.texture; copyMat.uniforms.px.value.set(1 / W, 1 / H);
    pass(copyMat, P.rtA);
    const bw = P.rtA.width, bh = P.rtA.height;
    const spread = 1 + U.uBlur.value * 2.5;
    for (let i = 0; i < 2; i++) {
      blurMat.uniforms.t.value = P.rtA.texture; blurMat.uniforms.dir.value.set(spread * (i + 1) / bw, 0); pass(blurMat, P.rtB);
      blurMat.uniforms.t.value = P.rtB.texture; blurMat.uniforms.dir.value.set(0, spread * (i + 1) / bh); pass(blurMat, P.rtA);
    }
    U.tS.value = P.rt.texture; U.tB.value = P.rtA.texture; U.uTime.value = G.time;
    pass(compMat, null);
  };
})();
