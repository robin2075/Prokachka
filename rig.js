/* Персонаж и показ техники. Кости считаются сами: задаём, где таз, кисти и стопы, остальное решает обратная кинематика. */
const Rig=(()=>{
if(!window.THREE)return new Proxy({EQ:{}},{get:(t,k)=>k in t?t[k]:()=>{}}); // библиотека не скачалась: остальная программа работает
const D2=Math.PI/180,v3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),arr=a=>v3(a[0],a[1],a[2]);
const AX=v3(1,0,0),AY=v3(0,1,0),AZ=v3(0,0,1),qa=(ax,d)=>new THREE.Quaternion().setFromAxisAngle(ax,d*D2);
const basis=(d,s)=>{const x=d.clone().normalize(),y=s.clone().addScaledVector(x,-s.dot(x));if(y.lengthSq()<1e-8)y.set(x.y,-x.x,.01);y.normalize();const z=x.clone().cross(y);return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z))};
const qft=(d0,s0,d1,s1)=>basis(d1,s1).multiply(basis(d0,s0).invert());
const dec=(b,T)=>{const x=atob(b),u=new Uint8Array(x.length);for(let i=0;i<x.length;i++)u[i]=x.charCodeAt(i);return new T(u.buffer)};
/* сжатые файлы: своя распаковка deflate, без новых функций браузера */
function inflate(s,n){const o=new Uint8Array(n);let p=0,bb=0,bc=0,q=0;const bits=k=>{while(bc<k){bb|=s[p++]<<bc;bc+=8}const v=bb&((1<<k)-1);bb>>>=k;bc-=k;return v};
  const huff=L=>{const c=new Uint16Array(16),f=new Uint16Array(16),y=new Uint16Array(L.length);for(const l of L)c[l]++;c[0]=0;for(let i=1;i<16;i++)f[i]=f[i-1]+c[i-1];for(let i=0;i<L.length;i++)if(L[i])y[f[L[i]]++]=i;return{c,y}};
  const sym=h=>{let code=0,first=0,ix=0;for(let l=1;l<16;l++){if(!bc){bb=s[p++];bc=8}code|=bb&1;bb>>>=1;bc--;const c=h.c[l];if(code-c<first)return h.y[ix+(code-first)];ix+=c;first+=c;first<<=1;code<<=1}throw Error('inflate')};
  const LB=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],LE=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],DB_=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],DE=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13],CO=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
  let end=0;while(!end){end=bits(1);const t=bits(2);if(t==0){bb=0;bc=0;const l=s[p]|s[p+1]<<8;p+=4;o.set(s.subarray(p,p+l),q);p+=l;q+=l;continue}let hl,hd;
    if(t==1){const L=new Uint8Array(288);L.fill(8,0,144);L.fill(9,144,256);L.fill(7,256,280);L.fill(8,280);hl=huff(L);hd=huff(new Uint8Array(30).fill(5))}
    else{const a=bits(5)+257,b=bits(5)+1,c=bits(4)+4,L=new Uint8Array(19);for(let i=0;i<c;i++)L[CO[i]]=bits(3);const h=huff(L),R=new Uint8Array(a+b);for(let i=0;i<a+b;){const y=sym(h);if(y<16)R[i++]=y;else{let v=0,r;if(y==16){v=R[i-1];r=3+bits(2)}else r=y==17?3+bits(3):11+bits(7);while(r--)R[i++]=v}}hl=huff(R.subarray(0,a));hd=huff(R.subarray(a))}
    for(;;){let y=sym(hl);if(y<256)o[q++]=y;else if(y==256)break;else{y-=257;let l=LB[y]+bits(LE[y]);const d=sym(hd),r=DB_[d]+bits(DE[d]);while(l--){o[q]=o[q-r];q++}}}}
  return o}
function unpack(j){const b=inflate(dec(j.z,Uint8Array),j.n),r={},T={i1:Int8Array,u1:Uint8Array,i2:Int16Array,u2:Uint16Array};let p=0;
  for(const[nm,ty,n,st,md]of j.h){const w=ty[1]=='2',a=new (md=='h'?Uint32Array:T[ty])(n*st);for(let c=0;c<st;c++){const h=p+n;let v=0;for(let i=0;i<n;i++){let x=b[p+i];if(w)x|=b[h+i]<<8;if(md=='h'){a[i]=v-x;if(!x)v++;continue}if(md!='r')x=x&1?-((x+1)>>1):x>>1;v=md=='d'?v+x:x;a[i*st+c]=v}p+=w?2*n:n}r[nm]=a}return r}
const FL=()=>window.FILES||{};
async function grab(k,on,fresh){let er;for(let t=0;t<3;t++)try{return await grab1(k,on,fresh||t>0)}catch(e){er=e;await new Promise(r=>setTimeout(r,500*(t+1)))}throw er}
async function grab1(k,on,fresh){const f=FL()[k]||[k+'.json',0],ac=window.AbortController?new AbortController():null;let tm=0;const dog=()=>{clearTimeout(tm);tm=setTimeout(()=>ac?.abort(),20000)};dog();
  try{const r=await fetch(f[0],{cache:fresh?'reload':'default',signal:ac?.signal});if(!r.ok)throw Error(k+' '+r.status);if(!r.body?.getReader)return JSON.parse(await r.text());
  const rd=r.body.getReader(),ch=[];let n=0;for(;;){const{done,value}=await rd.read();dog();if(done)break;ch.push(value);n+=value.length;if(f[1])on?.(Math.min(1,n/f[1]))}return JSON.parse(await new Blob(ch).text())}finally{clearTimeout(tm)}}
let FINE=1,feet=null,C=null,R=null,scene,cam,world,body,geo,hair,eyes,lash,skel,bones={},J={},uni,eqG,cur=null,box=null,raf=0,last=0,phase=0,ry=0,rx=0,goal=0,cb={},paused=false,speed=1,idle=0,view=null,muscle=0,gripOn=null,LABS=[],dpr=2,anat=null,AN=null,kind='anat',skinF=null,headK='man',mann=null,clay='#9a6457',skinC='#c98f6b';
const ro=new ResizeObserver(()=>size());
const REG=['#c98f6b','#20262e','#d9472b','#d9472b','#f1eee6','#f4f2ee','#15110f','#1b1512','#a8584c'];

/* ---------- тело ---------- */
function lerpJ(t){for(const k in C.ja){const a=C.ja[k],b=C.jb[k];J[k]=v3(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t)}
  for(const s of'LR'){const w=J['ha'+s],i=J['idx'+s],p=J['pky'+s],n=i.clone().sub(w).cross(p.clone().sub(w)).normalize();if(n.y>0)n.negate();J['n'+s]=n;
    J['g'+s]=i.clone().add(p).multiplyScalar(.5).sub(w).multiplyScalar(.98).addScaledVector(n,.028);J['t'+s]=i.clone().sub(p).normalize()}
  J.arm=J.uaL.distanceTo(J.laL)+J.laL.distanceTo(J.haL)}
function shape(t,grip){
  if(t===muscle&&grip===gripOn)return;muscle=t;gripOn=grip;if(kind=='anat'&&anat){grow(t);t=0}lerpJ(t);
  const n=C.A.length,P=new Float32Array(n);for(let i=0;i<n;i++)P[i]=(C.A[i]+(C.B[i]-C.A[i])*t)/15000;
  if(grip)for(let i=0;i<C.HI.length;i++)for(let k=0;k<3;k++)P[C.HI[i]*3+k]=(C.AG[i*3+k]+(C.BG[i*3+k]-C.AG[i*3+k])*t)/15000;
  if(headK=='man')for(let i=0;i<C.MI.length;i++)for(let k=0;k<3;k++)P[C.MI[i]*3+k]=C.MQ[i*3+k]/15000;
  const N=new Float32Array(n),f=C.FS;for(let i=0;i<f.length;i+=3){const a=f[i]*3,b=f[i+1]*3,c=f[i+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],wx=P[c]-P[a],wy=P[c+1]-P[a+1],wz=P[c+2]-P[a+2],x=uy*wz-uz*wy,y=uz*wx-ux*wz,z=ux*wy-uy*wx;for(const q of[a,b,c]){N[q]+=x;N[q+1]+=y;N[q+2]+=z}}
  const p=geo.attributes.position,m=geo.attributes.normal,M=C.MAP;for(let i=0;i<M.length;i++){const q=M[i]*3,l=Math.hypot(N[q],N[q+1],N[q+2])||1;p.setXYZ(i,P[q],P[q+1],P[q+2]);m.setXYZ(i,N[q]/l,N[q+1]/l,N[q+2]/l)}
  p.needsUpdate=m.needsUpdate=true;C.BN.forEach((b,i)=>skel.boneInverses[i].makeTranslation(-J[b].x,-J[b].y,-J[b].z));
}
let PD=null,PT=null;const pal=(r,i,c,a)=>{const q=new THREE.Color(c).convertSRGBToLinear(),k=(r*32+i)*4;PD[k]=Math.sqrt(q.r)*255;PD[k+1]=Math.sqrt(q.g)*255;PD[k+2]=Math.sqrt(q.b)*255;PD[k+3]=a*255;PT.needsUpdate=true;palV++};
function skinMat(){
  const m=new THREE.MeshStandardMaterial({roughness:.68,metalness:0,skinning:true});
  PD=new Uint8Array(32*4*4);PT=new THREE.DataTexture(PD,32,4,THREE.RGBAFormat);PT.magFilter=PT.minFilter=THREE.NearestFilter;PT.generateMipmaps=false;REG.forEach((c,i)=>pal(1,i,c,1));[...LABS,'bone','tendon'].forEach((l,i)=>pal(2,i,l=='bone'?'#e6d8bf':l=='tendon'?'#ddd1bd':'#9a5045',1));
  uni={uMask:{value:null},uPal:{value:PT},uGlow:{value:0},uSh:{value:.8},uCut:{value:0},uMan:{value:1},uSel:{value:-1}};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,uni);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vM;attribute float aCut;attribute float aIns;varying float vC;uniform float uCut;').replace('#include <begin_vertex>','#include <begin_vertex>\nvM=uv;vC=aCut;if(uCut>.5)transformed-=normal*aIns*smoothstep(0.,.012,-aCut);').replace('#include <uv_pars_vertex>','#ifndef USE_UV\n#endif');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec2 vM;varying float vC;uniform float uCut,uMan;uniform sampler2D uMask;uniform sampler2D uPal;vec4 pal(int i,float r){vec4 q=texture2D(uPal,vec2((float(i)+.5)/32.,(r+.5)/4.));return vec4(q.rgb*q.rgb,q.a);}uniform float uGlow,uSh;float gl;
int lb(vec2 p){return int(texture2D(uMask,p).r*25.5+.5);}
vec4 tap(vec2 p){vec3 m=texture2D(uMask,p).rgb*255.;int l=int(m.r/10.+.5),r=int(m.g/20.+.5);vec4 q=pal(l,0.);float a=(r<3)?q.a*(r>0?uSh:1.):0.;vec3 bs=pal(r,1.).rgb;float sh=m.b/255.;if(uMan>.5&&(r==0||r>5)){bs=pal(0,3.).rgb;if(r>5)a=0.;sh=mix(1.,sh,.5);}return vec4(mix(bs,q.rgb,a)*sh,a);}`)
     .replace('#include <map_fragment>',`vec2 st=vM*1024.-.5;vec2 f=fract(st);vec2 b=(floor(st)+.5)/1024.;float e=1./1024.;
