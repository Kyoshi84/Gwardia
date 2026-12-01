// ============================================================================
// FOG: replaces three.js fog chunks with animated height fog + light in-scattering.
// Every built-in material gets these uniforms through Material.onBeforeCompile.
// - density varies with height (ground fog) and with drifting 3D noise (wisps)
// - forward scattering toward the sun/moon (glow through trees)
// - analytic in-scattering around two point lights (lantern + torch halos)
// ============================================================================
G.fogU = {
  fogTime: { value: 0 },
  fogP: { value: new THREE.Vector4(2.0, 0.6, 0.4, 0.0) },     // groundMul, heightFalloff, noiseAmt, baseHeight
  fogP2: { value: new THREE.Vector4(0.0, 1.0, 0.0, 0.0) },    // scatter strength, maxFog, green swirl, unused
  fogSunDir: { value: new V3(0, 0.2, 1).normalize() },
  fogSunCol: { value: new C3(0, 0, 0) },
  fogL0p: { value: new V3(0, -100, 0) }, fogL0c: { value: new C3(0, 0, 0) },
  fogL1p: { value: new V3(0, -100, 0) }, fogL1c: { value: new C3(0, 0, 0) },
};

THREE.ShaderChunk.fog_pars_vertex = `
#ifdef USE_FOG
  varying float fogDepth;
  varying vec3 vFogWP;
#endif`;
THREE.ShaderChunk.fog_vertex = `
#ifdef USE_FOG
  fogDepth = - mvPosition.z;
  vFogWP = (mvPosition.xyz - viewMatrix[3].xyz) * mat3(viewMatrix);
#endif`;
THREE.ShaderChunk.fog_pars_fragment = `
#ifdef USE_FOG
  uniform vec3 fogColor;
  varying float fogDepth;
  varying vec3 vFogWP;
  uniform float fogDensity;
  uniform float fogNear; uniform float fogFar;
  uniform float fogTime;
  uniform vec4 fogP; uniform vec4 fogP2;
  uniform vec3 fogSunDir; uniform vec3 fogSunCol;
  uniform vec3 fogL0p; uniform vec3 fogL0c; uniform vec3 fogL1p; uniform vec3 fogL1c;
  float fgH(vec3 p){ return fract(sin(dot(p, vec3(127.1,311.7,74.7)))*43758.5453); }
  float fgN(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
    return mix(mix(mix(fgH(i),fgH(i+vec3(1,0,0)),f.x), mix(fgH(i+vec3(0,1,0)),fgH(i+vec3(1,1,0)),f.x), f.y),
               mix(mix(fgH(i+vec3(0,0,1)),fgH(i+vec3(1,0,1)),f.x), mix(fgH(i+vec3(0,1,1)),fgH(i+vec3(1,1,1)),f.x), f.y), f.z); }
  float fgScat(vec3 ro, vec3 rd, float L, vec3 lp){
    vec3 q = lp - ro; float b = dot(rd, q); float h2 = max(dot(q,q) - b*b, 0.05); float h = sqrt(h2);
    return (atan((L - b)/h) - atan(-b/h)) / h;
  }
#endif`;
THREE.ShaderChunk.fog_fragment = `
#ifdef USE_FOG
  {
    vec3 fro = cameraPosition; vec3 fdv = vFogWP - fro; float fL = length(fdv); vec3 frd = fdv / max(fL, 1e-4);
    vec3 np = vFogWP * 0.11 + vec3(fogTime*0.06, -fogTime*0.015, fogTime*0.045);
    float fn = fgN(np) * 0.62 + fgN(np * 2.7 + vec3(-fogTime*0.09, 0.0, 0.0)) * 0.38;
    float hy = mix(vFogWP.y, fro.y, 0.4) - fogP.w;
    float hd = exp(-max(hy, 0.0) * fogP.y);
    float dens = fogDensity * (1.0 + fogP.x * hd) * mix(1.0, 0.3 + 1.4 * fn, fogP.z);
    float fogFactor = min(1.0 - exp(-dens * dens * fL * fL), fogP2.y);
    float mie = pow(max(dot(frd, fogSunDir), 0.0), 7.0);
    vec3 fcol = fogColor + fogSunCol * mie;
    fcol += vec3(-0.004, 0.012, 0.004) * fogP2.z * fn;
    vec3 ins = fogL0c * fgScat(fro, frd, fL, fogL0p) + fogL1c * fgScat(fro, frd, fL, fogL1p);
    ins = min(ins, vec3(2.0));
    gl_FragColor.rgb = mix(gl_FragColor.rgb, fcol, fogFactor) + ins * fogP2.x * (0.35 + 0.65 * fn);
  }
#endif`;

G.fogInject = function (shader) { Object.assign(shader.uniforms, G.fogU); };
THREE.Material.prototype.onBeforeCompile = function (shader) { G.fogInject(shader); };

// scene fog object (FogExp2 – density is driven by the environment module)
G.scene.fog = new THREE.FogExp2(0x445049, 0.02);
G.onUpdate((dt) => { G.fogU.fogTime.value += dt; }, -50);
