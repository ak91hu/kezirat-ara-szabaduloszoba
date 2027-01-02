// Az időjárás: felhős esti ég, hulló eső, fölfröccsenő cseppek, nedves kinti felületek és az ablaküvegen ülő, lefutó vízcseppek.
import * as THREE from 'three';
export const esoU = { ido: { value: 0 } }; export const esoIdo = t => { esoU.ido.value = t; };
const V = (x, y, z) => new THREE.Vector3(x, y, z), S = x => x < 0 ? `(${x.toFixed(4)})` : x.toFixed(4);
// A két kilátás: a szemközti házsor lapja (melyik z, milyen széles, hol a közepe, a kép alja, magassága), a lámpák és a falak felőli irány.
export const UTCA = { z: 19.5, sz: 39.1, koz: 2, also: 0.124, m: 22, y0: 0, ir: 1, feny: 0.5, szort: 1, egtol: 0.9, lampak: [V(13.68, 3.6, 18.2), V(-10.2, 3.6, 18.2), V(-1.05, 3.68, 8.55), V(15.5, 3.68, 8.55)] };
export const UDVAR = { z: -21, sz: 34, koz: 2, also: 0, m: 19.125, y0: -0.4, ir: -1, feny: 0.42, szort: 5.5, egtol: 0.966, lampak: [V(-5.7, 3.7, -20.2), V(3.3, 3.7, -20.2), V(10.8, 3.9, -20.2), V(4.9, 6.9, -5.5)] };

const ZAJ = `float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}vec2 h2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
  float zj(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
  float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*zj(p);p=p*2.03+17.1;a*=.5;}return s;}`;
// Esőfelhős ég: fölfelé sötétebb, a házak fölött a város fénye sárgítja, a felhők lassan úsznak.
const EG = `vec3 eg(vec3 d){vec2 p=d.xz/(abs(d.y)+.22);float f=fb(p*1.1+vec2(ido*.006,ido*.0025)),g=fb(p*2.7-vec2(ido*.004,0.)+f);float m=smoothstep(.28,.78,f*.7+g*.35),e=exp(-max(d.y,0.)*2.6);return mix(vec3(.0052,.0078,.0155),vec3(.021,.021,.026),m)*(.75+.5*e)+vec3(.03,.017,.0075)*e*(.35+.65*m);}`;
// Amit a megadott pontból a megadott irányban kint látni: a házsor képe, fölötte az ég, alatta a nedves föld.
const TUL = k => `uniform sampler2D haz;vec3 tuloldal(vec3 o,vec3 d,float lod){float t=(${S(k.z)}-o.z)/(abs(d.z)<.02?.02*${S(k.ir)}:d.z);if(t<0.)return eg(d);vec3 p=o+d*t;
  float x=${k.ir > 0 ? '.5-' : '.5+'}(p.x-${S(k.koz)})/${S(k.sz)},y=${S(k.also)}+(p.y-${S(k.y0)})/${S(k.m)};x=1.-abs(1.-mod(x,2.));if(p.y<0.){vec3 f=vec3(.010,.011,.014);for(int i=0;i<4;i++){vec3 q=o+d*(-o.y/min(d.y,-.01))-L[i];f+=vec3(1.,.6,.26)*.9/(dot(q,q)*.35+4.);}return f;}
  vec3 c=textureLod(haz,vec2(x,min(y,.995)),lod).rgb*${S(k.feny)};return mix(c,eg(d),smoothstep(${S(k.egtol)},${S(k.egtol + 0.03)},y));}`;