vec4 c=mix(mix(tap(b),tap(b+vec2(e,0.)),f.x),mix(tap(b+vec2(0.,e)),tap(b+vec2(e,e)),f.x),f.y);int l0=lb(b);float d=2.2/1024.,ln=0.;if(lb(b+vec2(d,0.))!=l0)ln+=1.;if(lb(b-vec2(d,0.))!=l0)ln+=1.;if(lb(b+vec2(0.,d))!=l0)ln+=1.;if(lb(b-vec2(0.,d))!=l0)ln+=1.;ln=min(ln,2.)*.5;diffuseColor.rgb=c.rgb*(1.-ln*.62*c.a);gl=c.a*(1.-ln);if(uCut>.5&&vC<0.){diffuseColor.rgb=vec3(.105,.030,.026);gl=0.;}`)
     .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*gl*uGlow;')};
  return m}
function anatMat(fine=FINE){const m=new THREE.MeshStandardMaterial({roughness:.56,metalness:0,skinning:true,side:THREE.DoubleSide}),n=LABS.length+2,NL=LABS.length;if(fine)m.extensions={derivatives:true};m.customProgramCacheKey=()=>'anat'+(fine?1:0);
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,uni);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aM;varying vec3 vA;'+(fine?'attribute vec3 aF;attribute vec2 aSL;attribute float aT;varying vec2 vSL;varying float vT;varying vec3 vPV;':'')).replace('#include <begin_vertex>','#include <begin_vertex>\nvA=aM;');
    if(fine)s.vertexShader=s.vertexShader.replace('#include <skinnormal_vertex>','#include <skinnormal_vertex>\nvec3 sF=aF;\n#ifdef USE_SKINNING\nsF=(skinMatrix*vec4(aF,0.)).xyz;\n#endif\nvPV=normalMatrix*cross(objectNormal,sF);vSL=aSL;vT=aT;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vA;uniform sampler2D uPal;uniform float uGlow,uSel;float gl;float bmp=0.;float tnG=0.;${fine?'varying vec2 vSL;varying float vT;varying vec3 vPV;':''}
vec4 pal(int i,float r){vec4 q=texture2D(uPal,vec2((float(i)+.5)/32.,(r+.5)/4.));return vec4(q.rgb*q.rgb,q.a);}`)
     .replace('#include <map_fragment>',`int gi=int(vA.x*255.+.5);float pt=floor(vA.y*255.+.5);vec4 mu=pal(gi,0.);float ao=vA.z;vec3 bc=pal(gi,2.).rgb*(gi<${NL}?.90+.22*fract(sin(pt*12.9898)*43758.5453):1.);
${fine?`float isM=gi<${NL}?1.:0.;float isT=gi==${NL+1}?1.:0.;float isB=gi==${NL}?0.:1.;
float jg=sin(vSL.x*430.+sin(vSL.y*95.)*1.7)*.5+sin(vSL.x*1170.+vSL.y*40.)*.25;
float tn=max(isT,isM*smoothstep(.40,.62,vT+jg*.13));
bc=mix(bc,pal(${NL+1},2.).rgb*(.94+.1*fract(sin(pt*7.13)*311.7)),tn*isM);
float s1=vSL.x*mix(3600.,6400.,tn)+sin(vSL.y*170.+vSL.x*260.)*1.5;
float s2=vSL.x*820.+sin(vSL.y*41.+pt)*2.2;
float f1=clamp(1.6-length(vec2(dFdx(s1),dFdy(s1)))*.5,0.,1.);
float f2=clamp(1.6-length(vec2(dFdx(s2),dFdy(s2)))*.5,0.,1.);
float grv=smoothstep(.82,1.,abs(sin(s2)))*f2*(1.-tn*.7);
bc*=1.+isB*(sin(s1)*f1*mix(.07,.05,tn)-grv*.16);
bmp=isB*cos(s1)*f1*mix(.16,.10,tn);tnG=tn*isB;`:''}
bc=mix(bc,mu.rgb*(.88+.2*fract(sin(pt*78.233)*12543.123)),mu.a);if(abs(pt-uSel)<.5)bc=mix(bc,vec3(1.,.86,.42),.8);diffuseColor.rgb=bc*mix(vec3(.26,.17,.17),vec3(1.),ao);gl=mu.a*ao;`)
     .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.33,tnG);')
     .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+(fine?'{float pl=length(vPV);if(pl>1e-4)normal=normalize(normal+vPV/pl*bmp);}':''))
     .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*gl*uGlow;')};m.userData.fine=fine;return m}
/* волокна и сухожилия. Для каждой мышцы (и каждой стороны) находим главную ось, направление волокон
   и концы, где мышца переходит в сухожилие. Правила: имя части -> [сустав, доля длины от этого конца]. */
const TRN=(()=>{const t={},a=(names,r)=>names.split('|').forEach(n=>t[n]=r);
  a('Большая грудная, верх (ключичная часть)|Большая грудная, середина|Большая грудная, низ',[['ua',.13]]);
  a('Дельта, передний пучок|Дельта, средний пучок|Дельта, задний пучок',[['la',.12]]);
  a('Трицепс, длинная головка|Трицепс, латеральная головка|Трицепс, медиальная головка',[['la',.3]]);
  a('Бицепс, длинная головка',[['la',.2],['ua',.22]]);a('Бицепс, короткая головка',[['la',.2],['ua',.15]]);a('Брахиалис',[['la',.1]]);a('Клювовидно-плечевая',[['ua',.12]]);
  a('Плечелучевая',[['ha',.38]]);a('Круглый пронатор',[['ha',.15],['la',.05]]);
  a('Лучевой сгибатель кисти|Длинная ладонная|Локтевой сгибатель кисти|Сгибатель пальцев|Глубокий сгибатель пальцев|Сгибатель большого пальца|Длинный лучевой разгибатель кисти|Короткий лучевой разгибатель кисти|Разгибатель пальцев|Разгибатель мизинца|Локтевой разгибатель кисти|Разгибатели большого пальца',[['ha',.5],['la',.07]]);
  a('Широчайшая спины',[['ua',.1],['pel',.3]]);a('Большая круглая|Подостная|Малая круглая и надостная',[['ua',.14]]);
  a('Подвздошно-рёберная|Длиннейшая спины',[['pel',.25]]);
  a('Прямая мышца бедра',[['sh',.18],['th',.12]]);a('Латеральная широкая бедра|Медиальная широкая бедра|Промежуточная широкая бедра',[['sh',.12]]);
  a('Бицепс бедра, длинная головка',[['sh',.22],['th',.1]]);a('Бицепс бедра, короткая головка',[['sh',.18]]);a('Полусухожильная',[['sh',.42],['th',.08]]);a('Полуперепончатая',[['th',.3],['sh',.12]]);
  a('Длинная приводящая',[['th',.1]]);a('Тонкая мышца бедра',[['sh',.28]]);a('Портняжная',[['sh',.15]]);
  a('Икроножная, внутренняя головка|Икроножная, наружная головка',[['ft',.32],['sh',.06]]);a('Камбаловидная',[['ft',.3]]);
  a('Передняя большеберцовая',[['ft',.38]]);a('Разгибатели стопы|Малоберцовые',[['ft',.42]]);a('Глубокие сгибатели стопы',[['ft',.38]]);return t})();
/* веерные мышцы: волокна сходятся к точке прикрепления */
const FAN=(()=>{const t={},a=(names,f)=>names.split('|').forEach(n=>t[n]=f),J_=(k,s)=>arr(C.ja[k+s]||C.ja[k]);
  a('Большая грудная, верх (ключичная часть)|Большая грудная, середина|Большая грудная, низ',s=>J_('ua',s).add(v3(0,-.04,.02)));
  a('Дельта, передний пучок|Дельта, средний пучок|Дельта, задний пучок',s=>J_('ua',s).lerp(J_('la',s),.42));
  a('Широчайшая спины|Большая круглая|Подостная|Малая круглая и надостная|Трапеция, середина|Трапеция, низ',s=>J_('ua',s));
  a('Большая ягодичная',(s,d)=>J_('th',s).add(v3(d*.07,-.1,0)));a('Средняя ягодичная|Малая ягодичная',(s,d)=>J_('th',s).add(v3(d*.06,-.02,0)));return t})();
const FIX={'Наружная косая живота':d=>v3(-d*.55,-.75,.35),'Внутренняя косая живота':d=>v3(-d*.55,.75,.35)};
function fib(P,N,m,parts){const n=P.length/3,F=new Float32Array(n*3),S=new Float32Array(n*2),T=new Float32Array(n),G={},ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
  for(let i=0;i<n;i++){const k=m[i*3+1]*2+(P[i*3]<0?1:0);(G[k]=G[k]||[]).push(i)}
  for(const k in G){const I=G[k],pt=k>>1,nm=(parts[pt]||[])[1]||'',s=k&1?'R':'L',sd=s=='L'?1:-1;let cx=0,cy=0,cz=0;for(const i of I){cx+=P[i*3];cy+=P[i*3+1];cz+=P[i*3+2]}cx/=I.length;cy/=I.length;cz/=I.length;
    let a=0,b=0,c=0,d=0,e=0,f=0;for(const i of I){const x=P[i*3]-cx,y=P[i*3+1]-cy,z=P[i*3+2]-cz;a+=x*x;b+=x*y;c+=x*z;d+=y*y;e+=y*z;f+=z*z}
    let ex=.31,ey=.93,ez=.19;for(let t=0;t<40;t++){const X=a*ex+b*ey+c*ez,Y=b*ex+d*ey+e*ez,Z=c*ex+e*ey+f*ez,l=Math.hypot(X,Y,Z)||1;ex=X/l;ey=Y/l;ez=Z/l}
    let lo=1e9,hi=-1e9;const pr=new Float32Array(I.length);I.forEach((i,j)=>{const q=(P[i*3]-cx)*ex+(P[i*3+1]-cy)*ey+(P[i*3+2]-cz)*ez;pr[j]=q;if(q<lo)lo=q;if(q>hi)hi=q});
    const sp=hi-lo||1,A=v3(cx+ex*lo,cy+ey*lo,cz+ez*lo),B=v3(cx+ex*hi,cy+ey*hi,cz+ez*hi),fan=FAN[nm]?FAN[nm](s,sd):null,fix=FIX[nm]?FIX[nm](sd):null;
    const ends=(TRN[nm]||[]).map(([jn,fr])=>{const q=arr(C.ja[jn+s]||C.ja[jn]);return[A.distanceTo(q)<B.distanceTo(q),fr]});
    I.forEach((i,j)=>{const o=i*3;let fx=ex,fy=ey,fz=ez;if(fan){fx=fan.x-P[o];fy=fan.y-P[o+1];fz=fan.z-P[o+2]}else if(fix){fx=fix.x;fy=fix.y;fz=fix.z}
      let nx=N[o],ny=N[o+1],nz=N[o+2];const nl=Math.hypot(nx,ny,nz)||1;nx/=nl;ny/=nl;nz/=nl;const dn=fx*nx+fy*ny+fz*nz;fx-=nx*dn;fy-=ny*dn;fz-=nz*dn;let l=Math.hypot(fx,fy,fz);if(l<1e-6){fx=ex;fy=ey;fz=ez;l=1}fx/=l;fy/=l;fz/=l;
      F[o]=fx;F[o+1]=fy;F[o+2]=fz;const px=ny*fz-nz*fy,py=nz*fx-nx*fz,pz=nx*fy-ny*fx,rx=P[o]-cx,ry=P[o+1]-cy,rz=P[o+2]-cz;S[i*2]=rx*px+ry*py+rz*pz;S[i*2+1]=rx*fx+ry*fy+rz*fz;
      const u=(pr[j]-lo)/sp;let tn=0;for(const[nearA,fr]of ends){const t=nearA?u:1-u;tn=Math.max(tn,1-ss(fr*.6,fr*1.15,t))}T[i]=tn})}
  return{F,S,T}}
