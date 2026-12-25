/** What is outside each window: six weathers, and nothing. One shader; the way you look through the window decides what you see. */
import * as THREE from 'three';
import { TIME } from '../../gfx/fx.ts';
import { WEATHERS, type Weather } from '../../puzzles/weather.ts';

const VS = /* glsl */ `varying vec3 wp; varying vec2 lp; void main(){ lp = position.xy; vec4 q = modelMatrix*vec4(position,1.); wp = q.xyz; gl_Position = projectionMatrix*viewMatrix*q; }`;
const FS = /* glsl */ `varying vec3 wp; varying vec2 lp; uniform float t, side, dim, ice; uniform int kind;
float h(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*n(p); p=p*2.03+7.1; a*=.5; } return s; }
float hill(float x, float f, float k){ return n(vec2(x*f,k))*.6+n(vec2(x*f*2.3,k+4.))*.3+n(vec2(x*f*6.,k+9.))*.1; }
// a line of trees: fir (point=1) or round
float trees(vec2 s, float f, float base, float tall, float point, float k, float bend){ float x = s.x*f; float a = 0.; for(int j=-1;j<=1;j++){ float i = floor(x)+float(j); float r = h(vec2(i,k)); float cx = i+.5+(r-.5)*.7; float ht = tall*(.55+.6*h(vec2(i,k+3.))); float y = (s.y-base)/ht; if(y<0.||y>1.) continue; float d = abs(x-cx-bend*y*y); float w = point>.5 ? (1.-y)*.42*(.75+.25*fract(y*7.)) : .5*sqrt(max(0.,1.-pow((y-.62)/.4,2.)))*(.8+.35*n(vec2(x*9.,y*14.+k))); if(point<.5) w = max(w, .035*step(y,.5)); a = max(a, smoothstep(w,w-.06,d)); } return a; }
vec3 rain(vec2 s){ float c = fbm(s*vec2(1.3,2.6)+vec2(t*.03,0.)); vec3 v = mix(vec3(.045,.06,.075), vec3(.20,.25,.29), c)*(.7+s.y*.5);
  float r1 = hill(s.x,1.4,1.)*.22-.06, r2 = hill(s.x,2.6,7.)*.16-.13; v = mix(v, vec3(.05,.068,.07), smoothstep(.01,-.01,s.y-r1)); v = mix(v, vec3(.022,.032,.028), smoothstep(.008,-.008,s.y-r2));
  // the wet roofs of a small town, three rows of them down the hill, with a lamp in most of the houses
  for(int i=0;i<3;i++){ float k = float(i); float x = s.x*(17.-k*3.5)+k*.37; float id = floor(x)+31.+k*57.; float fx = fract(x)-.5; float eave = -.10-k*.115+.045*h(vec2(id,2.7)); float a = s.y-eave-max(0.,.034-abs(fx)*.075)*(1.+k*.3); float house = smoothstep(.004,-.004,a)*step(.1,h(vec2(id,5.3))); float tiles = step(0.,s.y-eave+.006);
    v = mix(v, mix(vec3(.018,.024,.028), vec3(.040,.052,.062)*(.8+.5*h(vec2(id,9.1)))+vec3(.05,.06,.07)*smoothstep(-.01,0.,a), tiles), house); float w = h(vec2(id,4.4))>.5 ? .17 : -.17; v += vec3(1.6,.80,.26)*step(.38,h(vec2(id,8.6)))*house*smoothstep(.085,.06,abs(fx-w))*smoothstep(.015,.011,abs(s.y-eave+.038)); }
  for(int i=0;i<3;i++){ float k = float(i); vec2 q = vec2(s.x*(26.+k*17.)+s.y*3., s.y*(1.7+k*.6)+t*(3.6+k)); float d = h(floor(q)+k*31.); vec2 f = fract(q); v += vec3(.16,.2,.23)*step(.80,d)*smoothstep(.16,.0,abs(f.x-.5))*smoothstep(0.,.5,f.y)*smoothstep(1.,.7,f.y)*(.7-k*.18); } return v; }
vec3 snow(vec2 s){ vec3 v = mix(vec3(.50,.52,.72), vec3(.10,.15,.34), smoothstep(-.05,.9,s.y)); v += vec3(.45,.22,.25)*exp(-abs(s.y-.02)*7.);
  float r1 = hill(s.x,1.1,3.)*.3-.02; v = mix(v, vec3(.33,.39,.58)*(.8+.4*n(s*vec2(9.,30.))), smoothstep(.01,-.01,s.y-r1)); float g = trees(s,6.,-.05,.22,1.,2.,0.); v = mix(v, vec3(.055,.085,.13), g); float r2 = hill(s.x,1.7,9.)*.12-.10; float gr = smoothstep(.006,-.006,s.y-r2);
  v = mix(v, mix(vec3(.62,.68,.88), vec3(.30,.38,.62), smoothstep(0.,-.6,s.y)), gr); float g2 = trees(s+vec2(3.1,0.),2.6,-.16,.52,1.,6.,0.); v = mix(v, vec3(.03,.05,.08), g2); v = mix(v, vec3(.62,.70,.92), g2*smoothstep(.30,.72,fbm(s*vec2(26.,20.)))*.42);
  for(int i=0;i<4;i++){ float k = float(i); vec2 q = s*(5.+k*4.5)+vec2(sin(t*.5+k*2.)*.5+t*.12, t*(.55+k*.12)); vec2 id = floor(q); float r = h(id+k*17.); vec2 f = fract(q)-.5-(vec2(r,h(id+3.))-.5)*.6; v += vec3(.95,1.,1.15)*smoothstep(.13,.02,length(f))*step(.45,r)*(1.-k*.15); } return v*1.15; }
vec3 noon(vec2 s){ vec3 v = mix(vec3(2.3,2.5,2.6), vec3(.45,1.0,2.3), smoothstep(-.02,.8,s.y)); float c = smoothstep(.52,.75,fbm(s*vec2(1.5,3.2)+vec2(t*.01,2.))); v = mix(v, vec3(3.4,3.3,3.1), c*.85*smoothstep(.02,.2,s.y)); vec2 su = s-vec2(-.35,.95); v += vec3(9.,7.6,5.)*exp(-length(su)*7.)+vec3(24.,21.,16.)*smoothstep(.09,.075,length(su));
  float r1 = hill(s.x,1.2,5.)*.16; v = mix(v, vec3(.55,.85,.75), smoothstep(.01,-.01,s.y-r1+.02)); float r2 = .02+hill(s.x,.9,2.)*.05; float w = n(vec2(s.x*50./(abs(s.y-.1)+.35)+sin(t*.8+s.x*5.)*.5, 14./(abs(s.y-.12)+.06))); vec3 wheat = mix(vec3(1.5,.92,.25), vec3(2.9,2.0,.72), w)*(.8+.35*sin(t*.9-s.x*7.+3./(abs(s.y-.12)+.1))); v = mix(v, wheat, smoothstep(.006,-.006,s.y-r2)); float g = trees(s+vec2(.23,0.),1.6,-.03,.4,0.,4.,0.)*step(.55,h(vec2(floor(s.x*1.6+.37),1.))); v = mix(v, vec3(.13,.24,.07)*(.7+2.*fbm(s*22.)*smoothstep(-.05,.35,s.y)), g); return v*.62; }
vec3 gale(vec2 s){ float c = fbm(vec2(s.x*1.2-t*.35, s.y*3.2)); float c2 = fbm(vec2(s.x*2.6-t*.6, s.y*6.)); vec3 v = mix(vec3(.30,.16,.10), vec3(1.7,.95,.42), c*c2*2.2+.12)*(.75+.5*exp(-abs(s.y-.05)*3.)); float r1 = hill(s.x,1.3,8.)*.24-.03; v = mix(v, vec3(.20,.10,.06), smoothstep(.01,-.01,s.y-r1));
  float b = .28+.12*sin(t*2.1)+.08*sin(t*5.3); float g = trees(s,2.4,-.1,.5,0.,3.,-b*1.2); v = mix(v, mix(vec3(.16,.05,.015), vec3(.72,.27,.05), smoothstep(.3,.7,fbm(s*vec2(20.,24.)+vec2(sin(t*3.)*.2,0.)))), g); float r2 = hill(s.x,2.,4.)*.1-.12; v = mix(v, vec3(.12,.075,.03)*(.6+.9*fbm(vec2(s.x*34.+t*1.5,s.y*9.))), smoothstep(.006,-.006,s.y-r2));
  for(int i=0;i<4;i++){ float k = float(i); vec2 q = s*(3.6+k*2.6)+vec2(-t*(-2.6-k*.5)*-1., sin(t*1.3+k+s.x*3.)*.35+t*.35); vec2 id = floor(q); float r = h(id+k*13.); vec2 f = fract(q)-.5-(vec2(h(id+9.),r)-.5)*.5; float a = t*5.*(r-.3)+r*6.; f = mat2(cos(a),-sin(a),sin(a),cos(a))*f; v = mix(v, mix(vec3(1.5,.45,.06),vec3(1.7,1.0,.15),r), smoothstep(.02,-.02,length(f*vec2(1.,2.4+sin(a*1.7)))-.12)*step(.55,r)); } return v; }
vec3 tide(vec2 s){ float c = fbm(s*vec2(1.,2.4)+vec2(t*.012,5.)); vec3 v = mix(vec3(.012,.028,.055), vec3(.05,.10,.15), c); vec2 m = s-vec2(.12,.46); float st = step(.975,h(floor(s*60.)))*smoothstep(.22,.05,length(fract(s*60.)-.5))*smoothstep(.55,.35,c)*2.; v += st*.5; v += vec3(.35,.5,.6)*exp(-length(m)*4.)+vec3(2.6,2.7,2.5)*smoothstep(.105,.098,length(m))*(.75+.25*n(m*30.));
  float lvl = -.02; if(s.y<lvl){ float d = 1./(lvl-s.y+.03); float w = n(vec2(s.x*d*.9, d*1.6+t*.5))*.6+n(vec2(s.x*d*2.3+t*.2, d*3.4-t*.8))*.4; v = mix(vec3(.006,.03,.04), vec3(.03,.13,.14), w); v += vec3(1.3,1.45,1.3)*pow(w,3.)*exp(-abs(s.x-.12)*(5.-d*.05))*1.5; float sw = sin(d*2.4-t*1.1+n(vec2(s.x*3.,2.))*2.); v += vec3(.18,.3,.3)*smoothstep(.93,1.,sw)*n(vec2(s.x*d*3.,t))*smoothstep(1.,6.,d)*.8;
    if(ice>.01){ float cr = min(abs(n(vec2(s.x*d*1.1,d*1.3))-.5), abs(n(vec2(s.x*d*2.7+5.,d*2.9))-.5)); vec3 f = mix(vec3(.09,.20,.24), vec3(.34,.45,.55), smoothstep(.45,.65,fbm(vec2(s.x*d*.8,d*.9)))); f += vec3(.35,.45,.45)*smoothstep(.03,.0,cr); f += vec3(.9,.95,.9)*exp(-abs(s.x-.12)*7.)*.5; v = mix(v, f*.8, ice); } }
  // far out, a post with a lamp on it
  vec2 q = (s-vec2(-.03,-.10))*.62; v = mix(v, vec3(.01), smoothstep(.0045,.003,abs(q.x))*step(-.03,q.y)*step(q.y,.05)); v += vec3(1.8,1.9,1.8)*smoothstep(.0035,.001,length(q-vec2(-.006,.022)))*(.6+.4*sin(t*2.)); vec2 l = q-vec2(.012,.052); v += vec3(3.2,1.7,.6)*smoothstep(.009,.004,length(l))+vec3(.6,.28,.08)*exp(-length(l)*26.)*(.9+.1*sin(t*7.)); return v*1.25; }
vec3 spring(vec2 s){ vec3 v = mix(vec3(1.5,1.55,1.2), vec3(.62,1.05,1.35), smoothstep(-.02,.8,s.y)); v = mix(v, vec3(2.1,2.0,1.8), smoothstep(.5,.8,fbm(s*vec2(1.8,3.5)+vec2(t*.012,9.)))*.7); float r1 = hill(s.x,1.3,6.)*.2-.02; v = mix(v, vec3(.55,.85,.42), smoothstep(.01,-.01,s.y-r1)); float g = trees(s,3.1,-.08,.36,0.,8.,.05*sin(t)); float b = fbm(s*22.+vec2(sin(t*.7)*.1,0.)); v = mix(v, mix(vec3(.45,.36,.28), vec3(2.0,1.36,1.52), smoothstep(.28,.60,b)), g*smoothstep(-.02,.05,s.y+.02)); v = mix(v, vec3(.11,.07,.05), g*smoothstep(.05,-.0,s.y));
  float r2 = hill(s.x,1.5,3.)*.06-.09; vec3 grass = mix(vec3(.14,.34,.07), vec3(.5,.80,.22), smoothstep(.25,.75,fbm(vec2(s.x*40.,s.y*13.)))); vec2 fl = vec2(s.x*30.,s.y*46.); grass += step(.86,h(floor(fl)))*smoothstep(.30,.18,length(fract(fl)-.5))*vec3(1.4,1.3,.8); v = mix(v, grass, smoothstep(.006,-.006,s.y-r2));
  for(int i=0;i<3;i++){ float k = float(i); vec2 q = s*(6.+k*4.)+vec2(sin(t*.6+k)*.8-t*.2, t*.38); vec2 id = floor(q); float r = h(id+k*11.); vec2 f = fract(q)-.5-(vec2(h(id+2.),r)-.5)*.6; v = mix(v, vec3(2.4,1.8,1.95), smoothstep(.09,.05,length(f*vec2(1.,1.7)))*step(.72,r)); } return v; }
void main(){ vec3 d = normalize(wp-cameraPosition); float o = max(d.x*side,.03); vec2 s = vec2(atan(d.z*side,o)*1.15, d.y/length(d.xz)*1.05);
  vec3 c; if(kind==0) c = rain(s); else if(kind==1) c = snow(s); else if(kind==2) c = noon(s); else if(kind==3) c = gale(s); else if(kind==4) c = tide(s); else if(kind==5) c = spring(s); else c = vec3(.030,.033,.036)*(.85+.3*fbm(s*1.5+t*.02));
  gl_FragColor = vec4(c*dim,1.); }`;
