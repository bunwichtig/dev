// Gemeinsame Uniforms und Shader-Teile: Schnee, Wolkenschatten, Luftperspektive. Alles in Metern, y nach oben.
import * as THREE from 'three';
export const U = { zeit: { value: 0 }, schnee: { value: 0 }, nass: { value: 0 }, laub: { value: 0 }, kahl: { value: 0 }, fruehling: { value: 0 }, sonne: { value: new THREE.Vector3(0, 1, 0) }, sonnenfarbe: { value: new THREE.Color(1, 1, 1) }, dunst: { value: new THREE.Color(.7, .75, .8) }, dunstD: { value: .0016 }, zoomD: { value: 70 }, wolken: { value: .5 }, licht: { value: 0 }, wind: { value: 1 }, fokus: { value: new THREE.Vector3() }, trocken: { value: 0 }, frei: { value: new THREE.Vector4(0, 0, 0, 0) }, oben: { value: new THREE.Vector3(0, 0, 1) } }; // oben: Draufsicht an, Blickrichtung als Sinus und Kosinus
export const RAUSCH = `
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ra(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,r=0.;for(int i=0;i<4;i++){r+=a*ra(p);p=p*2.03+17.1;a*=.5;}return r;}`;
export const KOPF = `uniform float zeit,schnee,nass,laub,kahl,fruehling,wolken,licht,wind,dunstD,zoomD,trocken;uniform vec3 sonne,sonnenfarbe,dunst,fokus;uniform vec4 frei;uniform vec3 oben;varying vec3 vW;` + RAUSCH + `
float wolkenschatten(vec2 p){float w=fb((p+sonne.xz/max(.25,sonne.y)*60.)*.0075+vec2(zeit*.006,zeit*.0035));return 1.-wolken*.62*smoothstep(.42,.66,w);}`;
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
  const L = await Promise.all(namen.map(async n => { const b = await createImageBitmap(await (await fetch(n)).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); melde?.(); return b; })); const w = Math.round(L[0].width * gr), h = Math.round(L[0].height * gr), D = new Uint8Array(w * h * 4 * L.length), c = new OffscreenCanvas(w, h), x = c.getContext('2d', { willReadFrequently: true });
  L.forEach((b, i) => { x.clearRect(0, 0, w, h); x.globalCompositeOperation = 'copy'; x.translate(0, h); x.scale(1, -1); x.drawImage(b, 0, 0, w, h); x.setTransform(1, 0, 0, 1, 0, 0); D.set(x.getImageData(0, 0, w, h).data, i * w * h * 4); b.close(); });
  const t = new THREE.DataArrayTexture(D, w, h, L.length); t.format = THREE.RGBAFormat; t.colorSpace = linear ? THREE.NoColorSpace : THREE.SRGBColorSpace; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.anisotropy = aniso; t.needsUpdate = true; return t;
}