/* голова манекена: мышечные волокна, без глаз и рта */
function headMap(){const W=1024,H=704,k=document.createElement('canvas');k.width=W;k.height=H;const g=k.getContext('2d');let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;g.fillStyle='#935e54';g.fillRect(0,0,W,H);
  // x: 0.25 — лицо, 0.75 — затылок (развёртка сферы)
  const fx=a=>((.25+a/360)%1+1)%1*W,fy=e=>(90-e)/180*H; // a — угол от лица, e — высота
  const flow=(a,e)=>{const s=Math.abs(a);if(e>38)return[0,1];if(s<48&&e>4)return[Math.sin(a*.02)*.25,1];if(s<62)return[Math.sign(a||1)*.75,.65];if(s<118)return[Math.sign(a)*(s-88)/40,1];return[Math.sign(a)*.25,1]};
  for(let i=0;i<9000;i++){let a=rn()*360-180,e=Math.asin(rn()*2-1)*57.3;const l=rn(),c=l<.5?`rgba(60,28,24,${.10+.16*rn()})`:`rgba(205,150,136,${.06+.12*rn()})`;g.strokeStyle=c;g.lineWidth=.8+1.6*rn();g.beginPath();let px=fx(a),py=fy(e);g.moveTo(px,py);for(let t=0;t<7;t++){const[u,v]=flow(a,e);a+=u*1.7/Math.max(.35,Math.cos(e/57.3));e+=v*1.7;const x=fx(a),y=fy(e);if(Math.abs(x-px)>W/2||e>86)break;g.lineTo(x,y);px=x;py=y}g.stroke()}
  // границы мышц лба, виска, челюсти и сухожильный шлем
  const ln=(P,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.lineJoin='round';for(const s of[-1,1])for(const dx of[-W,0,W]){g.beginPath();P.forEach(([a,e],i)=>{const x=W*.25+a*s/360*W+dx,y=fy(e);i?g.lineTo(x,y):g.moveTo(x,y)});g.stroke()}};
  const cr=(P)=>{const o=[];for(let i=0;i<P.length-1;i++){const p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(P.length-1,i+2)];for(let t=0;t<1;t+=.1)o.push([0,1].map(k=>.5*(2*p1[k]+(p2[k]-p0[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t*t+(3*p1[k]-p0[k]-3*p2[k]+p3[k])*t*t*t)))}o.push(P[P.length-1]);return o};
  const cap=cr([[0,52],[25,51],[50,46],[72,38],[95,36],[118,34],[140,24],[160,16],[180,14]]);
  {const L=cap.map(([a,e])=>[a/360*W,fy(e)]);g.fillStyle='#cdb79c';for(const s of[-1,1])for(const dx of[-W,0,W]){g.beginPath();g.moveTo(W*.25+dx,0);L.forEach(([x,y])=>g.lineTo(W*.25+s*x+dx,y));g.lineTo(W*.25+s*W/2+dx,0);g.closePath();g.fill()}}
  for(let i=0;i<900;i++){const a=rn()*360-180,e=40+rn()*48;g.strokeStyle=`rgba(120,95,72,${.05+.08*rn()})`;g.lineWidth=1;g.beginPath();g.moveTo(fx(a),fy(e));g.lineTo(fx(a),fy(e+5));const x=fx(a),y=Math.round(fy(e));g.stroke()}
  const dk='rgba(52,24,21,.62)';ln(cap,4,dk);ln(cr([[50,46],[56,28],[60,10],[66,-4]]),4,dk);ln(cr([[66,-4],[84,-2],[104,4],[118,16],[120,33]]),4,dk);ln(cr([[62,-6],[52,-24],[50,-44],[56,-60]]),3.5,dk);ln(cr([[92,-3],[96,-24],[88,-46],[74,-60]]),3.5,dk);ln(cr([[0,8],[20,5],[42,3],[62,4]]),3,'rgba(52,24,21,.34)');ln([[0,50],[0,10]],2.5,'rgba(52,24,21,.34)');return k}
async function loadAnat(on,fresh){let j=await grab('anat',on,fresh);if(!j.h)j=await grab('anat',on,true);const c=unpack(j),v=c.v,n=v.length/3,nr=c.n.map(x=>x*2),P=new Float32Array(v.length),g=new THREE.BufferGeometry(),wi=c.wi,W0=c.ww,ww=new Float32Array(n*4),m=c.m;for(let i=0;i<n;i++)m[i*3+2]*=12;
  for(let i=0;i<v.length;i++)P[i]=v[i]/15000;for(let i=0;i<n;i++){let s=0;for(let k=0;k<4;k++)s+=W0[i*4+k];for(let k=0;k<4;k++)ww[i*4+k]=W0[i*4+k]/s}
  if(anat)world.remove(anat);AN={P,d:c.d,m,parts:j.parts,t:-1};g.setAttribute('position',new THREE.BufferAttribute(P.slice(),3));g.setAttribute('normal',new THREE.BufferAttribute(nr,3,true));g.setAttribute('skinIndex',new THREE.BufferAttribute(Uint16Array.from(wi),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(ww,4));g.setAttribute('aM',new THREE.BufferAttribute(m,3,true));g.setIndex(new THREE.BufferAttribute(c.f,1));{const fb=fib(P,c.n,m,j.parts);g.setAttribute('aF',new THREE.BufferAttribute(fb.F,3));g.setAttribute('aSL',new THREE.BufferAttribute(fb.S,2));g.setAttribute('aT',new THREE.BufferAttribute(fb.T,1));AN.tn=fb.T}
  anat=new THREE.SkinnedMesh(g,anatMat());anat.frustumCulled=false;world.add(anat);anat.bind(skel,new THREE.Matrix4());setKind(kind);ask()}
function grow(t){if(!AN||AN.t===t)return;AN.t=t;const a=anat.geometry.attributes.position,p=a.array,k=Math.max(t,-.2)*.04/127;for(let i=0;i<p.length;i++)p[i]=AN.P[i]+AN.d[i]*k;a.needsUpdate=true}
function setKind(k){kind=k;const a=k=='anat'&&!!anat;if(anat)anat.visible=a;if(feet)feet.visible=!a;uni.uCut.value=a?1:0;uni.uMan.value=headK=='man'?1:0;pal(3,0,k=='anat'?clay:skinC,1);for(const m of[hair,eyes,lash])if(m)m.visible=headK!='man';if(mann){const an=k=='anat';mann.visible=headK=='man';mann.material.map=an?mann.userData.map:null;mann.material.color.set(an?'#ffffff':skinC).convertSRGBToLinear();mann.material.needsUpdate=true}const t=muscle,gp=gripOn;muscle=-1;shape(t<0?0:t,gp??true)}
async function load(on,fresh){const mk=new Promise((ok,no)=>new THREE.TextureLoader().load((FL().mask||['mask.png'])[0]+(fresh?'?r='+Date.now():''),t=>{t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;ok(t)},undefined,()=>no(Error('mask'))));mk.catch(()=>{});
  let j=await grab('char',on,fresh);if(!j.h)j=await grab('char',on,true);const c=unpack(j),B=c.b.map((x,i)=>x+c.a[i]),AG=c.ag.map((x,i)=>x+c.a[c.hi[i/3|0]*3+i%3]),BG=c.bg.map((x,i)=>x+B[c.hi[i/3|0]*3+i%3]);
  anat=null;AN=null;if(feet){world.remove(feet);feet.geometry.dispose()}feet=null;muscle=-1;gripOn=null;C={ja:j.ja,jb:j.jb,BN:j.bones,A:c.a,B,HI:c.hi,AG,BG,MI:c.mi,MQ:c.mq.map((x,i)=>x+c.a[c.mi[i/3|0]*3+i%3]),MAP:c.map,F:c.f};
  C.FS=new Uint16Array(C.F.length);for(let i=0;i<C.F.length;i++)C.FS[i]=C.MAP[C.F[i]];LABS=j.lab;
  geo=new THREE.BufferGeometry();const n=C.MAP.length,uv=c.uv,wi=c.wi,ww=c.ww,U=new Float32Array(n*2),SI=new Uint16Array(n*4),SW=new Float32Array(n*4);
  for(let i=0;i<n;i++){U[i*2]=uv[i*2]/65535;U[i*2+1]=uv[i*2+1]/65535;let s=0;for(let k=0;k<4;k++)s+=ww[C.MAP[i]*4+k];for(let k=0;k<4;k++){SI[i*4+k]=wi[C.MAP[i]*4+k];SW[i*4+k]=ww[C.MAP[i]*4+k]/s}}
  const A=(k,a,s)=>geo.setAttribute(k,new THREE.BufferAttribute(a,s));A('position',new Float32Array(n*3),3);A('normal',new Float32Array(n*3),3);A('uv',U,2);A('skinIndex',SI,4);A('skinWeight',SW,4);const cu=c.cut,AC=new Float32Array(n);for(let i=0;i<n;i++)AC[i]=cu[C.MAP[i]]/15000;A('aCut',AC,1);const iu=c.ins,AI=new Float32Array(n);for(let i=0;i<n;i++)AI[i]=iu[C.MAP[i]]/3500;A('aIns',AI,1);{const isF=new Uint8Array(n);for(let i=0;i<n;i++){const q=C.MAP[i]*3;isF[i]=C.A[q+1]<1777&&Math.abs(C.A[q])>1350?1:0}const keep=[];for(let i=0;i<C.F.length;i+=3)if(!(isF[C.F[i]]||isF[C.F[i+1]]||isF[C.F[i+2]]))keep.push(C.F[i],C.F[i+1],C.F[i+2]);C.FB=Uint16Array.from(keep)}skinF=new THREE.BufferAttribute(C.FB,1);geo.setIndex(skinF);
  const bl=C.BN.map(b=>{const o=new THREE.Bone();o.name=b;bones[b]=o;return o});skel=new THREE.Skeleton(bl,bl.map(()=>new THREE.Matrix4()));
  body=new THREE.SkinnedMesh(geo,skinMat());body.frustumCulled=false;bl.forEach(b=>world.add(b));world.add(body);body.bind(skel,new THREE.Matrix4());
  const part=(V,F,mat)=>{const g=new THREE.BufferGeometry(),q=V,p=new Float32Array(q.length);const h=C.ja.hd;for(let i=0;i<q.length;i++)p[i]=q[i]/15000-h[i%3];g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setIndex(new THREE.BufferAttribute(F,1));g.computeVertexNormals();const m=new THREE.Mesh(g,mat);m.frustumCulled=false;bones.hd.add(m);return m};
  hair=part(c.hv,c.hf,new THREE.MeshStandardMaterial({roughness:.72,vertexColors:true}));C.hs=c.hs;hair.geometry.setAttribute('color',new THREE.BufferAttribute(new Float32Array(C.hs.length*3),3));
  eyes=part(c.ev,c.ef,new THREE.MeshStandardMaterial({roughness:.18}));const eu=c.eu;eyes.geometry.setAttribute('uv',new THREE.BufferAttribute(Float32Array.from(eu,x=>x/65535),2));
  const k=document.createElement('canvas');k.width=k.height=128;const g=k.getContext('2d');g.fillStyle='#efe9e2';g.fillRect(0,0,128,128);const ci=(r,c)=>{g.fillStyle=c;g.beginPath();g.arc(64,64,r,0,7);g.fill()};ci(33,'#1d0f08');ci(30,'#4a2a16');ci(22,'#6b3f21');ci(14,'#0b0604');g.fillStyle='#fff';g.beginPath();g.arc(74,52,5,0,7);g.fill();const et=new THREE.CanvasTexture(k);et.encoding=THREE.sRGBEncoding;eyes.material.map=et;
  lash=part(c.lv,c.lf,new THREE.MeshBasicMaterial({color:0x120d0b,side:THREE.DoubleSide}));
  {const q=new THREE.SphereGeometry(1,64,44),p=q.attributes.position,h=C.ja.hd;for(let i=0;i<p.count;i++){const r=c.hr[i]/20000;p.setXYZ(i,p.getX(i)*r+j.hc[0]-h[0],p.getY(i)*r+j.hc[1]-h[1],p.getZ(i)*r+j.hc[2]-h[2])}q.computeVertexNormals();const N=q.attributes.normal;for(let v=0;v<=44;v++){const a=v*65,b=a+64,t=v3(N.getX(a)+N.getX(b),N.getY(a)+N.getY(b),N.getZ(a)+N.getZ(b)).normalize();N.setXYZ(a,t.x,t.y,t.z);N.setXYZ(b,t.x,t.y,t.z)}
  const tx=new THREE.CanvasTexture(headMap());tx.encoding=THREE.sRGBEncoding;tx.anisotropy=4;mann=new THREE.Mesh(q,new THREE.MeshStandardMaterial({roughness:.58,map:tx}));mann.userData.map=tx;mann.frustumCulled=false;bones.hd.add(mann)}
/* стопы босиком (для вида «Кожа»; в виде «Мышцы» стопы входят в анатомию) */
  try{const fj=await grab('feet',null,fresh),q=unpack(fj),n=q.v.length/3,nf=q.f.length,P=new Float32Array(n*6),Nn=new Float32Array(n*6),CO=new Float32Array(n*6),SI=new Uint16Array(n*8),SW=new Float32Array(n*8),F=new Uint32Array(nf*2);
    for(let s=0;s<2;s++){const sd=s?-1:1,o=s*n;for(let i=0;i<n;i++){const k=(o+i)*3,nl=q.c[i]?[1.07,.94,.9]:[1,1,1];P[k]=q.v[i*3]/15000*sd;P[k+1]=q.v[i*3+1]/15000;P[k+2]=q.v[i*3+2]/15000;Nn[k]=q.n[i*3]/64*sd;Nn[k+1]=q.n[i*3+1]/64;Nn[k+2]=q.n[i*3+2]/64;CO[k]=nl[0];CO[k+1]=nl[1];CO[k+2]=nl[2];
      let t=0;for(let j=0;j<4;j++)t+=q.ww[i*4+j];for(let j=0;j<4;j++){let b=fj.bones[q.wi[i*4+j]]||'';if(s)b=b.replace(/L$/,'R');SI[(o+i)*4+j]=Math.max(0,C.BN.indexOf(b));SW[(o+i)*4+j]=t?q.ww[i*4+j]/t:0}}
      for(let i=0;i<nf;i+=3){const k=s*nf+i;F[k]=q.f[i]+o;F[k+1]=q.f[i+(s?2:1)]+o;F[k+2]=q.f[i+(s?1:2)]+o}}
    const g=new THREE.BufferGeometry(),A_=(k,a,z)=>g.setAttribute(k,new THREE.BufferAttribute(a,z));A_('position',P,3);A_('normal',Nn,3);A_('color',CO,3);A_('skinIndex',SI,4);A_('skinWeight',SW,4);g.setIndex(new THREE.BufferAttribute(F,1));
    feet=new THREE.SkinnedMesh(g,new THREE.MeshStandardMaterial({roughness:.68,metalness:0,skinning:true,vertexColors:true,color:new THREE.Color(skinC).convertSRGBToLinear()}));feet.frustumCulled=false;world.add(feet);feet.bind(skel,new THREE.Matrix4())}catch(e){console.warn('стопы',e)}
  uni.uMask.value=await mk;look({});setKind(kind)}
function look(o){ // облик: цвета кожи, волос, формы
  const s=(i,c)=>c&&pal(1,i,c,1);s(0,o.skin);if(o.skin){skinC=o.skin;if(feet)feet.material.color.set(skinC).convertSRGBToLinear();if(mann&&kind!='anat')mann.material.color.set(skinC).convertSRGBToLinear();pal(3,0,kind=='anat'?clay:skinC,1);const c=new THREE.Color(o.skin);s(8,'#'+c.clone().lerp(new THREE.Color('#9c3f3a'),.26).getHexString())}s(1,o.shorts);s(2,o.trim);s(3,o.shoe);s(6,o.hair);s(7,o.hair);
  if(hair){const c=new THREE.Color(o.hair||'#15110f').convertSRGBToLinear(),a=hair.geometry.attributes.color;for(let i=0;i<C.hs.length;i++){const k=.55+C.hs[i]/255*1.5;a.setXYZ(i,c.r*k,c.g*k,c.b*k)}a.needsUpdate=true;hair.visible=o.cut!=='bald'&&headK!='man'}}
function paint(f){LABS.forEach((l,i)=>{const c=l&&f(l);pal(0,i,c?c[0]:'#000000',c?c[1]:0)});ask()}

/* ---------- поза ---------- */
const dirL=(a,yaw,ab,sd)=>v3(0,-Math.cos(a*D2),Math.sin(a*D2)).applyQuaternion(qa(AY,yaw*sd)).applyQuaternion(qa(AZ,ab*sd));
function ik(o,t,L1,L2,pole){const v=t.clone().sub(o);let d=Math.min(v.length(),(L1+L2)*.9985);d=Math.max(d,Math.abs(L1-L2)*1.05);v.normalize();const p=pole.clone().addScaledVector(v,-pole.dot(v)).normalize(),c=(L1*L1+d*d-L2*L2)/(2*L1*d),s=Math.sqrt(Math.max(0,1-c*c));const m=v.clone().multiplyScalar(c).addScaledVector(p,s);return{d1:m,mid:o.clone().addScaledVector(m,L1),end:o.clone().addScaledVector(v,d),pole:p}}
function put(b,p,q){bones[b].position.copy(p);bones[b].quaternion.copy(q)}
/* roll — поворот всего тела вокруг продольной оси (боковая планка): ось проходит через опорный локоть */
function pose(P){const W=pose0(P);if(P.roll){const c=W[P.rc||'laL'].clone(),R=qa(AZ,P.roll),d=v3((P.cx??c.x)-c.x,(P.cy??c.y)-c.y,0);for(const b in bones){const o=bones[b];o.position.sub(c).applyQuaternion(R).add(c).add(d);o.quaternion.premultiply(R)}
  for(const k in W){const v=W[k];if(!v)continue;if(v.isVector3){if(k[0]=='t'&&k.length==2)v.applyQuaternion(R);else v.sub(c).applyQuaternion(R).add(c).add(d)}else if(v.isQuaternion)v.premultiply(R)}}return W}
function pose0(P){ // P: {p:[y,z,наклон,изгиб,голова,x], a, a2, l, l2, cl}
  const W={},[py,pz,pit,fl=0,hdp=0,px=0,yaw=0,roll=0]=P.p,Y=qa(AY,yaw).multiply(qa(AZ,roll)),Q0=Y.clone().multiply(qa(AX,pit)),Q3=Y.clone().multiply(qa(AX,pit+fl)),Q1=Q0.clone().slerp(Q3,.3),Q2=Q0.clone().slerp(Q3,.65);
  const ch=(b,par,q0,q)=>{W[b]=W[par].clone().add(J[b].clone().sub(J[par]).applyQuaternion(q0));put(b,W[b],q)};
  W.pel=v3(px,py,pz);put('pel',W.pel,Q0);ch('sp1','pel',Q0,Q1);ch('sp2','sp1',Q1,Q2);ch('sp3','sp2',Q2,Q3);const Qn=Q3.clone().multiply(qa(AX,hdp*.45)),Qh=Q3.clone().multiply(qa(AX,hdp));ch('nk','sp3',Q3,Qn);ch('hd','nk',Qn,Qh);W.Q3=Q3;W.Q0=Q0;
  if(P.bar)W.bar=W.sp3.clone().add(v3(0,P.bar[0],P.bar[1]).applyQuaternion(Q3));
  for(const s of'LR'){const sd=s=='L'?1:-1,a=(s=='L'&&P.a2)||P.a,o=v=>v3(v[0]*sd,v[1],v[2]),fr=a.w?new THREE.Quaternion():Q3,V=v=>o(v).applyQuaternion(fr);
    // ключица
    const root=W.sp3.clone().add(J['cl'+s].clone().sub(J.sp3).applyQuaternion(Q3)),off=J['ua'+s].clone().sub(J['cl'+s]);let sh=root.clone().add(off.clone().applyQuaternion(Q3));
    let tg=a.W?o(a.W):a.B?W.bar.clone().add(v3(a.B*sd,.0,0)):a.c?sh.clone().add(V(a.c).multiplyScalar(J.arm)):null;const u=(tg?tg.clone().sub(sh):V(a.u)).normalize().applyQuaternion(Q3.clone().invert());
    const el=Math.max(0,Math.min(1,(u.y+.25)/1.15))*30+(P.cl||0),pr=Math.max(-.4,Math.min(1,u.z*.9))*9*(a.pr??1),Qc=Q3.clone().multiply(qa(AZ,el*sd)).multiply(qa(AY,-pr*sd));
    put('cl'+s,root,Qc);sh=root.clone().add(off.clone().applyQuaternion(Qc));
    const L1=J['ua'+s].distanceTo(J['la'+s]),L2=J['la'+s].distanceTo(J['ha'+s]);let d1,b1,elb,hnd;
    if(tg){if(a.c)tg=sh.clone().add(V(a.c).multiplyScalar(J.arm));const k=ik(sh,tg,L1,L2,V(a.p));d1=k.d1;elb=k.mid;hnd=k.end;b1=k.pole.clone().negate()}
    else{d1=V(a.u).normalize();const b=V(a.b);b1=b.addScaledVector(d1,-b.dot(d1)).normalize();elb=sh.clone().addScaledVector(d1,L1);hnd=elb.clone().addScaledVector(d1,L2*Math.cos(a.e*D2)).addScaledVector(b1,L2*Math.sin(a.e*D2))}
    const f1=hnd.clone().sub(elb).normalize(),d0=J['la'+s].clone().sub(J['ua'+s]).normalize(),f0=J['ha'+s].clone().sub(J['la'+s]).normalize(),b0=f0.clone().addScaledVector(d0,-f0.dot(d0)).normalize(),h0=d0.clone().cross(b0),h1=d1.clone().cross(b1);
    const full=qft(d0,b0,d1,b1),sw=new THREE.Quaternion().setFromUnitVectors(d0.clone().applyQuaternion(Qc),d1).multiply(Qc);
    put('ua'+s,sh,sw.clone().slerp(full,.45));put('ub'+s,sh.clone().add(J['ub'+s].clone().sub(J['ua'+s]).applyQuaternion(qft(d0,b0,d1,b1))),full);
    const Ql=qft(f0,h0,f1,h1);put('la'+s,elb,Ql);
    // кисть
    let t1;const g=a.g||'pron';if(Array.isArray(g))t1=V(g);else if(g=='neu')t1=d1.clone().negate().addScaledVector(b1,.9).addScaledVector(f1,0);else{t1=h1.clone().multiplyScalar((g=='sup'?1:-1)*(h1.x*sd>0||Math.abs(h1.x)<.05?1:-1))}
    let fd=f1.clone(),n1;if(a.f){fd=o(a.f).normalize();n1=o(a.n)}else{if(a.wr)fd.addScaledVector(V(a.wr),1).normalize();t1.addScaledVector(fd,-t1.dot(fd)).normalize();n1=s=='R'?t1.clone().cross(fd):fd.clone().cross(t1)}
    const f00=J['fin'+s].clone().sub(J['ha'+s]).normalize(),Qh=qft(f00,J['n'+s],fd,n1);put('ha'+s,hnd,Qh);
    const nl=J['n'+s].clone().applyQuaternion(Ql);nl.addScaledVector(f1,-nl.dot(f1)).normalize();const nn=n1.clone().addScaledVector(f1,-n1.dot(f1)).normalize(),tw=Math.atan2(nl.clone().cross(nn).dot(f1),nl.dot(nn));
    bones['la'+s].quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(f1,tw*.18));const Qb=Ql.clone().premultiply(new THREE.Quaternion().setFromAxisAngle(f1,tw*.62));put('lb'+s,elb.clone().add(J['lb'+s].clone().sub(J['la'+s]).applyQuaternion(Ql)),Qb);
    W['ua'+s]=sh;W['la'+s]=elb;W['ha'+s]=hnd;W['g'+s]=hnd.clone().add(J['g'+s].clone().applyQuaternion(Qh));W['t'+s]=J['t'+s].clone().applyQuaternion(Qh);
    // нога
    const l=(s=='L'&&P.l2)||P.l,hp=W.pel.clone().add(J['th'+s].clone().sub(J.pel).applyQuaternion(Q0)),K1=J['th'+s].distanceTo(J['sh'+s]),K2=J['sh'+s].distanceTo(J['ft'+s]);let t,kf,kn,ank,yw=l.yaw??8;
    if(l.k){const q=ik(hp,o(l.k),K1,K2,o(l.p||[.18,.15,1]));t=q.d1;kn=q.mid;ank=q.end;kf=q.pole}else{t=dirL(l.th,yw,l.ab??4,sd);kf=dirL(l.th+90,yw,l.ab??4,sd);kn=hp.clone().addScaledVector(t,K1);ank=kn.clone().addScaledVector(dirL(l.sh,yw,l.ab??4,sd),K2)}
    const s1=ank.clone().sub(kn).normalize(),e0=J['sh'+s].clone().sub(J['th'+s]).normalize(),g0=J['ft'+s].clone().sub(J['sh'+s]).normalize(),Qt=qft(e0,AZ,t,kf),st=new THREE.Quaternion().setFromUnitVectors(e0.clone().applyQuaternion(Q0),t).multiply(Q0);
    const kf2=kf.clone();if(s1.dot(t)<.995)kf2.copy(t).addScaledVector(s1,-t.dot(s1)).negate().multiplyScalar(-1);
    put('th'+s,hp,st.clone().slerp(Qt,.5));put('tb'+s,hp.clone().add(J['tb'+s].clone().sub(J['th'+s]).applyQuaternion(Qt)),Qt);const Qs=qft(g0,AZ,s1,kf2);put('sh'+s,kn,Qs);
    const fp=l.fp??(l.k?0:null),Qf=fp===null?Qs.clone().multiply(qa(AX,l.pt??12)):Y.clone().multiply(qa(AY,(l.to??6)*sd)).multiply(qa(AX,fp));put('ft'+s,ank,Qf);W['th'+s]=hp;W['sh'+s]=kn;W['ft'+s]=ank;W['toe'+s]=ank.clone().add(J['toe'+s].clone().sub(J['ft'+s]).applyQuaternion(Qf));W['Qf'+s]=Qf;W['Qs'+s]=Qs}
  return W}
const mix=(a,b,t)=>{if(a===undefined)return b;if(b===undefined)return a;if(typeof a=='number')return a+(b-a)*t;if(typeof a=='string')return t<.5?a:b;if(Array.isArray(a)){return a.length>b.length?a.map((x,i)=>mix(x,b[i]??0,t)):b.map((x,i)=>mix(a[i]??0,x,t))}const o={};for(const k of new Set([...Object.keys(a),...Object.keys(b)]))o[k]=mix(a[k],b[k],t);return o};

/* ---------- касание опор: спина лежит на скамье, таз на сиденье, тело на коврике, а не висит над ними ---------- */
let SKI=null,SKP=null;
function skinAt(P){pose(P);if(!SKI)SKI=Uint32Array.from(new Set(geo.index.array)).filter((x,i)=>i%2==0);
  const bl=skel.bones,BM=new Float32Array(bl.length*16),m=new THREE.Matrix4();for(let j=0;j<bl.length;j++){bl[j].updateMatrix();m.multiplyMatrices(bl[j].matrix,skel.boneInverses[j]);BM.set(m.elements,j*16)}
  const pa=geo.attributes.position.array,si=geo.attributes.skinIndex.array,sw=geo.attributes.skinWeight.array,o=new Float32Array(SKI.length*3);
  for(let q=0;q<SKI.length;q++){const i=SKI[q],x=pa[i*3],y=pa[i*3+1],z=pa[i*3+2];let X=0,Y=0,Z=0;for(let k=0;k<4;k++){const w=sw[i*4+k];if(!w)continue;const e=si[i*4+k]*16;X+=w*(BM[e]*x+BM[e+4]*y+BM[e+8]*z+BM[e+12]);Y+=w*(BM[e+1]*x+BM[e+5]*y+BM[e+9]*z+BM[e+13]);Z+=w*(BM[e+2]*x+BM[e+6]*y+BM[e+10]*z+BM[e+14])}o[q*3]=X;o[q*3+1]=Y;o[q*3+2]=Z}
  return o}
const lowY=o=>{let a=9;for(let i=1;i<o.length;i+=3)if(o[i]<a)a=o[i];return a};
function skinPts(){if(SKP&&SKP.m===cur)return SKP.p;const p=cur.k.map(k=>skinAt(k));SKP={m:cur,p};return p}
// упражнения на коврике: таз опускаем или поднимаем, пока тело не ляжет на коврик (верх коврика 2 см)
function toFloor(m){if(m.nofloor||!(m.eq||[]).some(e=>e[0]=='mat'))return;m.k=m.k.map(k=>({...k,p:[...k.p]}));
  for(const k of m.k){const back=k.p[2]<-30;for(let it=0;it<4;it++){const y=lowY(skinAt(k));let d=0;if(back&&y>.028)d=-(y-.016);else if(y<-.008)d=-.006-y;if(Math.abs(d)<.004)break;k.p[0]+=Math.max(-.12,Math.min(.12,d))}}}
// опору двигаем по её тонкой оси до касания с телом; grow — опора стоит на полу: меняем её высоту
function fitTo(b,o={}){try{return fitIn(b,o)}catch(e){return v3()}}
function fitIn(b,o){const L=skinPts(),pr=b.geometry.parameters,h=[pr.width/2,pr.height/2,pr.depth/2];b.updateMatrix();const inv=b.matrix.clone().invert(),th=h.indexOf(Math.min(...h)),r=[0,1,2].filter(i=>i!=th),t=v3(),D=[];
  for(const P of L)for(let i=0;i<P.length;i+=3){t.set(P[i],P[i+1],P[i+2]).applyMatrix4(inv);const a=[t.x,t.y,t.z];if(Math.abs(a[r[0]])>h[r[0]]*.94||Math.abs(a[r[1]])>h[r[1]]*.94||Math.abs(a[th])>h[th]+.3)continue;D.push(a[th])}
  if(D.length<15)return v3();const s=D.reduce((q,x)=>q+(x>0?1:-1),0)>=0?1:-1,g=D.map(x=>s*x-h[th]).filter(x=>x>-2*h[th]+.004).sort((a,c)=>a-c);if(!g.length)return v3();
  const lim=o.lim??.15,d=Math.max(-lim,Math.min(lim,g[Math.floor(g.length*.004)]+(o.sink??.004))),ax=[AX,AY,AZ][th].clone().applyQuaternion(b.quaternion);
  if(o.grow&&s>0&&Math.abs(ax.y)>.98){const k='xyz'[th],H=2*h[th]*b.scale[k];b.scale[k]=(H+d)/(2*h[th]);b.position.y+=d/2;return v3(0,d,0)}
  ax.multiplyScalar(s*d);b.position.add(ax);return ax}
/* ---------- снаряды ---------- */
const MT={};const mat=(k,c,r=.5,m=0)=>MT[k]||(MT[k]=new THREE.MeshStandardMaterial({color:new THREE.Color(c).convertSRGBToLinear(),roughness:r,metalness:m}));
const steel=()=>mat('s','#aab7b9',.32,.75),iron=()=>mat('i','#23292d',.6,.2),pad=()=>mat('p','#2d3a40',.85),frame=()=>mat('f','#e8ddc8',.55),red=()=>mat('r','#d9472b',.6),cab=()=>mat('c','#11181a',.9);
const cyl=(r,h,m,r2=r,n=20)=>new THREE.Mesh(new THREE.CylinderGeometry(r,r2,h,n),m),bx=(x,y,z,m)=>new THREE.Mesh(new THREE.BoxGeometry(x,y,z),m);
const along=(o,d)=>{o.quaternion.setFromUnitVectors(AY,d.clone().normalize());return o};
const rod=(a,b,r,m)=>{const d=b.clone().sub(a),o=cyl(r,1,m,r,10);o.scale.y=d.length();o.position.copy(a).addScaledVector(d,.5);return along(o,d)};
function barbell(len=1.7,pl=.21,w=1){const g=new THREE.Group();g.add(cyl(.0135,len,steel()));for(const s of[-1,1]){const x=len/2-.17;[[pl,.035,red()],[pl*.72,.03,iron()]].slice(0,w?2:0).forEach(([r,t,m],i)=>{const p=cyl(r,t,m,r,32);p.position.y=s*(x+i*.036);g.add(p);const h=cyl(r*.35,t+.006,steel(),r*.35,24);h.position.y=p.position.y;g.add(h)});const c=cyl(.024,.2,steel());c.position.y=s*(x+.06);g.add(c)}return g}
function dumbbell(){const g=new THREE.Group();g.add(cyl(.014,.16,steel()));for(const s of[-1,1]){[[.052,.03],[.06,.035],[.046,.02]].forEach(([r,t],i)=>{const p=cyl(r,t,i==1?red():iron(),r,24);p.position.y=s*(.07+[0,.033,.06][i]);g.add(p)})}return g}
const EQ={ // каждый снаряд возвращает функцию обновления
bb:(o,W0)=>{const g=barbell(o.len||1.7,o.pl||.21);eqG.add(g);return W=>{g.position.copy(W.gL).add(W.gR).multiplyScalar(.5);along(g,W.gL.clone().sub(W.gR))}},
ez:()=>EQ.bb({len:1.15,pl:.13}),
short:()=>{const g=cyl(.0155,.62,steel());eqG.add(g);return W=>{g.position.copy(W.gL).add(W.gR).multiplyScalar(.5);along(g,W.gL.clone().sub(W.gR))}},
db:o=>{const a=o.one?['R']:['L','R'],g=a.map(()=>{const d=dumbbell();eqG.add(d);return d});return W=>a.forEach((s,i)=>{g[i].position.copy(W['g'+s]);along(g[i],W['t'+s])})},
hang:()=>{const g=dumbbell();g.scale.setScalar(1.3);eqG.add(g);return W=>{g.position.copy(W.gL).add(W.gR).multiplyScalar(.5);g.position.y-=.1;along(g,AY)}},
goblet:()=>{const g=dumbbell();g.scale.setScalar(1.35);eqG.add(g);return W=>{g.position.copy(W.gL).add(W.gR).multiplyScalar(.5);g.position.y-=.05;along(g,v3(0,1,0).applyQuaternion(W.Q3))}},
back:()=>{const g=barbell();eqG.add(g);return W=>{g.position.copy(W.bar);along(g,AX)}},
hipbar:()=>{const g=barbell();eqG.add(g);return W=>{g.position.copy(W.pel).add(v3(0,-.0,.115).applyQuaternion(W.Q0));along(g,AX)}},
smith:(o,W0)=>{const f=EQ[o.back?'back':'bb'](o,W0),z=(o.back?W0.bar:W0.gL).z;for(const s of[-1,1])eqG.add(rod(v3(s*.72,0,z),v3(s*.72,2.15,z),.018,frame()));return f},
cable:o=>{const pts=o.at,two=o.two,L=[];(two?['L','R']:['M']).forEach(s=>{const c=cyl(.004,1,cab(),.004,6);eqG.add(c);const h=o.h=='rope'||o.ank?null:o.h=='d'||two?cyl(.014,.13,steel()):cyl(.014,o.hw||.5,steel());if(h)eqG.add(h);const p=arr(pts);if(two)p.x*=s=='L'?1:-1;const pu=cyl(.05,.03,iron());pu.rotation.z=Math.PI/2;pu.position.copy(p);eqG.add(pu);if(o.col){const q=v3(o.col[0],0,o.col[1]);eqG.add(rod(q,v3(q.x,p.y+.06,q.z),.03,frame()));eqG.add(rod(v3(q.x,p.y+.06,q.z),v3(p.x,p.y+.06,p.z),.026,frame()))}else eqG.add(rod(v3(p.x,0,p.z+Math.sign(p.z||1)*.06),v3(p.x,2.25,p.z+Math.sign(p.z||1)*.06),.028,frame()));L.push([s,c,h,p])});
  const rp=o.h=='rope'?[cyl(.012,1,frame()),cyl(.012,1,frame())]:[];rp.forEach(r=>eqG.add(r));return W=>L.forEach(([s,c,h,p])=>{const g=o.ank?W['ft'+o.ank].clone().add(v3(0,.05,0)):s=='M'?(o.one?W['g'+o.one].clone():W.gL.clone().add(W.gR).multiplyScalar(.5)):W['g'+s].clone();let e=g;if(h){h.position.copy(g);along(h,s=='M'&&!o.one&&o.h!='d'?AX:W['t'+(s=='M'?(o.one||'R'):s)])}if(rp.length){e=g.clone().add(p.clone().sub(g).normalize().multiplyScalar(.16));['L','R'].forEach((q,i)=>{const d=W['g'+q].clone().sub(e);rp[i].scale.y=d.length()+.05;rp[i].position.copy(e).addScaledVector(d,.5);along(rp[i],d)})}const d=p.clone().sub(e);c.scale.y=d.length();c.position.copy(e).addScaledVector(d,.5);along(c,d)})},
lever:o=>{const a=arr(o.at),L=(o.one?['R']:['L','R']).map(s=>{const p=a.clone();p.x*=s=='L'?1:-1;const r=cyl(.02,1,frame(),.02,10),h=cyl(.016,.14,iron());eqG.add(r,h);const j=cyl(.04,.05,iron());j.rotation.z=Math.PI/2;j.position.copy(p);eqG.add(j);return[s,p,r,h]});return W=>L.forEach(([s,p,r,h])=>{const g=W['g'+s],d=g.clone().sub(p);r.scale.y=d.length();r.position.copy(p).addScaledVector(d,.5);along(r,d);h.position.copy(g);along(h,W['t'+s])})},
bench:(o,W)=>{const q=W.Q3.clone(),n=v3(0,0,1).applyQuaternion(q),u=v3(0,1,0).applyQuaternion(q),sg=o.face?1:-1,l=o.len||.86,c=W.pel.clone().addScaledVector(u,o.up??.33).addScaledVector(n,sg*(o.d??.105));const b=bx(.29,l,.06,pad());b.quaternion.copy(q);b.position.copy(c).addScaledVector(n,sg*.03);eqG.add(b);if(!o.nofit)c.add(fitTo(b));
  if(!o.noseat){const s=bx(.31,.06,o.sl||.36,pad());s.position.set(0,W.pel.y-(o.sy??.115),W.pel.z+(o.sz??.13));if(o.st)s.rotation.x=o.st*D2;eqG.add(s);if(!o.nofit)fitTo(s)}const lo=Math.min(...[l/2,-l/2].map(k=>c.y+u.y*k));for(const k of[-.36,.36]){const p=c.clone().addScaledVector(u,k*l*.95).addScaledVector(n,sg*.07);eqG.add(rod(p,v3(p.x,0,p.z),.022,frame()));eqG.add(rod(v3(-.24,.02,p.z),v3(.24,.02,p.z),.02,frame()))}return null},
seat:(o,W)=>{const s=bx(o.w||.36,.06,o.l||.38,pad());s.position.set(o.x||0,W.pel.y-(o.d??.115),W.pel.z+(o.z??.1));if(!o.nofit)fitTo(s);eqG.add(s,rod(v3(o.x||0,0,s.position.z),v3(o.x||0,s.position.y,s.position.z),.035,frame()));return null},
box:(o)=>{const b=bx(...o.s,o.m?frame():pad());b.position.set(...o.at);if(o.r)b.rotation.x=o.r*D2;eqG.add(b);if(o.fit)fitTo(b,{grow:o.fit==2});const p=b.position;if(o.leg){eqG.add(rod(v3(p.x,0,p.z),p.clone(),.03,frame()))}return null},
pull:(o,W)=>{const y=W.gL.y,z=W.gL.z;if(!o.par)eqG.add(rod(v3(-.62,y,z),v3(.62,y,z),.016,steel()));else for(const s of['L','R'])eqG.add(rod(v3(W['g'+s].x,y,z-.1),v3(W['g'+s].x,y,z+.1),.016,steel())),eqG.add(rod(v3(-.62,y,z-.1),v3(.62,y,z-.1),.016,steel()));for(const s of[-1,1])eqG.add(rod(v3(s*.62,0,z-(o.par?.1:0)),v3(s*.62,y+.03,z-(o.par?.1:0)),.028,frame()));return null},
dip:(o,W)=>{for(const s of['L','R']){const g=W['g'+s];eqG.add(rod(v3(g.x,g.y,g.z-.28),v3(g.x,g.y,g.z+.22),.018,steel()),rod(v3(g.x,g.y,g.z-.28),v3(g.x,0,g.z-.34),.026,frame()))}return null},
shin:o=>{const r=cyl(.05,.42,pad());r.rotation.z=Math.PI/2;eqG.add(r);const piv=arr(o.piv||[0,0,0]),L=[-1,1].map(()=>{const l=cyl(.018,1,frame());eqG.add(l);return l});return W=>{const f=o.one?W['ft'+o.one].clone():W.ftL.clone().add(W.ftR).multiplyScalar(.5),n=v3(0,0,1).applyQuaternion(W['Qs'+(o.one||'R')]);f.addScaledVector(n,(o.back?-1:1)*.085);f.add(v3(0,.05,0).applyQuaternion(W['Qs'+(o.one||'R')]));r.position.copy(f);const k=o.one?W['sh'+o.one]:W.shL.clone().add(W.shR).multiplyScalar(.5);L.forEach((l,i)=>{const x=(i*2-1)*.22,a=v3(x,k.y,k.z),b=v3(x,f.y,f.z),d=b.clone().sub(a);l.scale.y=d.length();l.position.copy(a).addScaledVector(d,.5);along(l,d)})}},
sled:o=>{const g=new THREE.Group(),p=bx(.62,.04,.42,iron());g.add(p);const m=[-1,1].map(s=>{const c=cyl(.17,.07,red(),.17,28);c.rotation.z=Math.PI/2;c.position.set(s*.37,-.12,0);g.add(c);return c});eqG.add(g);const d=v3(0,Math.sin(o.a*D2),Math.cos(o.a*D2));for(const s of[-1,1])eqG.add(rod(v3(s*.34,o.y,0).addScaledVector(d,.3),v3(s*.34,o.y,0).addScaledVector(d,1.15),.022,frame()));return W=>{const f=W.ftL.clone().add(W.ftR).multiplyScalar(.5);f.x=0;g.position.copy(f).add(v3(0,-.07,.05).applyQuaternion(W.QfR));g.quaternion.copy(qa(AX,o.fp))}},
kneepad:()=>{const r=cyl(.055,.44,pad());r.rotation.z=Math.PI/2;eqG.add(r);const c=cyl(.14,.06,red(),.14,28);c.rotation.z=Math.PI/2;eqG.add(c);return W=>{const k=W.shL.clone().add(W.shR).multiplyScalar(.5);r.position.set(0,k.y+.105,k.z-.05);c.position.set(.0,k.y+.105,k.z+.16)}},
thighpad:(o,W)=>{const r=cyl(.055,.46,pad());r.rotation.z=Math.PI/2;r.position.set(0,W.shL.y+.09,W.shL.z-.1);eqG.add(r);eqG.add(rod(v3(0,0,W.shL.z-.1),v3(0,W.shL.y+.09,W.shL.z-.1),.024,frame()));return null},
mat:(o)=>{const m=bx(.7,.02,1.75,mat('m','#3d3a8c',.95));m.position.set(0,.01,o.z||0);eqG.add(m);return null},
wheel:()=>{const c=cyl(.09,.05,red(),.09,28);c.rotation.z=Math.PI/2;const r=cyl(.014,.3,steel());r.rotation.z=Math.PI/2;eqG.add(c,r);return W=>{const g=W.gL.clone().add(W.gR).multiplyScalar(.5);c.position.copy(g);r.position.copy(g)}},
band:(o,W0)=>{const c=cyl(.012,1,red());eqG.add(c);return W=>{const a=W0.gL.clone().add(W0.gR).multiplyScalar(.5),b=W.ftL.clone().add(W.ftR).multiplyScalar(.5),d=b.clone().sub(a);c.scale.y=d.length();c.position.copy(a).addScaledVector(d,.5);along(c,d)}},
plate:()=>{const c=cyl(.15,.035,red(),.15,32),h=cyl(.05,.04,steel());eqG.add(c,h);return W=>{const p=W.gL.clone().add(W.gR).multiplyScalar(.5),n=v3(0,0,1).applyQuaternion(W.Q3);[c,h].forEach(q=>{q.position.copy(p);along(q,n)})}},
wall:o=>{const b=bx(1.1,1.9,.06,frame());b.position.set(0,.95,o.z);fitTo(b,{sink:.002});eqG.add(b);return null}
};
/* ---------- запасная отрисовка на процессоре: когда браузер не даёт видеокарту ---------- */
let palV=0;
function Soft(){
  const cv=document.createElement('canvas'),cx=cv.getContext('2d'),GM=new Uint8Array(1025),LN=new Float32Array(256);for(let i=0;i<=1024;i++){const x=i/1024;GM[i]=Math.round(255*(x<=.0031308?12.92*x:1.055*Math.pow(x,1/2.4)-.055))}for(let i=0;i<256;i++){const x=i/255;LN[i]=x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4)}
  let CW=2,CH=2,W=0,H=0,img=null,px=null,zb=null,sc=1.3,ft=30,fr=0,dead=false;const B=new Map(),PV=new THREE.Matrix4(),tex=new Map(),CM=new Float32Array(32*16*4);let cmV='',mk=null;
  const L1=[-1.6,2.6,3],L2=[2.4,1.6,-2.6];for(const l of[L1,L2]){const n=Math.hypot(...l);for(let i=0;i<3;i++)l[i]/=n}
  const SK=[1*.78,.949*.78,.886*.78],GR=[.173*.78,.192*.78,.439*.78],C1=[.95,.941*.95,.863*.95],C2=[.769*.5,.753*.5,1*.5];
  const need=(k,n)=>{let b=B.get(k);if(!b||b.n!==n){b={n,x:new Float32Array(n),y:new Float32Array(n),z:new Float32Array(n),r:new Float32Array(n),g:new Float32Array(n),b:new Float32Array(n)};B.set(k,b)}return b};
  // вершины: перенос, проекция, свет. M — матрицы костей (или одна)
  function verts(b,P,N,ns,M,si,sw,fn){const p=PV.elements,n=b.n,hx=W/2,hy=H/2;
    for(let i=0,j=0,k=0;i<n;i++,j+=3,k+=4){let a0,a1,a2,a4,a5,a6,a8,a9,a10,a12,a13,a14;
      if(si){a0=a1=a2=a4=a5=a6=a8=a9=a10=a12=a13=a14=0;for(let q=0;q<4;q++){const w=sw[k+q];if(w<.004)continue;const m=si[k+q]*12;a0+=M[m]*w;a1+=M[m+1]*w;a2+=M[m+2]*w;a4+=M[m+3]*w;a5+=M[m+4]*w;a6+=M[m+5]*w;a8+=M[m+6]*w;a9+=M[m+7]*w;a10+=M[m+8]*w;a12+=M[m+9]*w;a13+=M[m+10]*w;a14+=M[m+11]*w}}
      else{a0=M[0];a1=M[1];a2=M[2];a4=M[3];a5=M[4];a6=M[5];a8=M[6];a9=M[7];a10=M[8];a12=M[9];a13=M[10];a14=M[11]}
      let x=P[j],y=P[j+1],z=P[j+2],u=N[j]*ns,v=N[j+1]*ns,w=N[j+2]*ns;if(fn){const d=fn[i];if(d){x-=u*d;y-=v*d;z-=w*d}}
      const X=a0*x+a4*y+a8*z+a12,Y=a1*x+a5*y+a9*z+a13,Z=a2*x+a6*y+a10*z+a14;let nx=a0*u+a4*v+a8*w,ny=a1*u+a5*v+a9*w,nz=a2*u+a6*v+a10*w;const l=1/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);nx*=l;ny*=l;nz*=l;
      const iw=1/(p[3]*X+p[7]*Y+p[11]*Z+p[15]);b.x[i]=(1+(p[0]*X+p[4]*Y+p[8]*Z+p[12])*iw)*hx;b.y[i]=(1-(p[1]*X+p[5]*Y+p[9]*Z+p[13])*iw)*hy;b.z[i]=iw>0?(p[2]*X+p[6]*Y+p[10]*Z+p[14])*iw:9;
      const h=.5*ny+.5;let d1=nx*L1[0]+ny*L1[1]+nz*L1[2],d2=nx*L2[0]+ny*L2[1]+nz*L2[2];if(d1<0)d1=0;if(d2<0)d2=0;b.r[i]=GR[0]+(SK[0]-GR[0])*h+C1[0]*d1+C2[0]*d2;b.g[i]=GR[1]+(SK[1]-GR[1])*h+C1[1]*d1+C2[1]*d2;b.b[i]=GR[2]+(SK[2]-GR[2])*h+C1[2]*d1+C2[2]*d2}}
  const enc=(b,n)=>{for(let i=0;i<n;i++){let r=b.r[i]*1024,q=b.g[i]*1024,l=b.b[i]*1024;b.r[i]=GM[r>1024?1024:r|0];b.g[i]=GM[q>1024?1024:q|0];b.b[i]=GM[l>1024?1024:l|0]}};
  // треугольники с цветом в вершинах; side: 0 — только лицевые, 1 — обе стороны
  function fill(b,I,nI,side){const X=b.x,Y=b.y,Z=b.z,R_=b.r,G_=b.g,B_=b.b;
    for(let t=0;t<nI;t+=3){let i=I?I[t]:t,j=I?I[t+1]:t+1,k=I?I[t+2]:t+2;let x0=X[i],y0=Y[i],x1=X[j],y1=Y[j],x2=X[k],y2=Y[k];let ar=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0),bk=1;if(ar===0||ar!==ar)continue;if(ar>0){if(!side)continue;bk=.42;let q=j;j=k;k=q;q=x1;x1=x2;x2=q;q=y1;y1=y2;y2=q;ar=-ar}
      const mx=x0<x1?(x0<x2?x0:x2):(x1<x2?x1:x2),Mx=x0>x1?(x0>x2?x0:x2):(x1>x2?x1:x2),my=y0<y1?(y0<y2?y0:y2):(y1<y2?y1:y2),My=y0>y1?(y0>y2?y0:y2):(y1>y2?y1:y2);let ax=Math.ceil(mx-.5),bx_=Math.floor(Mx-.5),ay=Math.ceil(my-.5),by=Math.floor(My-.5);if(ax<0)ax=0;if(ay<0)ay=0;if(bx_>=W)bx_=W-1;if(by>=H)by=H-1;if(ax>bx_||ay>by)continue;
      const iv=1/ar,z0=Z[i],z1=Z[j],z2=Z[k];if(z0>1||z1>1||z2>1)continue;const e0x=-(y2-y1)*iv,e0y=(x2-x1)*iv,e1x=-(y0-y2)*iv,e1y=(x0-x2)*iv,sx=ax+.5,sy=ay+.5;let w0r=((x2-x1)*(sy-y1)-(y2-y1)*(sx-x1))*iv,w1r=((x0-x2)*(sy-y2)-(y0-y2)*(sx-x2))*iv;
      const zx=e0x*(z0-z2)+e1x*(z1-z2),r2=R_[k],g2=G_[k],b2=B_[k],r0=R_[i]-r2,g0=G_[i]-g2,b0=B_[i]-b2,r1=R_[j]-r2,g1=G_[j]-g2,b1=B_[j]-b2;
      for(let y=ay;y<=by;y++,w0r+=e0y,w1r+=e1y){let w0=w0r,w1=w1r,o=y*W+ax,z=z2+w0*(z0-z2)+w1*(z1-z2);for(let x=ax;x<=bx_;x++,o++,w0+=e0x,w1+=e1x,z+=zx)if(w0>=0&&w1>=0&&w0+w1<=1&&z<zb[o]){zb[o]=z;px[o]=0xff000000|((b2+w0*b0+w1*b1)*bk&255)<<16|((g2+w0*g0+w1*g1)*bk&255)<<8|(r2+w0*r0+w1*r1)*bk&255}}}}
  // треугольники с картинкой: smp(u,v,свет) возвращает цвет точки
  function fillT(b,I,U,smp){const X=b.x,Y=b.y,Z=b.z,R_=b.r,G_=b.g,B_=b.b;for(let t=0;t<I.length;t+=3){const i=I[t],j=I[t+1],k=I[t+2],x0=X[i],y0=Y[i],x1=X[j],y1=Y[j],x2=X[k],y2=Y[k],ar=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(!(ar<0))continue;
      const ax=Math.max(0,Math.ceil(Math.min(x0,x1,x2)-.5)),bx_=Math.min(W-1,Math.floor(Math.max(x0,x1,x2)-.5)),ay=Math.max(0,Math.ceil(Math.min(y0,y1,y2)-.5)),by=Math.min(H-1,Math.floor(Math.max(y0,y1,y2)-.5)),iv=1/ar;
      for(let y=ay;y<=by;y++)for(let x=ax;x<=bx_;x++){const w0=((x2-x1)*(y+.5-y1)-(y2-y1)*(x+.5-x1))*iv,w1=((x0-x2)*(y+.5-y2)-(y0-y2)*(x+.5-x2))*iv,w2=1-w0-w1;if(w0<0||w1<0||w2<0)continue;const z=w0*Z[i]+w1*Z[j]+w2*Z[k],o=y*W+x;if(z>=zb[o]||z>1)continue;zb[o]=z;px[o]=smp(w0*U[i*2]+w1*U[j*2]+w2*U[k*2],w0*U[i*2+1]+w1*U[j*2+1]+w2*U[k*2+1],w0*R_[i]+w1*R_[j]+w2*R_[k],w0*G_[i]+w1*G_[j]+w2*G_[k],w0*B_[i]+w1*B_[j]+w2*B_[k],w0,w1,w2,i,j,k)}}}
  const pack3=(r,g_,b)=>{r*=1024;g_*=1024;b*=1024;return 0xff000000|GM[b>1024?1024:b|0]<<16|GM[g_>1024?1024:g_|0]<<8|GM[r>1024?1024:r|0]};
  const pixels=im=>{let t=tex.get(im);if(!t){const k=document.createElement('canvas');k.width=im.width;k.height=im.height;const q=k.getContext('2d');q.drawImage(im,0,0);t={w:im.width,h:im.height,d:q.getImageData(0,0,im.width,im.height).data};tex.set(im,t)}return t};
  const m12=(m,o,k)=>{const q=m.elements;o[k]=q[0];o[k+1]=q[1];o[k+2]=q[2];o[k+3]=q[4];o[k+4]=q[5];o[k+5]=q[6];o[k+6]=q[8];o[k+7]=q[9];o[k+8]=q[10];o[k+9]=q[12];o[k+10]=q[13];o[k+11]=q[14]},one=new Float32Array(12),BM=new Float32Array(12*64),tm=new THREE.Matrix4();
  const P4=(r,i)=>{const k=(r*32+i)*4,s=x=>(PD[k+x]/255)**2;return[s(0),s(1),s(2),PD[k+3]/255]};
  let ab=null,abV='',cutD=null,cutK='';
  function drawAnat(){const n=AN.m.length/3,b=need(anat,n),gw=uni.uGlow.value,V=palV+'|'+uni.uSel.value;if(!ab||ab.n!==n){ab={n,c:new Float32Array(n*4)};abV=''}
    if(abV!==V){abV=V;const fr_=x=>x-Math.floor(x),ch={};for(let i=0;i<n;i++){const g_=AN.m[i*3],pt=AN.m[i*3+1],ao=AN.m[i*3+2]/255,k=g_*256+pt;let c=ch[k];if(!c){const u=P4(0,g_),s=P4(2,g_),f=g_<LABS.length?.90+.22*fr_(Math.sin(pt*12.9898)*43758.5453):1,h=.88+.2*fr_(Math.sin(pt*78.233)*12543.123);c=[0,1,2].map(q=>s[q]*f*(1-u[3])+u[q]*h*u[3]);if(pt===uni.uSel.value)c=c.map((q,j)=>q*.2+[1,.86,.42][j]*.8);c.push(u[3]);ch[k]=c}
      let c0=c[0],c1=c[1],c2=c[2];const tn=AN.tn&&g_<LABS.length?AN.tn[i]:0;if(tn>.05){const tc=P4(2,LABS.length+1),w=Math.min(1,tn*1.4)*(1-c[3]);c0+=(tc[0]-c0)*w;c1+=(tc[1]-c1)*w;c2+=(tc[2]-c2)*w}
      ab.c[i*4]=c0*(.26+.74*ao);ab.c[i*4+1]=c1*(.17+.83*ao);ab.c[i*4+2]=c2*(.17+.83*ao);ab.c[i*4+3]=c[3]*ao}}
    const G=anat.geometry.attributes;verts(b,G.position.array,G.normal.array,1/127,BM,G.skinIndex.array,G.skinWeight.array);const c=ab.c;for(let i=0,k=0;i<n;i++,k+=4){const e_=c[k+3]*gw;b.r[i]=(b.r[i]+e_)*c[k];b.g[i]=(b.g[i]+e_)*c[k+1];b.b[i]=(b.b[i]+e_)*c[k+2]}enc(b,n);const I=anat.geometry.index.array;fill(b,I,I.length,1)}
  function drawFeet(){const G=feet.geometry.attributes,n=G.position.count,b=need(feet,n),c=feet.material.color,co=G.color.array;verts(b,G.position.array,G.normal.array,1,BM,G.skinIndex.array,G.skinWeight.array);for(let i=0;i<n;i++){b.r[i]*=c.r*co[i*3];b.g[i]*=c.g*co[i*3+1];b.b[i]*=c.b*co[i*3+2]}enc(b,n);const I=feet.geometry.index.array;fill(b,I,I.length,0)}
  function drawBody(){const G=geo.attributes,n=G.position.count,b=need(body,n),cut=uni.uCut.value>.5,AC=G.aCut.array;let d=null;if(cut){if(!cutD||cutD.length!==n){cutD=new Float32Array(n);for(let i=0;i<n;i++){const t=Math.min(1,Math.max(0,-AC[i]/.012));cutD[i]=G.aIns.array[i]*t*t*(3-2*t)}}d=cutD}
    verts(b,G.position.array,G.normal.array,1,BM,G.skinIndex.array,G.skinWeight.array,d);const im=uni.uMask.value&&uni.uMask.value.image;if(!im)return;if(!mk||mk.im!==im)mk={im,...pixels(im)};
    const V=palV+'|'+uni.uSh.value+uni.uMan.value;if(cmV!==V){cmV=V;const man=uni.uMan.value>.5,mc=P4(3,0);for(let l=0;l<LABS.length;l++){const q=P4(0,l);for(let r=0;r<9;r++){let a=r<3?q[3]*(r>0?uni.uSh.value:1):0,s=P4(1,r);if(man&&(r===0||r>5)){s=mc;if(r>5)a=0}const k=(l*16+r)*4;for(let j=0;j<3;j++)CM[k+j]=s[j]*(1-a)+q[j]*a;CM[k+3]=a}}}
    const D=mk.d,gw=uni.uGlow.value;fillT(b,geo.index.array,G.uv.array,(u,v,r,g_,l,w0,w1,w2,i,j,k)=>{if(cut&&w0*AC[i]+w1*AC[j]+w2*AC[k]<0)return pack3(.105*r,.03*g_,.026*l);const o=((1023-Math.min(1023,v*1024|0))*1024+Math.min(1023,u*1024|0))*4,c=((D[o]/10+.5|0)*16+(D[o+1]/20+.5|0))*4,s=D[o+2]/255,e_=CM[c+3]*gw;return pack3(CM[c]*s*(r+e_),CM[c+1]*s*(g_+e_),CM[c+2]*s*(l+e_))})}
  function drawMesh(m){const G=m.geometry.attributes,n=G.position.count,b=need(m.geometry,n),mt=m.material;m12(m.matrixWorld,one,0);
    if(mt.transparent){verts(b,G.position.array,G.normal.array,1,one);const I=m.geometry.index.array,U=G.uv.array;for(let t=0;t<I.length;t+=3){const i=I[t],j=I[t+1],k=I[t+2],X=b.x,Y=b.y,ar=(X[j]-X[i])*(Y[k]-Y[i])-(X[k]-X[i])*(Y[j]-Y[i]);if(!ar)continue;const ay=Math.max(0,Math.floor(Math.min(Y[i],Y[j],Y[k]))),by=Math.min(H-1,Math.ceil(Math.max(Y[i],Y[j],Y[k]))),ax=Math.max(0,Math.floor(Math.min(X[i],X[j],X[k]))),bx_=Math.min(W-1,Math.ceil(Math.max(X[i],X[j],X[k])));
        for(let y=ay;y<=by;y++)for(let x=ax;x<=bx_;x++){const w0=((X[k]-X[j])*(y+.5-Y[j])-(Y[k]-Y[j])*(x+.5-X[j]))/ar,w1=((X[i]-X[k])*(y+.5-Y[k])-(Y[i]-Y[k])*(x+.5-X[k]))/ar,w2=1-w0-w1;if(w0<0||w1<0||w2<0)continue;const u=w0*U[i*2]+w1*U[j*2]+w2*U[k*2]-.5,v=w0*U[i*2+1]+w1*U[j*2+1]+w2*U[k*2+1]-.5,d=Math.sqrt(u*u+v*v)*2;if(d>1)continue;const a=d<.45?.62-.32*d/.45:.30*(1-(d-.45)/.55);px[y*W+x]=(a*255|0)<<24|46<<16|14<<8|12}}return}
    verts(b,G.position.array,G.normal.array,1,one);const c=mt.color,I=m.geometry.index?m.geometry.index.array:null;
    if(mt.map&&mt.map.image){const T_=pixels(mt.map.image),D=T_.d;fillT(b,I,G.uv.array,(u,v,r,g_,l)=>{const o=(Math.min(T_.h-1,(1-v)*T_.h|0)*T_.w+Math.min(T_.w-1,Math.max(0,u*T_.w|0)))*4;return pack3(LN[D[o]]*r,LN[D[o+1]]*g_,LN[D[o+2]]*l)});return}
    const vc=mt.vertexColors&&G.color?G.color.array:null,k=mt.metalness?1-.82*mt.metalness:1,bs=mt.isMeshBasicMaterial;for(let i=0;i<n;i++){const l=bs?1:b.r[i],q=bs?1:b.g[i],z=bs?1:b.b[i];b.r[i]=l*c.r*k*(vc?vc[i*3]:1);b.g[i]=q*c.g*k*(vc?vc[i*3+1]:1);b.b[i]=z*c.b*k*(vc?vc[i*3+2]:1)}enc(b,n);fill(b,I,I?I.length:n,mt.side===THREE.DoubleSide?1:0)}
  const walk=(o,tr)=>{if(!o.visible)return;if(o.isMesh&&!!o.material.transparent===tr){if(o===anat)drawAnat();else if(o===body)drawBody();else if(o===feet)drawFeet();else drawMesh(o)}for(const c of o.children)walk(c,tr)};
  return{soft:true,domElement:cv,info:{programs:[]},setPixelRatio(){},setSize(w,h){CW=w;CH=h},dispose(){dead=true;B.clear()},forceContextLoss(){},getContext:()=>({isContextLost:()=>dead}),scale:s=>{sc=s},stat:()=>({ft,W,H}),
  render(s,c){const t0=performance.now(),w=Math.max(2,Math.round(CW*sc)),h=Math.max(2,Math.round(CH*sc));if(w!==W||h!==H){W=w;H=h;cv.width=W;cv.height=H;img=cx.createImageData(W,H);px=new Uint32Array(img.data.buffer);zb=new Float32Array(W*H)}px.fill(0);zb.fill(1e9);
    s.updateMatrixWorld();c.updateMatrixWorld();c.matrixWorldInverse.getInverse?c.matrixWorldInverse.copy(c.matrixWorld).invert():0;PV.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);C.BN.forEach((b,i)=>m12(tm.multiplyMatrices(bones[b].matrixWorld,skel.boneInverses[i]),BM,i*12));
    walk(s,true);walk(s,false);cx.putImageData(img,0,0);ft+=(performance.now()-t0-ft)*.2;if(++fr%12===0){const mxs=Math.min(2,Math.max(1,window.devicePixelRatio||1)*1.35);if(ft>48&&sc>.75)sc=Math.max(.75,sc*.88);else if(ft<26&&sc<mxs)sc=Math.min(mxs,sc*1.1)}}}}