export type Sky = THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
export function sky(w: number, h: number, side: number): Sky {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: { t: TIME, side: { value: side }, kind: { value: 6 }, dim: { value: 1 }, ice: { value: 0 } } }));
  m.name = 'sky';
  return m;
}
export const setSky = (m: Sky, w: Weather | null) => { m.material.uniforms.kind.value = w ? WEATHERS.indexOf(w) : 6; };
/** Wet streaks, frost, or nothing: what the weather leaves on its own glass. */
export function paneOf(w: number, h: number): THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial> {
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({
    vertexShader: `varying vec2 lp; varying vec3 vn, vv; void main(){ lp = position.xy; vec4 q = modelViewMatrix*vec4(position,1.); vv = -q.xyz; vn = normalMatrix*normal; gl_Position = projectionMatrix*q; }`,
    fragmentShader: /* glsl */ `varying vec2 lp; varying vec3 vn, vv; uniform float t; uniform int kind;
float h(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){ float fr = pow(1.-abs(dot(normalize(vn),normalize(vv))),3.); vec3 c = vec3(.10,.12,.13)*fr; float a = .05+.3*fr;
  if(kind==0){ for(int i=0;i<2;i++){ float k=float(i); vec2 p = lp*(13.+k*15.); float col = floor(p.x); p.y += t*(.9-k*.5)*(.4+.6*h(vec2(col,3.)))+h(vec2(col,9.))*20.; vec2 id=floor(p), f=fract(p)-.5; float r=h(id+.5); vec2 q = f-vec2((r-.5)*.6,0.); q.y*=.7; float d = smoothstep(.17*r+.05,.03,length(q))*step(.45,r); d += smoothstep(.05,.0,abs(q.x))*step(0.,f.y)*(.5-f.y)*step(.45,r)*.7; c += vec3(.22,.27,.3)*d*(.4+max(q.y,0.)*5.); a += d*.35; } }
  if(kind==1){ vec2 e = abs(lp)/vec2(.32,.47); float edge = max(e.x,e.y); float f = n(lp*26.)*.5+n(lp*70.)*.3+n(lp*170.)*.2; float fz = smoothstep(.45,1.25,edge*.9+f*.65); c += vec3(.65,.75,.95)*fz*(.5+f); a += fz*.75; }
  gl_FragColor = vec4(c, clamp(a,0.,.95)); }`,
    uniforms: { t: TIME, kind: { value: 6 } }, transparent: true, depthWrite: false,
  }));
}