// Szemközti házsor: a kép fölött a valódi ég, és az eső párája, ami a lámpáknál fölfénylik.
export function hazsor(haz, k) {
  return new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...esoU, haz: { value: haz }, L: { value: k.lampak }, T: { value: new THREE.Matrix4() } }, vertexShader: 'varying vec2 v;varying vec3 w,c;uniform mat4 T;void main(){v=uv;vec4 q=modelMatrix*vec4(position,1.);w=(T*q).xyz;c=(T*vec4(cameraPosition,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
    fragmentShader: `varying vec2 v;varying vec3 w,c;uniform float ido;uniform vec3 L[4];uniform sampler2D haz;${ZAJ}${EG}
    void main(){vec3 d=normalize(w-c),a=vec3(0.);float y=${S(k.also)}+(w.y-${S(k.y0)})/${S(k.m)};if(y<1.){a=texture2D(haz,v).rgb;float s=smoothstep(.02,.035,a.b-a.r*1.3)*step(${S(k.egtol)},y);a=mix(a*${S(k.feny)}*(.9+.1*smoothstep(0.,.5,y)),eg(d),s);}else a=eg(d);
    float p=0.;for(int i=0;i<4;i++){vec3 q=L[i]-c;float t=clamp(dot(q,d),0.,distance(w,c));p+=1./(1.+dot(c+d*t-L[i],c+d*t-L[i])*1.4);}a=mix(a,vec3(.030,.027,.027),.10*step(y,1.))+vec3(1.,.62,.3)*p*.020;gl_FragColor=vec4(min(max(a,0.),3.),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` });
}
// Nedves kinti felület (kövezet, tető, fal, bádog): a négy lámpa és az ég világítja, a víz a házsort tükrözi, a fekvő részeken esőkarikák futnak szét.
export function nedves({ szin, nor, haz, k, lep = 2.6, viz = 1, arny = 0xffffff, T }) {
  for (const t of [szin, nor]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; }
  return new THREE.ShaderMaterial({ side: THREE.FrontSide, uniforms: { ...esoU, k: { value: szin }, nr: { value: nor }, haz: { value: haz }, L: { value: k.lampak }, T: { value: T || new THREE.Matrix4() }, ar: { value: new THREE.Color(arny) } },
    vertexShader: 'varying vec3 w,c,n;uniform mat4 T;void main(){vec4 q=modelMatrix*vec4(position,1.);w=(T*q).xyz;c=(T*vec4(cameraPosition,1.)).xyz;n=normalize(mat3(T)*mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*q;}',
    fragmentShader: `varying vec3 w,c,n;uniform float ido;uniform sampler2D k,nr;uniform vec3 ar;uniform vec3 L[4];${ZAJ}${EG}${TUL(k)}
    vec2 karika(vec2 p){vec2 s=vec2(0.);for(int q=0;q<2;q++){vec2 u=p*(q==0?3.1:4.7)+float(q)*9.7,i=floor(u);float T0=ido*(1.1+.3*float(q))+h1(i+3.)*7.,m=floor(T0),t=fract(T0);vec2 e=fract(u)-.25-.5*h2(i+m*1.7);float r=length(e),R=t*.36;s+=e/max(r,.01)*sin((r-R)*75.)*exp(-pow((r-R)*17.,2.))*(1.-t)*(1.-t);}return s;}
    void main(){vec3 N=normalize(n),A=abs(N);vec2 u=A.y>.6?w.xz:A.x>A.z?w.zy:w.xy;u/=${S(lep)};vec3 a=texture2D(k,u).rgb*ar,b=texture2D(nr,u).xyz*2.-1.;float D=distance(w,c);b.xy/=1.+max(0.,D-5.)*.09;
    float fek=smoothstep(.75,.95,N.y),to=fek*smoothstep(.42,.62,fb(w.xz*.55+3.)+.12)*${S(viz)};b.xy*=1.-.8*to;if(fek>.5)b.xy+=karika(w.xz)*(.35+1.1*to)/(1.+max(0.,D-4.)*.22);
    vec3 X=A.y>.6?vec3(1,0,0):A.x>A.z?vec3(0,0,1):vec3(1,0,0),Y=A.y>.6?vec3(0,0,1):vec3(0,1,0),M=normalize(N+(X*b.x+Y*b.y)*.24),v=normalize(w-c);
    vec3 f=(vec3(.017,.020,.028)*(.55+.45*N.y)+vec3(.006,.004,.002)+vec3(.016,.011,.005)*(.5+.5*M.z*${S(k.ir)}))*${S(k.szort)};for(int i=0;i<4;i++){vec3 d=L[i]-w;float q=dot(d,d);d/=sqrt(q);f+=vec3(1.,.62,.27)*max(dot(M,d),0.)*(i>1?1.9:5.2)/(q+3.);f+=vec3(1.,.6,.25)*pow(max(dot(reflect(v,M),d),0.),30.)*(.35+.75*max(fek,.2))*${S(viz)}/(1.+q*.05);}
    vec3 r=reflect(v,normalize(N+(X*b.x+Y*b.y)*.15));if(fek>.5)r.y=abs(r.y);float fr=(.04+.96*pow(1.-max(dot(-v,N),0.),5.))*${S(viz)};fr=mix(fr*.55,fr,max(to,.35));
    vec3 o=a*(1.-.3*to)*f*1.1+(fek>.5?tuloldal(w,r,mix(4.,1.5,to)):eg(vec3(r.x,abs(r.y),r.z)))*fr*.85;gl_FragColor=vec4(min(max(mix(o,vec3(.022,.021,.023),1.-exp(-D*.006)),0.),3.),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` });
}
// Hulló eső a külső faltól kifelé (a háló helyi z = 0 síkja a fal): valódi sebességű, a záridőnyi úton elmosódó csíkok, amelyek a lámpák közelében csillannak meg.
export function eso(k, fal, db = 5200, mely = 11.5) {
  const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1), a = new Float32Array(db * 4); g.index = q.index; g.attributes = { ...q.attributes }; for (let i = 0; i < db * 4; i++) a[i] = Math.random(); g.setAttribute('a', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = db;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { ...esoU, L: { value: k.lampak } },
    vertexShader: `attribute vec4 a;uniform float ido;uniform vec3 L[4];varying vec2 v;varying vec3 f;void main(){vec3 c=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz,o=vec3(modelMatrix[3][0],0.,modelMatrix[3][2]);float se=6.5+3.*a.w;vec3 p;
      p.y=c.y+(fract(a.y-(ido*se+c.y)/15.)-.5)*15.;p.x=c.x+(fract(a.x-c.x/22.)-.5)*22.+p.y*.055;p.z=${S(k.ir)}*(.22+${S(mely)}*a.z*sqrt(a.z));vec3 e=p-c;float D=length(e),sw=max(.0011,D*.0012);
      vec3 t=normalize(vec3(.055,1.,0.)),s=normalize(cross(t,e));vec3 b=vec3(.035,.042,.056);for(int i=0;i<4;i++){vec3 d=L[i]-vec3(p.x,p.y,p.z+FAL);b+=vec3(1.,.64,.32)*(i>1?1.1:2.2)/(dot(d,d)+.7);}
      f=b*(.5+a.w)*.0011/sw*smoothstep(.15,.9,D);v=uv;p+=t*position.y*se/38.+s*position.x*sw*2.;if(p.y<.0)p=vec3(0.,-90.,0.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`.replace('FAL', 'fal').replace('varying vec2 v;', 'uniform float fal;varying vec2 v;'),
    fragmentShader: 'varying vec2 v;varying vec3 f;void main(){float x=1.-abs(v.x*2.-1.);gl_FragColor=vec4(min(f*x*x*sin(v.y*3.1416)*3.4,1.5),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }));
  m.material.uniforms.fal = { value: fal }; m.frustumCulled = false; m.renderOrder = 4; m.userData.esik = 1; return m;
}
// Fölfröccsenő cseppek: minden becsapódás egy pillanatra apró koronát vet, aztán máshol csap be a következő. ter: [x0, x1, z0, z1, y]
export function csobbanas(k, db, ter, mag = 0.05) {
  const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), a = new Float32Array(db * 3); g.index = q.index; g.attributes = { ...q.attributes }; for (let i = 0; i < db * 3; i++) a[i] = Math.random(); g.setAttribute('a', new THREE.InstancedBufferAttribute(a, 3)); g.instanceCount = db; const [x0, x1, z0, z1, y] = ter;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { ...esoU, L: { value: k.lampak } },
    vertexShader: `attribute vec3 a;uniform float ido;uniform vec3 L[4];varying vec2 v;varying vec3 f;varying float t;${ZAJ}void main(){float T=ido*(2.6+a.z)+a.y*9.,n=floor(T);t=fract(T);vec2 h=h2(a.xy*611.+n*3.7);vec3 p=vec3(mix(${S(x0)},${S(x1)},h.x),${S(y)},mix(${S(z0)},${S(z1)},h.y));vec3 c=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz,e=p-c;float D=length(e),s=${S(mag)}*(.6+.8*a.z);vec3 b=vec3(.05,.055,.07);for(int i=0;i<4;i++){vec3 d=L[i]-p;b+=vec3(1.,.64,.32)*2.4/(dot(d,d)+2.);}
      f=b*smoothstep(24.,5.,D);v=uv;p+=normalize(cross(vec3(0,1,0),e))*position.x*s*(.5+t)*1.3;p.y+=position.y*s*(.25+sin(min(t*3.1416,3.14))*.9);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader: 'varying vec2 v;varying vec3 f;varying float t;void main(){vec2 p=vec2(v.x*2.-1.,v.y);float a=0.;for(int i=0;i<5;i++){float s=float(i)*.5-1.;vec2 c=vec2(s*(.35+.55*p.y),.0);float w=.07+.05*(1.-p.y);a+=smoothstep(w,0.,abs(p.x-c.x))*smoothstep(1.-.28*abs(s),.25,p.y);}a+=smoothstep(.16,0.,abs(p.y-.06))*smoothstep(1.,.5,abs(p.x));gl_FragColor=vec4(min(f*min(a,1.3)*(1.-t)*.55,1.5),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }));
  m.frustumCulled = false; m.renderOrder = 4; m.userData.esik = 1; return m;
}
// Az ablaküveg vize. Minden csepp kis lencse: fejjel lefelé, összesűrítve mutatja a kinti képet, ezért alul világos, fölül sötét, a pereme pedig elsötétül. A nagyobbak megindulnak, és nedves csíkot hagynak.
const cseppek = {};
export function uvegviz(melyik, haz, k, T) {
  return cseppek[melyik] ||= new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ...esoU, haz: { value: haz }, L: { value: k.lampak }, T: { value: T || new THREE.Matrix4() } },
    vertexShader: 'varying vec2 v,m;varying vec3 w,c,l;uniform mat4 T;void main(){v=uv;l=position;m=vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz));vec4 q=modelMatrix*vec4(position,1.);w=(T*q).xyz;c=(T*vec4(cameraPosition,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
    fragmentShader: `varying vec2 v,m;varying vec3 w,c,l;uniform float ido;uniform vec3 L[4];${ZAJ}${EG}${TUL(k)}
    vec4 O;float px;
    // d: a csepp közepétől mért hely, r: sugár, mag: egyedi szám; a körvonal szabálytalan, a súly lefelé húzza
    void csepp(vec2 d,float r,float mag,float ny){float s=atan(d.y,d.x);d.y=d.y>0.?d.y/ny:d.y;float R=r*(1.+.13*sin(s*2.+mag*40.)+.09*sin(s*3.-mag*71.)+.05*sin(s*5.+mag*23.));float q=length(d)/R;if(q>1.+px/r)return;float a=smoothstep(1.+px/r,1.-px/r,q)*clamp(r/px-.55,0.,1.);if(a<=O.a*.9)return;O=vec4(d/R,px/r,a);mag0=mag;}
    void racs(vec2 p,float s,float r0,float r1,float suru){vec2 u=p/s,i=floor(u);vec2 h=h2(i+s*977.);float k=h1(i*1.3+s*311.),cs=zj(p*5.3+s*71.);if(k>suru*(.25+1.5*cs*cs))return;float el=fract(k*57.+ido*.011*(.4+h.x)),nov=smoothstep(0.,.35,el)*smoothstep(1.,.97,el);float r=mix(r0,r1,h1(i+7.7)*h1(i+1.9))*nov;csepp((fract(u)-.5-(h-.5)*.55)*s,max(r,1e-5),h.x,1.15);}
    void futo(vec2 p,float s,float seb,float suru){float o=floor(p.x/s),b=h1(vec2(o,s*401.));if(b>suru)return;float H=.75+.5*h1(vec2(o,5.)),t=ido*seb*(.5+b)+b*31.;t+=.22*sin(t*5.)+.07*sin(t*17.);float u=p.y/H+t,j=floor(u),e=h1(vec2(o,j+s*91.));if(e>.62)return;float kan=.0045*sin(p.y*23.+e*50.)+.0025*sin(p.y*61.+e*20.);vec2 d=vec2((fract(p.x/s)-.5)*s-(e-.3)*.4*s-kan,(fract(u)-.1)*H);float r=.0026+.0024*e;csepp(d,r,e,1.55);
      if(d.y>0.&&d.y<.42){float y=p.y+e,c=.0115+.006*e,n=floor(y/c);vec2 g=h2(vec2(n,o+e*9.));float q=r*(.16+.36*g.x)*smoothstep(.42,.05,d.y);csepp(vec2(d.x-(g.y-.5)*r*.7,(fract(y/c)-.5)*c),q,g.x,1.1);nyom=max(nyom,smoothstep(r*.8+px,r*.3,abs(d.x))*smoothstep(.42,.02,d.y)*clamp(r/px-.4,0.,1.));}}
    void main(){vec2 p=vec2(${k.ir > 0 ? 'w.x' : 'w.x'}+w.z*0.,w.y);px=max(length(dFdx(p)),length(dFdy(p)))*.6+1e-5;O=vec4(0.);float ND=0.;
      racs(p,.0062,.0005,.0014,.5);racs(p+.003,.0125,.0010,.0031,.5);racs(p+.011,.027,.0020,.0062,.42);futo(p,.088,.022,.45);futo(p+.037,.131,.05,.32);
      vec3 d=normalize(w-c);float fr=pow(1.-abs(d.z),4.);vec2 pe=min(v,1.-v)*vec2(1.1,1.3);float para=smoothstep(.085,.0,min(pe.x,pe.y)+.03*fb(p*19.))*.34;vec3 ki=tuloldal(w,d,6.5);float a=para*.55+nyom*.3+.02;vec3 s=ki*1.15+vec3(.010,.011,.013);s*=a;
      if(O.a>0.){vec2 n=O.xy;float q=min(length(n),1.),z=sqrt(max(0.,1.-q*q));vec3 be=normalize(vec3(d.x*.55-n.x*1.05,d.y*.45-n.y*1.0+.02,${S(k.ir)}*(.55+.35*z)));float lod=clamp(log2(900.*O.z)-1.,1.5,6.);float nagy=clamp(.28/O.z-.35,0.,1.);vec3 b=tuloldal(w,be,lod)*(.5+.6*z)*mix(.55,1.3,nagy)*(.7+.5*mag0);b*=1.-.72*smoothstep(.62,1.,q);b+=vec3(.05,.055,.065)*smoothstep(.5,.95,n.y)*smoothstep(1.,.75,q)*.35;
        for(int i=0;i<4;i++){vec3 e=normalize(L[i]-w);float g=max(dot(be,e),0.);b+=vec3(1.,.66,.34)*(pow(g,190.)*1.7*nagy+pow(g,18.)*.06);}b+=vec3(.55,.56,.6)*smoothstep(.20,.05,length(n-vec2(-.34,.42)))*.07*nagy;s=mix(s,b,O.a*.94);a=mix(a,1.,O.a*.94);}
      s+=vec3(.012,.012,.013)*fr;if(a<.004)discard;gl_FragColor=vec4(min(max(s/max(a,.004),0.),2.5),clamp(a,0.,1.));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`.replace('vec4 O;float px;', 'vec4 O;float px,nyom=0.,mag0=0.;').replace('float ND=0.;', 'nyom=0.;') });
}