return{get C(){return C},get J(){return J},v3,qa,EQ,pose,mix,D2,
async init(o={}){dpr=o.dpr||2;if(R){try{ro.disconnect();R.domElement.remove();R.dispose();R.forceContextLoss()}catch(e){}R=null;box=null;cur=null}for(const k in MT)delete MT[k];R=null;if(!o.soft)try{R=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:!!o.keep});if(R.getContext().isContextLost())R=null}catch(e){console.warn('Нет видеокарты, рисую на процессоре');R=null}if(!R)R=Soft();R.outputEncoding=THREE.sRGBEncoding;R.setPixelRatio(Math.min(window.devicePixelRatio||1,dpr));
  scene=new THREE.Scene();world=new THREE.Group();scene.add(world);eqG=new THREE.Group();world.add(eqG);scene.add(new THREE.HemisphereLight(0xfff2e2,0x2c3170,.78));const k=new THREE.DirectionalLight(0xfff0dc,.95);k.position.set(-1.6,2.6,3);scene.add(k);const b=new THREE.DirectionalLight(0xc4c0ff,.5);b.position.set(2.4,1.6,-2.6);scene.add(b);
  const gc=document.createElement('canvas');gc.width=gc.height=128;const gx=gc.getContext('2d'),gg=gx.createRadialGradient(64,64,4,64,64,64);gg.addColorStop(0,'rgba(8,8,34,.62)');gg.addColorStop(.45,'rgba(8,8,34,.30)');gg.addColorStop(1,'rgba(8,8,34,0)');gx.fillStyle=gg;gx.fillRect(0,0,128,128);const g=new THREE.Mesh(new THREE.PlaneGeometry(2.1,2.1),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(gc),transparent:true,depthWrite:false}));g.rotation.x=-Math.PI/2;world.add(g);cam=new THREE.PerspectiveCamera(24,1,.1,30);await load(o.on,o.fresh);
  const el=R.domElement;el.addEventListener('webglcontextlost',()=>o.lost?.());el.addEventListener('webglcontextrestored',()=>ask());el.style.cssText='display:block;width:100%;height:100%;touch-action:pan-y;outline:none';let d=null;
  el.addEventListener('pointerdown',e=>{d={x:e.clientX,y:e.clientY,r:ry,t:rx,m:0};idle=performance.now()});
  el.addEventListener('pointermove',e=>{if(!d)return;const x=e.clientX-d.x,y=e.clientY-d.y;d.m=Math.max(d.m,Math.hypot(x,y));ry=goal=d.r+x*.011;if(e.pointerType=='mouse')rx=Math.max(-.3,Math.min(.6,d.t+y*.004));idle=performance.now();ask()});
  const up=e=>{if(d&&d.m<8&&e.type=='pointerup'&&cb.pick)cb.pick(pick(e));d=null};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)ask()})},
