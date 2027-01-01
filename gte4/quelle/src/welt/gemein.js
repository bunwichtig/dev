// Gemeinsame Uniforms und Shader-Teile: Schnee, Wolkenschatten, Luftperspektive. Alles in Metern, y nach oben.
import * as THREE from 'three';
export const U = { zeit: { value: 0 }, schnee: { value: 0 }, nass: { value: 0 }, laub: { value: 0 }, kahl: { value: 0 }, fruehling: { value: 0 }, sonne: { value: new THREE.Vector3(0, 1, 0) }, sonnenfarbe: { value: new THREE.Color(1, 1, 1) }, dunst: { value: new THREE.Color(.7, .75, .8) }, nachtW: { value: 0 }, rauT: { value: null }, dunstD: { value: .0016 }, zoomD: { value: 70 }, wolken: { value: .5 }, licht: { value: 0 }, wind: { value: 1 }, fokus: { value: new THREE.Vector3() }, trocken: { value: 0 }, frei: { value: new THREE.Vector4(0, 0, 0, 0) }, oben: { value: new THREE.Vector3(0, 0, 1) } }; // oben: Draufsicht an, Blickrichtung als Sinus und Kosinus
// Sparstufe der Grafik: 0 volle Shader (Mittel, Hoch), 1 sparsam (Niedrig), 2 so wenig wie möglich (Sehr niedrig). Vor dem Bau der Materialien setzen.
export let SPAR = 0;
export let RAUSCH = `
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ra(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,r=0.;for(int i=0;i<4;i++){r+=a*ra(p);p=p*2.03+17.1;a*=.5;}return r;}`;
const kopf = () => `uniform float zeit,schnee,nass,laub,kahl,fruehling,wolken,licht,wind,dunstD,zoomD,trocken;uniform vec3 sonne,sonnenfarbe,dunst,fokus;uniform vec4 frei;uniform vec3 oben;varying vec3 vW;` + RAUSCH + `
float wolkenschatten(vec2 p){float w=fb((p+sonne.xz/max(.25,sonne.y)*60.)*.0075+vec2(zeit*.006,zeit*.0035));return 1.-wolken*.62*smoothstep(.42,.66,w);}`;
export let KOPF = kopf();
// Rauschen aus einer Textur statt gerechnet: r = ra, g = fb, 64 Einheiten je Kachel. Ein Zugriff statt bis zu 16 Streuwerten je Bildpunkt.
function rauschbild() {
  const n = 512, D = new Uint8Array(n * n * 4), h = (x, y, k) => { let v = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(k + 1, 1274126177); v = Math.imul(v ^ v >>> 13, 1274126177); return ((v ^ v >>> 16) >>> 0) / 4294967296; };
  const wert = (x, y, p, k) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); const a = i % p, b = (i + 1) % p, c = j % p, d = (j + 1) % p; return (h(a, c, k) * (1 - u) + h(b, c, k) * u) * (1 - v) + (h(a, d, k) * (1 - u) + h(b, d, k) * u) * v; };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = i / 8, y = j / 8, r = wert(x, y, 64, 0), q = (i + j * n) * 4; D[q] = r * 255; D[q + 1] = (r * .5 + wert(x * 2, y * 2, 128, 1) * .25 + wert(x * 4, y * 4, 256, 2) * .125 + wert(x * 8 + .5, y * 8 + .5, 512, 3) * .0625) * 255; D[q + 3] = 255; }
  const t = new THREE.DataTexture(D, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapNearestFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
// Für die Sparstufen wird das Bild ohne Nachbearbeitung direkt gezeichnet, Belichtung und Farbstimmung stecken dann im Material
const DIREKT = `uniform float nachtW;vec3 CustomToneMapping(vec3 v){v*=toneMappingExposure*.92;const mat3 i=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),o=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);v=i*v;v=clamp(o*((v*(v+.0245786)-.000090537)/(v*(.983729*v+.4329510)+.238081)),0.,1.);float l=dot(v,vec3(.2126,.7152,.0722));v=mix(vec3(l),v,.96-nachtW*.3);v=mix(v,v*vec3(1.03,1.,.95)+vec3(0.,.002,.008),.7);v=pow(v,vec3(1./2.2));return mix(v,v*v*(3.-2.*v),.18);}`;
export function sparen(s) {
  SPAR = s; if (!s) return; U.rauT.value = rauschbild();
  RAUSCH = `\nuniform sampler2D rauT;float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}\nfloat ra(vec2 p){return texture2D(rauT,p*.015625).r;}\nfloat fb(vec2 p){return texture2D(rauT,p*.015625).g;}`; KOPF = kopf();
  const C = THREE.ShaderChunk, tausch = (k, a, b) => { if (!C[k].includes(a)) throw new Error('three geändert: ' + k); C[k] = C[k].replace(a, b); };
  tausch('tonemapping_pars_fragment', 'vec3 CustomToneMapping( vec3 color ) { return color; }', DIREKT);
  tausch('shadowmap_pars_fragment', 'shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );', '{vec2 q=shadowCoord.xy*shadowMapSize-.5,f=fract(q);q=(floor(q)+.5)/shadowMapSize;vec2 e=vec2(1.,0.)/shadowMapSize.x;shadow=mix(mix(texture2DCompare(shadowMap,q,shadowCoord.z),texture2DCompare(shadowMap,q+e.xy,shadowCoord.z),f.x),mix(texture2DCompare(shadowMap,q+e.yx,shadowCoord.z),texture2DCompare(shadowMap,q+e.xx,shadowCoord.z),f.x),f.y);}');
}
const DUNST = `{vec3 vr=vW-cameraPosition;float d=length(vr);vr/=d;float ho=exp(-max(0.,vW.y)*.018);float dw=min(d,min(zoomD,55.))*min(1.,90./zoomD)+max(0.,d-zoomD)*min(1.,70./zoomD);float f=1.-exp(-pow(dw*dunstD*(.55+.45*ho),1.25));float so=pow(max(dot(vr,sonne),0.),6.);gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(dunst,dunst*.6+sonnenfarbe*.55,so*.7),clamp(f,0.,.94));if(!(dot(gl_FragColor.rgb,vec3(1.))<900.))gl_FragColor.rgb=vec3(.1);gl_FragColor.rgb=max(gl_FragColor.rgb,0.);}`;
export function flicke(m, o = {}) { // hängt Shader-Teile in ein three-Material ein
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, o.uniforms || {}); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + KOPF + (o.vk || '')).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (o.v || '')).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + (o.vn || ''));
    s.vertexShader = s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n{vec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nvW=(modelMatrix*wq).xyz;}' + (o.vp || ''));
    let f = s.fragmentShader.replace('#include <common>', '#include <common>\n' + KOPF + (o.fk || '')); if (o.farbe) f = f.replace('#include <map_fragment>', o.farbe); if (o.rau) f = f.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + o.rau); if (o.normal) f = f.replace('#include <normal_fragment_maps>', o.normal); if (o.leucht) f = f.replace('#include <emissivemap_fragment>', o.leucht);
    // Wolken nehmen nur dem Sonnenlicht etwas weg
    f = f.replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace(/directLight\.color \*= \( directLight\.visible/g, 'directLight.color*=wolkenschatten(vW.xz);directLight.color *= ( directLight.visible')).replace('#include <fog_fragment>', '').replace('#include <opaque_fragment>', '#include <opaque_fragment>\n' + DUNST + (o.ende || '')); s.fragmentShader = f;
  }; m.customProgramCacheKey = () => o.key || 'x'; return m;
}
export async function stapel(namen, gr, linear, aniso, melde) { // Bilder als Texturstapel, klein gerechnet für schwache Geräte
  const pack = async n => { const b = await createImageBitmap(await (await fetch(n)).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); melde?.(); return b; }, L = SPAR ? [await pack(namen[0])] : await Promise.all(namen.map(pack)); const w = Math.round(L[0].width * gr), h = Math.round(L[0].height * gr), D = new Uint8Array(w * h * 4 * namen.length), c = new OffscreenCanvas(w, h), x = c.getContext('2d', { willReadFrequently: true });
  const mal = (b, i) => { x.clearRect(0, 0, w, h); x.globalCompositeOperation = 'copy'; x.translate(0, h); x.scale(1, -1); x.drawImage(b, 0, 0, w, h); x.setTransform(1, 0, 0, 1, 0, 0); D.set(x.getImageData(0, 0, w, h).data, i * w * h * 4); b.close(); }; L.forEach(mal); if (SPAR) for (let i = 1; i < namen.length; i++) mal(await pack(namen[i]), i); // schwache Geräte: nie alle großen Bilder zugleich im Speicher
  const t = new THREE.DataArrayTexture(D, w, h, namen.length); t.format = THREE.RGBAFormat; t.colorSpace = linear ? THREE.NoColorSpace : THREE.SRGBColorSpace; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.anisotropy = aniso; t.needsUpdate = true; return t;
}