mount(b,c={}){cb=c;if(box!==b){box=b;b.append(R.domElement);ro.disconnect();ro.observe(b)}size()},unmount(){box=null;ro.disconnect();R.domElement.remove()},
look(o){look(o);ask()},paint,shape(t){shape(t,gripOn??true);ask()},
play(m,o={}){cur=m;phase=o.phase??0;eqG.clear();shape(o.muscle??muscle,!m.open);SKP=null;try{toFloor(m)}catch(e){}const keys=m.k;const W0=pose(keys[0]);m.up=[];for(const[e,a]of m.eq||[]){const f=EQ[e](a||{},W0);if(f)m.up.push(f)}
  const pts=[];for(const k of[0,.5,1]){const W=pose(at(m,k));for(const n of['hd','pel','haL','haR','laL','laR','shL','shR','ftL','ftR','toeL','toeR','gL','gR'])pts.push(W[n].clone().add(n=='hd'?v3(0,.19,0).applyQuaternion(W.Q3):v3()));}
  const E0=(m.eq||[]).map(e=>e[0]);if(E0.includes('sled'))for(const k of[0,1]){const f=pose(at(m,k)).ftL;for(const y of[-.2,.2])pts.push(v3(.4,f.y+y,f.z+.12),v3(-.4,f.y+y,f.z+.12))}if(E0.some(e=>['back','frontbar','ez','bb','smith','hipbar'].includes(e)))for(const k of[0,1]){const W=pose(at(m,k)),g=E0.includes('hipbar')?W.pel:W.bar&&(E0.includes('back')||(E0.includes('smith')&&W.bar))?W.bar:W.gL,e=E0.includes('ez'),q=e?.13:.21,x=e?.5:.8;for(const s of[-x,x])for(const y of[-q,q])pts.push(v3(s,g.y+y,g.z))}
  if(0){for(const k of[0,1]){const W=pose(at(m,k)),g=(m.eq[0][0]=='hipbar'?W.pel:W.gL).clone();for(const s of[-1,1]){const q=g.clone();q.x=s*.72;pts.push(q)}}}
  view={pts,yaw:(m.cam?.[0]??35)*D2,tilt:(m.cam?.[1]??8)*D2};if(!o.keepView){ry=goal=-view.yaw;rx=view.tilt}size();ask()},
stand(o={}){this.play({k:[{p:[.886,0,0,0,0],a:{u:[.17,-1,.04],b:[0,0,1],e:14,g:'neu'},l:{k:[.105,.069,.01],p:[.12,0,1]}},{p:[.8855,.002,0,1.2,0],cl:1.5,a:{u:[.18,-1,.05],b:[0,0,1],e:17,g:'neu'},l:{k:[.105,.069,.01],p:[.12,0,1]}}],t:[2.4,0,2.4,.2],cam:[o.yaw??22,4],still:1,open:o.open},o)},
turn(d){goal=d*D2;idle=performance.now();ask()},spin(){goal+=Math.PI;ask()},pause(p){paused=p;last=0;ask()},get paused(){return paused},speed(s){speed=s},muscles:(on,fresh)=>loadAnat(on,fresh),get soft(){return!!(R&&R.soft)},stat:()=>R.stat?.(),lost:()=>!R||R.getContext().isContextLost(),good:()=>{const bad=R.info.programs.some(p=>p.diagnostics&&!p.diagnostics.runnable);if(bad&&FINE&&anat){FINE=0;const o=anat.material;anat.material=anatMat(0);o.dispose();ask();return true}return!bad},kind(k,h){if(h)headK=h;setKind(k);ask()},get parts(){return AN?.parts},sel(p){uni.uSel.value=p;ask()},quality(q){dpr=[0,1.4,2,3][q]||2;size()},cloth(x){uni.uSh.value=x},add(o){eqG.add(o)},glow(x){uni.uGlow.value=x},
shot(w,h){R.setPixelRatio(1);R.setSize(w,h,false);fit(w/h);R.render(scene,cam);const u=R.domElement.toDataURL('image/webp',.82);return u},frame(t){render(t)},get el(){return R.domElement}};
function pick(e){const b=R.domElement.getBoundingClientRect(),v=new THREE.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2);body.updateMatrixWorld();scene.updateMatrixWorld();
  // проекция вершин: быстрее, чем луч по скелетной сетке
  const an=kind=='anat'&&anat,ge=an?anat.geometry:geo,p=ge.attributes.position,si=ge.attributes.skinIndex,sw=ge.attributes.skinWeight,u=geo.attributes.uv,M=C.BN.map((b,i)=>new THREE.Matrix4().multiplyMatrices(bones[b].matrixWorld,skel.boneInverses[i])),q=v3(),t=v3(),o=v3();let bd=9,bi=-1;const cp=cam.position,ds=[];
  for(let i=0;i<p.count;i+=2){o.set(0,0,0);for(let k=0;k<4;k++){const w=sw.array[i*4+k];if(w>.02){t.fromBufferAttribute(p,i).applyMatrix4(M[si.array[i*4+k]]);o.addScaledVector(t,w)}}const z=o.distanceTo(cp);q.copy(o).project(cam);const d=Math.hypot((q.x-v.x)*b.width/b.height,q.y-v.y);if(d<(an?.022:.035))ds.push([z,i,d])}
  if(!ds.length)return null;ds.sort((a,b)=>a[0]-b[0]);const zm=ds[0][0];const c=ds.filter(x=>x[0]<zm+.06).sort((a,b)=>a[2]-b[2])[0];if(an){const g=AN.m[c[1]*3],q=AN.m[c[1]*3+1];return{g:LABS[g]||null,p:q,n:AN.parts[q][1]}}const im=uni.uMask.value.image;if(!C.px){const k=document.createElement('canvas');k.width=k.height=1024;const g=k.getContext('2d');g.drawImage(im,0,0);C.px=g.getImageData(0,0,1024,1024).data}
  const x=Math.min(1023,Math.floor(u.getX(c[1])*1024)),y=Math.min(1023,Math.floor((1-u.getY(c[1]))*1024));return{g:LABS[Math.round(C.px[(y*1024+x)*4]/10)]||null,p:-1}}
function at(m,t){const k=m.k;if(k.length==2)return mix(k[0],k[1],t);const n=(k.length-1)*Math.min(t,.9999),i=Math.floor(n);return mix(k[i],k[i+1],n-i)}
function fit(asp){if(!view)return;const tf=Math.tan(12*D2);world.rotation.set(0,ry,0);const q=new THREE.Quaternion().setFromAxisAngle(AY,ry),up=Math.sin(rx),co=Math.cos(rx);let a=1e9,b=-1e9,l=1e9,r=-1e9,zz=-9;for(const p0 of view.pts){const p=p0.clone().applyQuaternion(q),y=p.y*co-p.z*up,z=p.z*co+p.y*up;a=Math.min(a,y);b=Math.max(b,y);l=Math.min(l,p.x);r=Math.max(r,p.x);zz=Math.max(zz,z)}
  a-=.07;b+=.05;l-=.09;r+=.09;const cy=(a+b)/2,cx=(l+r)/2,d=Math.max((b-a)/2/tf,(r-l)/2/tf/asp)+Math.min(zz,.45)*.8;const f=v3(cx,0,0).add(v3(0,cy*co,-cy*up));cam.position.copy(f).add(v3(0,up*d,co*d));cam.lookAt(f);cam.aspect=asp;cam.updateProjectionMatrix()}
function size(){if(!box)return;const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;R.setPixelRatio(Math.min(window.devicePixelRatio||1,dpr));R.setSize(w,h,false);render(performance.now())}
function ease(t){return t*t*(3-2*t)}
/* темп как у живого атлета: опускание ровное и подконтрольное, подъём быстрый с замедлением у верхней точки */
function ecc(t){return .62*t+.38*ease(t)}
function con(t){const a=1-Math.pow(1-t,2.3);return .55*a+.45*ease(t)}
function render(now){if(!cur)return;const T=cur.t||[2.4,.25,1.2,.35],S=T[0]+T[1]+T[2]+T[3];let s=(phase%1)*S,x,ph;const iv=!!cur.inv;if(s<T[0]){x=iv?con(s/T[0]):ecc(s/T[0]);ph=0}else if((s-=T[0])<T[1]){x=1-.012*Math.sin(Math.PI*s/T[1]);ph=1}else if((s-=T[1])<T[2]){x=1-(iv?ecc(s/T[2]):con(s/T[2]));ph=2}else{x=.008*Math.sin(Math.PI*s/T[3]);ph=3}
  const W=pose(at(cur,x));for(const f of cur.up||[])f(W);if(uni)uni.uGlow.value=cur.still?.12:cur.inv?(ph==0?.55:ph==1?.7:.22):(ph==2?.6:ph==1?.45:.2);cb.phase?.(ph,x);if(box)fit(box.clientWidth/box.clientHeight);R.render(scene,cam);return W}
function ask(){if(!raf&&box)raf=requestAnimationFrame(loop)}
function loop(now){raf=0;if(!box||document.hidden)return;if(R.soft&&last&&now-last<(cur?.still&&Math.abs(goal-ry)<.003&&now-idle>400?140:58)){raf=requestAnimationFrame(loop);return}const dt=last?Math.min(R.soft?.16:.05,(now-last)/1000):0;last=now;let more=false;if(Math.abs(goal-ry)>.003){ry+=(goal-ry)*Math.min(1,dt*9+.02);more=true}
  if(cur&&!paused){const T=cur.t||[2.4,.25,1.2,.35];phase=(phase+dt*speed/(T[0]+T[1]+T[2]+T[3]))%1;more=true}render(now);if(more)ask();else last=0}
})();
