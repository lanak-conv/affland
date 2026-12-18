// AffLand — level 1 "Afterparty". Three.js r147 UMD, no build step.
{
const $ = s => document.querySelector(s);
THREE.ColorManagement.legacyMode = false;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Lana 17.12: on her phone the how-to showed keyboard keys — detect phones and tablets more robustly (iPadOS reports a Mac, in-app browsers drop media queries)
const TOUCH = !/[?&]touch=0/.test(location.search) && (matchMedia('(pointer: coarse)').matches || (matchMedia('(any-pointer: coarse)').matches && !matchMedia('(pointer: fine)').matches) || /[?&]touch=1/.test(location.search) || (navigator.maxTouchPoints>1 && (matchMedia('(hover: none)').matches || /Macintosh/.test(navigator.userAgent))) || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent));
if (TOUCH) document.body.classList.add('touch');
if (TOUCH) addEventListener('DOMContentLoaded',()=>{ const n=$('#dNext'); if (n) n.textContent='тап — дальше'; });
if (TOUCH && $('#dNext')) $('#dNext').textContent='тап — дальше';
const V3 = THREE.Vector3;

// ---------------- renderer / scene ----------------
const canvas = $('#c');
const renderer = new THREE.WebGLRenderer({canvas, antialias:false, powerPreference:'high-performance'});
const PR_MAX=Math.min(devicePixelRatio, TOUCH ? 1.35 : 1.5); let PR=Math.min(PR_MAX,1); renderer.setPixelRatio(PR);   /* Lana 17.12 «тупит»: Retina x2 drew 4x the pixels; auto starts at 1 and climbs if the machine keeps 57+ fps */
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.78;   // a real pub at 2 a.m.: pools of warm light, deep shadows
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x07060a);
scene.fog = new THREE.FogExp2(0x080b0c, 0.052);   // AffLand look: teal-black air, as in the HappyWan cutscenes
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new THREE.RoomEnvironment(), 0.04).texture;
const camera = new THREE.PerspectiveCamera(55, 1, 0.05, 80);

// ---------------- textures ----------------
const CVS=[];   // every painted canvas, so signs and screens can be repainted once the web fonts arrive (the script runs before they load)
function cvs(w, h, draw){ const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); c.__tex=[]; CVS.push({c,draw}); return c; }
if (document.fonts && document.fonts.load) Promise.all(['900 64px "Big Shoulders Display"','700 64px "Big Shoulders Display"','800 64px "Big Shoulders Display"','400 20px Inter','500 20px Inter','600 20px Inter'].map(f=>document.fonts.load(f).catch(()=>null)))
  .then(()=>{ for (const {c,draw} of CVS){ if (!c.__tex.length || c.__noRedraw) continue; const g=c.getContext('2d'); g.save(); g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,c.width,c.height); g.restore(); g.shadowBlur=0; g.globalAlpha=1; draw(g,c.width,c.height); for (const t of c.__tex) t.needsUpdate=true; } });
function tex(c, rep, srgb=true){ const t = new THREE.CanvasTexture(c); if (c.__tex) c.__tex.push(t); if (srgb) t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; if (rep){ t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; }
const rnd = (a=0,b=1)=>a+Math.random()*(b-a);

const woodC = cvs(1024, 1024, (g,w,h)=>{
  g.fillStyle='#2a1a12'; g.fillRect(0,0,w,h);
  const pw = 128;
  for (let x=0;x<w;x+=pw) for (let y=-rnd(0,400); y<h; y+=rnd(380,700)){
    const l = rnd(26,42); g.fillStyle=`hsl(${rnd(18,26)},${rnd(35,48)}%,${l*0.42}%)`; g.fillRect(x+1,y+1,pw-2,700);
    for (let k=0;k<40;k++){ g.strokeStyle=`rgba(0,0,0,${rnd(0.04,0.14)})`; g.lineWidth=rnd(0.5,2); g.beginPath(); const yy=y+rnd(0,700); g.moveTo(x,yy); g.bezierCurveTo(x+40,yy+rnd(-6,6),x+80,yy+rnd(-6,6),x+pw,yy+rnd(-4,4)); g.stroke(); }
    g.fillStyle='rgba(0,0,0,.55)'; g.fillRect(x,y,pw,2);
  }
  for (let x=0;x<w;x+=pw){ g.fillStyle='rgba(0,0,0,.6)'; g.fillRect(x,0,2,h); }
});
const brickC = cvs(1024, 1024, (g,w,h)=>{
  g.fillStyle='#1b1311'; g.fillRect(0,0,w,h);
  const bw=128, bh=48;
  for (let r=0;r*bh<h;r++) for (let c=-1;c*bw<w;c++){
    const x=c*bw+(r%2?bw/2:0), y=r*bh;
    g.fillStyle=`hsl(${rnd(8,18)},${rnd(30,45)}%,${rnd(13,22)}%)`; g.fillRect(x+4,y+4,bw-8,bh-8);
    for (let k=0;k<30;k++){ g.fillStyle=`rgba(${rnd()<.5?0:255},${rnd()<.5?0:200},${rnd()<.5?0:180},${rnd(0.02,0.07)})`; g.fillRect(x+rnd(4,bw-8),y+rnd(4,bh-8),rnd(2,10),rnd(2,6)); }
  }
});
const brickBump = cvs(512, 512, (g,w,h)=>{ g.fillStyle='#000'; g.fillRect(0,0,w,h); const bw=64,bh=24; for (let r=0;r*bh<h;r++) for (let c=-1;c*bw<w;c++){ const x=c*bw+(r%2?bw/2:0), y=r*bh; g.fillStyle=`rgb(${rnd(170,230)|0},0,0)`; g.fillRect(x+2,y+2,bw-4,bh-4);} });
function glowText(text, font, color, w=1024, h=256, blur=18){
  return cvs(w, h, (g)=>{ g.font=font; g.textAlign='center'; g.textBaseline='middle';
    { const W=g.measureText(text).width; if (W>w*0.92){ g.font=font.replace(/\d+px/,Math.floor(parseInt(font.match(/(\d+)px/)[1])*w*0.92/W)+'px'); } }
    g.shadowColor=color; g.shadowBlur=blur; g.fillStyle=color; for (let i=0;i<2;i++) g.fillText(text,w/2,h/2);
    g.shadowBlur=0; g.fillText(text,w/2,h/2); g.strokeStyle='#fff'; g.globalAlpha=.5; g.lineWidth=Math.max(2,parseInt(g.font.match(/(\d+)px/)[1])*0.025); g.strokeText(text,w/2,h/2); g.globalAlpha=1; });
}
const softDot = cvs(64,64,(g)=>{ const r=g.createRadialGradient(32,32,0,32,32,32); r.addColorStop(0,'rgba(255,255,255,1)'); r.addColorStop(.4,'rgba(255,255,255,.35)'); r.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=r; g.fillRect(0,0,64,64); });
const softTex = tex(softDot);
const smokeC = cvs(128,128,(g)=>{ for (let i=0;i<14;i++){ const x=rnd(30,98), y=rnd(30,98), r=rnd(14,34); const gr=g.createRadialGradient(x,y,0,x,y,r); gr.addColorStop(0,'rgba(255,255,255,.22)'); gr.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=gr; g.fillRect(0,0,128,128);} });
const smokeTex = tex(smokeC);

// ---------------- materials ----------------
const M = {
  floor: new THREE.MeshStandardMaterial({map:tex(woodC,[6,4]), roughness:0.42, metalness:0.0, envMapIntensity:0.25}),
  brick: new THREE.MeshStandardMaterial({map:tex(brickC,[5,1.6]), bumpMap:tex(brickBump,[5,1.6],false), bumpScale:0.05, roughness:0.92, envMapIntensity:0.15}),
  ceil: new THREE.MeshStandardMaterial({color:0x0b0909, roughness:1}),
  darkWood: new THREE.MeshStandardMaterial({color:0x2b1a12, roughness:0.38, metalness:0.05, envMapIntensity:0.5}),
  barTop: new THREE.MeshPhysicalMaterial({color:0x1a0f0b, roughness:0.18, clearcoat:1, clearcoatRoughness:0.08, envMapIntensity:0.7}),
  leather: new THREE.MeshPhysicalMaterial({color:0x4a0f12, roughness:0.45, clearcoat:0.5, clearcoatRoughness:0.35, envMapIntensity:0.45}),
  leatherBk: new THREE.MeshPhysicalMaterial({color:0x121012, roughness:0.45, clearcoat:0.5, clearcoatRoughness:0.35, envMapIntensity:0.45}),
  brass: new THREE.MeshStandardMaterial({color:0xb98a3e, roughness:0.28, metalness:1, envMapIntensity:0.9}),
  steel: new THREE.MeshStandardMaterial({color:0x2a2b2f, roughness:0.35, metalness:0.85}),
  felt: new THREE.MeshStandardMaterial({color:0x0d4a2c, roughness:0.95}),
  velvet: new THREE.MeshStandardMaterial({color:0x6b0a14, roughness:0.7}),
  black: new THREE.MeshStandardMaterial({color:0x0c0c0e, roughness:0.6}),
  paper: new THREE.MeshStandardMaterial({color:0xe8e2d2, roughness:0.9}),
};
function emis(color, k){ const m = new THREE.MeshBasicMaterial({color}); m.color.multiplyScalar(k); return m; }

// ---------------- helpers ----------------
const cols = []; // {x1,z1,x2,z2}
const col = (x1,z1,x2,z2)=>cols.push({x1:Math.min(x1,x2),z1:Math.min(z1,z2),x2:Math.max(x1,x2),z2:Math.max(z1,z2)});
function box(w,h,d,m,x,y,z,o={}){ const me=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m); me.position.set(x,y,z); if(o.ry) me.rotation.y=o.ry; me.castShadow=o.cast!==false; me.receiveShadow=true; (o.p||scene).add(me); return me; }
function cyl(rt,rb,h,m,x,y,z,o={}){ const me=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,o.seg||20),m); me.position.set(x,y,z); me.castShadow=o.cast!==false; me.receiveShadow=true; (o.p||scene).add(me); return me; }
function plane(w,h,m,x,y,z,ry=0,rx=0){ const me=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m); me.position.set(x,y,z); me.rotation.set(rx,ry,0); me.receiveShadow=true; scene.add(me); return me; }
const animators = []; // functions(t,dt)

// ---------------- room ----------------
const H = 4.2;
{ const f = plane(24,16,M.floor,0,0,0,0,-Math.PI/2);
  const fo = plane(7.4,4.6,M.floor.clone(),-0.5,0.001,-10.25,0,-Math.PI/2); fo.material.map = tex(woodC,[2,1.3]);
  plane(24,16,M.ceil,0,H,0,0,Math.PI/2);
  plane(7.4,4.6,M.ceil,-0.5,3.1,-10.25,0,Math.PI/2);
  const wall = (w,h,x,y,z,ry)=>{ const m=M.brick.clone(); m.map=M.brick.map.clone(); m.map.repeat.set(w/4.8,h/2.6); m.map.needsUpdate=true; m.bumpMap=M.brick.bumpMap.clone(); m.bumpMap.repeat.copy(m.map.repeat); m.bumpMap.needsUpdate=true; return plane(w,h,m,x,y,z,ry); };
  wall(16,H,-12,H/2,0,Math.PI/2); wall(16,H,12,H/2,0,-Math.PI/2); wall(24,H,0,H/2,8,Math.PI);
  wall(5.65,H,-9.175,H/2,-8,0); wall(4.15,H,-3.275,H/2,-8,0); wall(1.0,H-2.3,-5.85,2.3+(H-2.3)/2,-8,0); wall(5.1,H,2.75,H/2,-8,0); wall(5.65,H,9.025,H/2,-8,0); wall(0.9,H-2.3,5.75,2.3+(H-2.3)/2,-8,0); wall(1.4,H-2.3,-0.5,2.3+(H-2.3)/2,-8,0);
  wall(4.6,3.1,-4,1.55,-10.25,Math.PI/2); wall(4.6,3.1,3,1.55,-10.25,-Math.PI/2); wall(7,3.1,-0.5,1.55,-12.5,0);
  // office side of back wall
  wall(3.5,3.1,-2.75,1.55,-8.01,Math.PI); wall(2.8,3.1,1.6,1.55,-8.01,Math.PI);
  col(-12.5,-8.5,-11.85,8.5); col(11.85,-8.5,12.5,8.5); col(-12.5,7.85,12.5,8.5);
  col(-12.5,-8.4,-6.4,-7.85); col(-5.3,-8.4,-1.2,-7.85); col(0.2,-8.4,5.3,-7.85); col(6.2,-8.4,12.5,-7.85);
  col(-4.5,-13,-3.85,-8); col(2.85,-13,3.5,-8); col(-4.5,-13,3.5,-12.35);
  // skirting LED strip (wall base) — warm
  const led = emis(0xff7a2a, 2.2);
  box(23.6,0.02,0.03,led,0,0.06,7.96,{cast:false}); box(0.03,0.02,15.6,led,11.96,0.06,0,{cast:false});
  // ceiling beams
  for (let x=-10; x<=10; x+=4) box(0.3,0.3,16,M.darkWood,x,H-0.15,0,{cast:false});
  // door frame to office + staff door light
  box(0.12,2.3,0.3,M.darkWood,-1.26,1.15,-8); box(0.12,2.3,0.3,M.darkWood,0.26,1.15,-8); box(1.64,0.12,0.3,M.darkWood,-0.5,2.36,-8);
  const red = cyl(0.07,0.07,0.08,emis(0xff2020,9),-0.5,2.62,-7.9,{cast:false}); red.rotation.x=Math.PI/2;
  const staffT = tex(glowText('STAFF ONLY','700 120px Inter','#ff3030',1024,200,10));
  plane(0.9,0.18,new THREE.MeshBasicMaterial({map:staffT,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,color:new THREE.Color(2.2,2.2,2.2)}),-0.5,2.85,-7.97);
}

// windows with rain on the front wall
const rainMats = []; let officeRain=null;
{
  const street = cvs(1024,512,(g,w,h)=>{
    const sky=g.createLinearGradient(0,0,0,h); sky.addColorStop(0,'#0b0d18'); sky.addColorStop(1,'#15101a'); g.fillStyle=sky; g.fillRect(0,0,w,h);
    for (let i=0;i<14;i++){ g.fillStyle=`rgb(${rnd(8,16)|0},${rnd(8,14)|0},${rnd(12,22)|0})`; const bw=rnd(60,140), bh=rnd(180,420); g.fillRect(i*80-20,h-bh,bw,bh);
      for (let k=0;k<20;k++){ if (rnd()<.5) continue; g.fillStyle=rnd()<.7?'rgba(255,190,110,.55)':'rgba(140,190,255,.5)'; g.fillRect(i*80-10+rnd(0,bw-20),h-bh+rnd(10,bh-30),6,9);} }
    const neon=[['#ff2a6d',220,250],['#2af5ff',650,210],['#c9f714',840,300],['#ff8a2a',420,330],['#ff2a6d',960,260]];
    for (const [c,x,y] of neon){ const r=g.createRadialGradient(x,y,0,x,y,90); r.addColorStop(0,c); r.addColorStop(1,'rgba(0,0,0,0)'); g.globalAlpha=.85; g.fillStyle=r; g.fillRect(x-90,y-90,180,180); }
    g.globalAlpha=1; for (let i=0;i<9;i++){ const x=rnd(0,w); const r=g.createRadialGradient(x,h-30,0,x,h-30,50); r.addColorStop(0,'rgba(255,230,180,.9)'); r.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=r; g.fillRect(x-50,h-80,100,100);}
  });
  const st = tex(street);
  const mk = (x,par=1)=>{
    const m = new THREE.ShaderMaterial({
      uniforms:{ map:{value:st}, t:{value:0}, seed:{value:x}, vid:{value:0}, par:{value:par} },
      polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-2,
      vertexShader:`varying vec2 vUv; varying vec3 vW; void main(){ vUv=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
      fragmentShader:`uniform sampler2D map; uniform float t; uniform float seed; uniform float vid; uniform float par; varying vec2 vUv; varying vec3 vW;
        float h21(vec2 p){ p=fract(p*vec2(233.34,851.73)); p+=dot(p,p+23.45); return fract(p.x*p.y); }
        vec3 drops(vec2 uv, float s){ vec2 g=uv*vec2(26.,12.)*s; vec2 id=floor(g); vec2 f=fract(g)-.5; float n=h21(id+seed);
          float y=fract(n*7.+t*(.08+n*.25)); vec2 p=vec2((n-.5)*.6, .5-y); float d=length((f-p)*vec2(1.,1.6)); float m=smoothstep(.16,.05,d)*step(.35,n);
          float trail=smoothstep(.05,.0,abs(f.x-p.x))*smoothstep(p.y,p.y+.5,f.y)*step(.35,n)*.4; return vec3((f-p)*m*2.5, m+trail); }
        void main(){ vec2 uv=vUv; vec3 d1=drops(uv,1.), d2=drops(uv+vec2(.37,.11),1.9);
          // street seen THROUGH the glass: the view ray hits a backdrop 16 m outside, so each pane shows its own slice and it moves with the camera
          vec2 bu=uv*vec2(.5,1.)+vec2(seed*.07,0.);
          if (par>.5){ vec3 rd=vW-cameraPosition; float tt=(7.98+16.-cameraPosition.z)/max(rd.z,1e-3); vec3 P=cameraPosition+rd*tt;
            bu=vec2(.5-P.x/44., (P.y+5.2)/24.75); bu=clamp(bu,vec2(.01),vec2(.99)); }
          else if (vid>.5) bu=vec2(.06+uv.x*.88,.12+uv.y*.76);
          vec2 off=(d1.xy+d2.xy)*.06; float blur=1.-clamp(d1.z+d2.z,0.,1.);
          vec3 c=vec3(0.); for(int i=0;i<6;i++){ float a=float(i)*1.047; c+=texture2D(map,bu+off*.6+vec2(cos(a),sin(a))*.006*blur).rgb; } c/=6.;
          float lum=dot(c,vec3(.3,.59,.11)); c=pow(c,vec3(2.2))*(1.+5.*pow(lum,2.5)); c*=.85+.3*(d1.z+d2.z);
          float streak=.025*smoothstep(.6,1.,sin(uv.x*7.+seed*3.+uv.y*2.))*(.5+.5*sin(t*.7+seed));
          gl_FragColor=vec4(c+streak,1.); }`
    });
    rainMats.push(m); return m;
  };
  for (const x of [-6, 6]){
    plane(5.6,2.4,mk(x),x,2.1,7.98,Math.PI);
    box(5.9,0.12,0.2,M.darkWood,x,0.85,7.9); box(5.9,0.12,0.2,M.darkWood,x,3.35,7.9);
    for (const dx of [-2.9,-0.95,0.95,2.9]) box(0.1,2.5,0.18,M.darkWood,x+dx,2.1,7.9);
  }
  officeRain = mk(2.2,0);   // the office window is on a side wall: plain UV, no street projection
  // door
  // front entrance (Lana 16.12): deep wooden portal, double doors with rain-streaked glass, brass push bars, lit transom sign, mat
  box(2.5,0.22,0.36,M.darkWood,0,2.71,7.82); box(0.2,2.82,0.36,M.darkWood,-1.15,1.41,7.82); box(0.2,2.82,0.36,M.darkWood,1.15,1.41,7.82);   // portal
  for (const sx of [-1,1]){ const dx=sx*0.525;
    box(1.02,2.56,0.07,M.darkWood,dx,1.3,7.9);                                                  // leaf
    plane(0.72,1.25,mk(0.5+sx*0.2),dx,1.72,7.86,Math.PI);                                        // glass with the street behind
    box(0.8,0.05,0.02,M.brass,dx,1.08,7.855); box(0.8,0.05,0.02,M.brass,dx,2.36,7.855); box(0.05,1.3,0.02,M.brass,dx-0.385,1.72,7.855); box(0.05,1.3,0.02,M.brass,dx+0.385,1.72,7.855);   // brass glazing beads
    const bar=cyl(0.022,0.022,0.62,M.brass,dx-sx*0.05,1.0,7.8); bar.rotation.z=Math.PI/2;              // push bar
    for (const k of [-0.27,0.27]){ const st=cyl(0.015,0.015,0.07,M.brass,dx-sx*0.05+k,1.0,7.83); st.rotation.x=Math.PI/2; }
    box(0.8,0.3,0.02,new THREE.MeshStandardMaterial({color:0x1a100a,roughness:0.5,metalness:0.3}),dx,0.3,7.855);                                          // kick plate
  }
  box(0.02,2.56,0.08,new THREE.MeshStandardMaterial({color:0x0a0a0a,roughness:0.6}),0,1.3,7.87);                                                // meeting stile
  plane(1.9,1.25,new THREE.MeshStandardMaterial({color:0x2a0a0a,roughness:0.9}),0,0.004,7.2,0,-Math.PI/2);                                      // door mat
  { const mt=tex(glowText('AFFLAND','900 170px "Big Shoulders Display", Impact','#c9a060',1024,220,0)); plane(1.4,0.3,new THREE.MeshStandardMaterial({map:mt,transparent:true,roughness:0.9}),0,0.006,7.2,0,-Math.PI/2).rotation.z=Math.PI; }   // reads from inside the pub
  { const it=tex(glowText('ВХОД · ВЫХОД','900 130px "Big Shoulders Display", Impact','#ffd36a',1024,200,24));
    plane(1.5,0.29,new THREE.MeshBasicMaterial({map:it,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,color:new THREE.Color(2.6,2.6,2.6)}),0,2.98,7.9,Math.PI); }
  box(2.1,0.03,0.03,emis(0xffb060,3.2),0,2.59,7.66,{cast:false});                                 // warm LED under the transom
  for (const sx of [-1.45,1.45]){ const sc=new THREE.Mesh(new THREE.SphereGeometry(0.08,14,10),emis(0xffd2a0,5)); sc.position.set(sx,2.45,7.82); scene.add(sc);
    const pl=new THREE.PointLight(0xffc080,0.9,3.2,2); pl.position.set(sx,2.4,7.6); scene.add(pl); }
  const openT = tex(glowText('OPEN 24/7','900 150px "Big Shoulders Display", Impact','#ff2a4a',1024,220,26));
  plane(1.6,0.36,new THREE.MeshBasicMaterial({map:openT,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,color:new THREE.Color(3,3,3)}),-6,2.9,7.9,Math.PI);
}

// ---------------- lights ----------------
scene.add(new THREE.HemisphereLight(0x2a3450, 0x1a0e08, 0.16));
// wall sconces: brass + warm glass, low point lights so the brick reads
function sconce(x,z,ry){ const g=new THREE.Group(); g.position.set(x,2.35,z); g.rotation.y=ry; scene.add(g);
  const b=new THREE.Mesh(new THREE.BoxGeometry(0.1,0.22,0.05),M.brass); b.position.z=0.025; g.add(b);
  const gl=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.05,0.18,16,1,true),emis(0xffb070,3.2)); gl.position.set(0,0.08,0.14); g.add(gl);
  const l=new THREE.PointLight(0xffa860,1.6,4.5,2); l.position.set(0,0.1,0.35); g.add(l);
  const wsh=new THREE.Mesh(new THREE.PlaneGeometry(0.9,1.6),new THREE.MeshBasicMaterial({map:softTex,color:new THREE.Color(0.55,0.3,0.12),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false})); wsh.position.set(0,0.1,0.01); g.add(wsh); }
for (const z of [-5.5,-1.5,2.5,6.0]) sconce(11.98,z,-Math.PI/2);
for (const x of [-9,-4.5,4.5,9]) sconce(x,7.98,Math.PI);
for (const x of [-4.6,7]) sconce(x,-7.98,0);
sconce(-11.98,5.6,Math.PI/2);
const shadowSpots = [];
function spot(x,y,z,tx,ty,tz,color,int,ang,pen,shadow){
  const s = new THREE.SpotLight(color,int,14,ang,pen,1.6); s.position.set(x,y,z); s.target.position.set(tx,ty,tz); scene.add(s,s.target);
  if (shadow){ s.castShadow=true; s.shadow.mapSize.set(TOUCH?512:1024,TOUCH?512:1024); s.shadow.bias=-0.0004; s.shadow.radius=4; shadowSpots.push(s); }
  return s;
}
const beams = [];
function beam(x,y,z,len,rad,color,op=0.11){
  const g = new THREE.ConeGeometry(rad,len,40,1,true); g.translate(0,-len/2,0);
  const m = new THREE.ShaderMaterial({transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, side:THREE.DoubleSide,
    uniforms:{c:{value:new THREE.Color(color)}, op:{value:op}, len:{value:len}},
    vertexShader:`varying float vY; varying vec3 vN; varying vec3 vV; uniform float len; void main(){ vY=-position.y/len; vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
    fragmentShader:`uniform vec3 c; uniform float op; varying float vY; varying vec3 vN; varying vec3 vV; void main(){ float e=pow(abs(dot(vN,vV)),1.6); float a=op*(1.-vY)*(1.-vY)*e; gl_FragColor=vec4(c*a,a); }`});
  const me = new THREE.Mesh(g,m); me.position.set(x,y,z); scene.add(me); beams.push(me); return me;
}
function pendant(x,z,color=0xffb46b,int=6,shadow=false,tx=x,tz=z,drop=1.1){
  const y = H-drop;
  cyl(0.004,0.004,drop,M.black,x,H-drop/2,z,{cast:false});
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.24,0.26,28,1,true), M.brass); shade.position.set(x,y,z); shade.material.side=THREE.DoubleSide; scene.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06,16,12), emis(color,7)); bulb.position.set(x,y-0.1,z); scene.add(bulb);
  const s = spot(x,y-0.1,z,tx,0,tz,color,int,0.62,0.55,shadow);
  beam(x,y-0.1,z,y-0.05,Math.tan(0.62)*(y-0.1)*0.9,color,0.06);
  return {s,bulb};
}
const flick = [];
// bar pendants
for (const z of [-4.5,-1.5,1.5]) pendant(-8.4,z,0xffa860,7,z===-1.5,-8.6,z);
// pool table lamp (long)
{ const y=H-1.35; box(1.9,0.16,0.5,M.felt,0,y,1.6,{cast:false}); box(1.92,0.02,0.52,M.brass,0,y+0.08,1.6,{cast:false});
  for (const x of [-0.6,0,0.6]){ const b=new THREE.Mesh(new THREE.SphereGeometry(0.05,12,8),emis(0xfff0d0,9)); b.position.set(x,y-0.07,1.6); scene.add(b); }
  cyl(0.004,0.004,1.35,M.black,-0.7,H-0.67,1.6,{cast:false}); cyl(0.004,0.004,1.35,M.black,0.7,H-0.67,1.6,{cast:false});
  spot(0,y-0.1,1.6,0,0,1.6,0xfff0d4,22,0.75,0.6,true);
  const bm = beam(0,y-0.08,1.6,y-0.1,1.5,0xfff0d4,0.07); bm.scale.z=0.45;
}
// VIP spot (Riddick)
spot(8.3,H-0.2,-3.0,8.3,1.2,-4.8,0xffd2a8,3.8,0.42,0.6,true);
spot(6.2,2.6,-2.2,8.3,1.5,-4.75,0x8aa0ff,2.2,0.3,0.8,false); // cool rim from the dance floor side
beam(8.3,H-0.2,-3.2,H-0.2,1.3,0xffc890,0.06).lookAt(8.3,1.2-8,-4.8-10);
// office lamp
const officeLight = new THREE.PointLight(0xcfe8ff,0.9,6,2); officeLight.position.set(-0.5,2.9,-10.3); scene.add(officeLight);
const bankLamp = new THREE.PointLight(0x9cff9c,1.6,3,2); bankLamp.position.set(-1.1,1.1,-11.5); scene.add(bankLamp);
// dance floor colour wash
const wash = new THREE.PointLight(0xff2a8a,3.4,7,2); wash.position.set(3.2,2.9,-4.4); scene.add(wash);
const wash2 = new THREE.PointLight(0x2a8aff,2.6,7,2); wash2.position.set(5.0,2.9,-3.6); scene.add(wash2);
// entrance
const entr = new THREE.PointLight(0xff4a5a,1.4,5,2); entr.position.set(0,2.6,7.2); scene.add(entr);

// ---------------- bar ----------------
{
  box(0.8,1.05,9.4,M.darkWood,-9,0.525,-1.5);
  box(1.0,0.07,9.6,M.barTop,-9,1.085,-1.5);
  box(0.04,0.04,9.4,emis(0xff8a3a,4),-8.58,0.12,-1.5,{cast:false}); // plinth LED
  box(0.06,0.06,9.4,M.brass,-8.52,0.32,-1.5); // foot rail
  box(3.4,1.05,0.4,M.darkWood,-10.3,0.525,3.2); box(3.4,1.05,0.4,M.darkWood,-10.3,0.525,-6.2);
  col(-9.45,-6.45,-8.5,3.45); col(-12,3.0,-8.5,3.45); col(-12,-6.45,-8.5,-6.0);
  // back counter + shelves + backlight
  box(0.6,0.95,9,M.darkWood,-11.6,0.475,-1.5);
  // back wall: dark mirror-smoked panel, amber LED strips under each shelf light the bottles from below (was one flat glowing wall — read as a white poster)
  box(0.04,2.2,8.6,new THREE.MeshStandardMaterial({color:0x1a120c,roughness:0.35,metalness:0.4,emissive:0x2a1406,emissiveIntensity:0.6}),-11.93,2.1,-1.5,{cast:false});
  for (const y of [1.45,1.95,2.45,2.95]){ box(0.35,0.04,8.6,M.darkWood,-11.75,y,-1.5); box(0.02,0.018,8.5,emis(0xff9a3a,2.6),-11.88,y+0.03,-1.5,{cast:false}); box(0.01,0.012,8.5,emis(0xff9a3a,1.8),-11.58,y-0.026,-1.5,{cast:false}); }
  const bottleG = new THREE.CylinderGeometry(0.035,0.04,0.26,10); const neckG = new THREE.CylinderGeometry(0.012,0.02,0.08,8);
  const glassCols=[0x5a2a0a,0x1d4a22,0x7a5a1a,0x2a2a3a,0x9a3a1a,0xb0b0a0];
  for (const y of [1.47,1.97,2.47,2.97]) for (let z=-5.6; z<2.6; z+=rnd(0.09,0.16)){
    const m = new THREE.MeshPhysicalMaterial({color:glassCols[(Math.random()*glassCols.length)|0], roughness:0.08, metalness:0, transparent:true, opacity:0.78, clearcoat:1, envMapIntensity:1.1});
    const b = new THREE.Mesh(bottleG,m); b.position.set(-11.75+rnd(-0.05,0.05),y+0.15,z); b.scale.y=rnd(0.8,1.3); scene.add(b);
    const n = new THREE.Mesh(neckG,m); n.position.set(b.position.x,y+0.15+0.13*b.scale.y+0.04,z); scene.add(n);
  }
  // AFFLAND neon above shelves
  const af = tex(glowText('AFFLAND','900 210px "Big Shoulders Display", Impact','#c9f714',1024,260,30));
  const afm = new THREE.MeshBasicMaterial({map:af,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,color:new THREE.Color(1.9,1.9,1.9)});
  const afp = plane(4.6,1.15,afm,-11.85,3.55,-1.5,Math.PI/2); flick.push({m:afm,base:1.9});
  // espresso machine + steam source
  box(0.45,0.45,0.55,M.steel,-11.55,1.2,-4.6); box(0.3,0.06,0.3,M.black,-11.45,0.98,-4.6);
  // stools

  // glasses on bar
  const gl = new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:0.05,transparent:true,opacity:0.35,clearcoat:1,envMapIntensity:1.4});
  for (const z of [-4.2,-3.7,-0.2,1.9]) cyl(0.035,0.03,0.11,gl,-8.85,1.18,z,{cast:false});
  // chalkboard menu (clue B ties to this)
  const chalk = tex(cvs(768,512,(g,w,h)=>{ g.fillStyle='#1c1f1c'; g.fillRect(0,0,w,h); g.strokeStyle='#6b4a2a'; g.lineWidth=24; g.strokeRect(0,0,w,h);
    g.fillStyle='rgba(240,236,220,.92)'; g.font='700 58px "Big Shoulders Display", Impact'; g.textAlign='center'; g.fillText('МЕНЮ НОЧИ',w/2,86);
    g.font='500 34px Inter'; g.textAlign='left'; [['Negroni «Холд»','14'],['Old Fashioned «ROI»','16'],['Espresso «Апрув»','6'],['Шот «Бан-вейв»','8']].forEach(([a,b],i)=>{ g.fillText(a,60,170+i*66); g.fillText(b,w-110,170+i*66); });
    // the cocktail smiley signature
    g.strokeStyle='rgba(240,236,220,.92)'; g.lineWidth=5; const cx=w-120, cy=h-96; g.beginPath(); g.arc(cx,cy,42,0,Math.PI*2); g.stroke(); g.beginPath(); g.arc(cx,cy+6,22,0.2,Math.PI-0.2); g.stroke();
    g.beginPath(); g.moveTo(cx-16,cy-14); g.lineTo(cx-16,cy-12); g.moveTo(cx+16,cy-14); g.lineTo(cx+16,cy-12); g.stroke();
    g.beginPath(); g.moveTo(cx+48,cy-50); g.lineTo(cx+88,cy-50); g.lineTo(cx+68,cy-26); g.closePath(); g.moveTo(cx+68,cy-26); g.lineTo(cx+68,cy-4); g.moveTo(cx+56,cy-4); g.lineTo(cx+80,cy-4); g.stroke();
    g.font='italic 26px Inter'; g.fillText('— Гоша',60,h-60);
  }));
  const cb = plane(1.7,1.13,new THREE.MeshStandardMaterial({map:chalk,roughness:0.9}),-7.2,2.1,-7.96);
}

// ---------------- pool table ----------------
{ const cx=0, cz=1.6;
  box(2.7,0.16,1.5,M.darkWood,cx,0.78,cz); box(2.5,0.04,1.3,M.felt,cx,0.86,cz);
  box(2.7,0.08,0.1,M.darkWood,cx,0.9,cz-0.7); box(2.7,0.08,0.1,M.darkWood,cx,0.9,cz+0.7); box(0.1,0.08,1.5,M.darkWood,cx-1.3,0.9,cz); box(0.1,0.08,1.5,M.darkWood,cx+1.3,0.9,cz);
  for (const [x,z] of [[-1.2,-0.6],[1.2,-0.6],[-1.2,0.6],[1.2,0.6]]) box(0.14,0.7,0.14,M.darkWood,cx+x,0.35,cz+z);
  const ballCols=[0xf3efe0,0xe8c020,0x2040b0,0xc02020,0x502090,0xe07020,0x207040,0x701818,0x101010];
  ballCols.forEach((c,i)=>{ const b=new THREE.Mesh(new THREE.SphereGeometry(0.03,16,12),new THREE.MeshPhysicalMaterial({color:c,roughness:0.15,clearcoat:1})); b.position.set(cx+(i?0.35+(i%3)*0.055:-0.6),0.91,cz+(i?((i/3|0)-1)*0.065:0.1)); b.castShadow=true; scene.add(b); });
  col(cx-1.4,cz-0.8,cx+1.4,cz+0.8);
}

// ---------------- VIP feast: bottles on ice, platters, fruit, glasses ----------------
function vipFeast(cx,ty,cz){
  const P=(c,r,mt=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:mt});
  const glass=new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:0.04,transmission:0.9,transparent:true,opacity:0.35,clearcoat:1,envMapIntensity:1.4});
  const champ=new THREE.MeshPhysicalMaterial({color:0x123a1c,roughness:0.12,clearcoat:1,envMapIntensity:1.3}), gold=P(0xd4a640,0.3,1), steel=P(0xc8ccd0,0.18,1);
  const porcelain=P(0xf2efe8,0.35), wood=P(0x5a3a22,0.7), ice=new THREE.MeshPhysicalMaterial({color:0xe8f4ff,roughness:0.15,transmission:0.6,transparent:true,opacity:0.8});
  const add=(geo,mat,x,y,z,ry=0)=>{ const m=new THREE.Mesh(geo,mat); m.position.set(x,y,z); m.rotation.y=ry; m.castShadow=true; m.receiveShadow=true; scene.add(m); return m; };
  const S=(r,c,x,y,z)=>add(new THREE.SphereGeometry(r,12,9),c,x,y,z);
  // tablecloth runner
  add(new THREE.BoxGeometry(2.5,0.005,0.5),P(0x3a0a18,0.9),cx,ty+0.003,cz);
  // two ice buckets with champagne
  for (const dx of [-0.95,0.95]){ const bx=cx+dx, bz=cz-0.28;
    add(new THREE.CylinderGeometry(0.13,0.1,0.22,20,1,true),steel,bx,ty+0.11,bz); add(new THREE.CylinderGeometry(0.125,0.125,0.01,20),ice,bx,ty+0.19,bz);
    for (const [ox,tilt] of [[-0.04,0.25],[0.05,-0.2]]){ const g=new THREE.Group(); g.position.set(bx+ox,ty+0.12,bz); g.rotation.z=tilt; scene.add(g);
      const b=new THREE.Mesh(new THREE.CylinderGeometry(0.04,0.042,0.24,12),champ); b.position.y=0.12; g.add(b);
      const n=new THREE.Mesh(new THREE.CylinderGeometry(0.013,0.03,0.1,10),champ); n.position.y=0.29; g.add(n); const f=new THREE.Mesh(new THREE.CylinderGeometry(0.015,0.017,0.05,10),gold); f.position.y=0.33; g.add(f); } }
  // whisky decanter and a vodka bottle
  add(new THREE.BoxGeometry(0.1,0.16,0.1),new THREE.MeshPhysicalMaterial({color:0xb5651d,roughness:0.05,transparent:true,opacity:0.75,clearcoat:1}),cx-0.3,ty+0.08,cz-0.35);
  add(new THREE.CylinderGeometry(0.035,0.035,0.27,12),new THREE.MeshPhysicalMaterial({color:0xeef6ff,roughness:0.05,transparent:true,opacity:0.6,clearcoat:1}),cx+0.35,ty+0.135,cz-0.36);
  // champagne flutes and tumblers along both sides
  for (let i=0;i<8;i++){ const x=cx-1.1+i*0.31, z=cz+(i%2?0.42:-0.42);
    if (i%3){ add(new THREE.CylinderGeometry(0.022,0.015,0.13,10),glass,x,ty+0.1,z); add(new THREE.CylinderGeometry(0.004,0.004,0.06,6),glass,x,ty+0.03,z); add(new THREE.CylinderGeometry(0.019,0.014,0.08,10),P(0xe8c870,0.2),x,ty+0.1,z); }
    else { add(new THREE.CylinderGeometry(0.035,0.032,0.08,12),glass,x,ty+0.04,z); add(new THREE.CylinderGeometry(0.03,0.03,0.035,12),P(0xa8551a,0.2),x,ty+0.02,z); } }
  // big fruit platter: grapes, oranges, apples, strawberries, pineapple
  const fx=cx-0.45, fz=cz+0.05; add(new THREE.CylinderGeometry(0.22,0.18,0.03,24),porcelain,fx,ty+0.015,fz);
  for (let i=0;i<26;i++) S(0.016,P(i%2?0x4a1c46:0x6b2a5e,0.35),fx-0.12+rnd(-0.04,0.04),ty+0.04+rnd(0,0.04),fz-0.05+rnd(-0.05,0.05));
  for (let i=0;i<3;i++) S(0.036,P(0xe5781a,0.6),fx+0.05+i*0.045,ty+0.065,fz+0.07-i*0.03);
  for (let i=0;i<2;i++) S(0.034,P(0xa8121c,0.4),fx+0.1-i*0.06,ty+0.06,fz-0.09);
  for (let i=0;i<9;i++) S(0.014,P(0xd0101c,0.45),fx-0.02+rnd(-0.06,0.06),ty+0.04,fz+0.12+rnd(-0.03,0.02));
  add(new THREE.ConeGeometry(0.05,0.16,8),P(0xc89a2a,0.7),fx+0.14,ty+0.11,fz+0.02); add(new THREE.ConeGeometry(0.04,0.1,6),P(0x2e6a22,0.8),fx+0.14,ty+0.23,fz+0.02);
  // charcuterie board: cheese, salami, ham, olives, bread
  const bx=cx+0.45, bz=cz+0.05; add(new THREE.BoxGeometry(0.5,0.025,0.28),wood,bx,ty+0.013,bz);
  for (let i=0;i<7;i++) add(new THREE.BoxGeometry(0.035,0.03,0.035),P(0xf0c850,0.6),bx-0.18+i*0.03,ty+0.04,bz-0.08,rnd(0,1));
  for (let i=0;i<8;i++){ const m=add(new THREE.CylinderGeometry(0.025,0.025,0.006,12),P(0x8a1f22,0.55),bx-0.02+(i%4)*0.045,ty+0.03+Math.floor(i/4)*0.006,bz+(i<4?0.02:0.07)); m.rotation.x=0.25; }
  for (let i=0;i<10;i++) S(0.01,P(0x2a3a12,0.3),bx+0.17+rnd(-0.03,0.03),ty+0.035,bz-0.07+rnd(-0.03,0.03));
  for (let i=0;i<3;i++) add(new THREE.BoxGeometry(0.08,0.025,0.05),P(0xc68a4a,0.85),bx+0.16,ty+0.04+i*0.004,bz+0.08-i*0.01,0.3);
  // seafood tower: two tiers of ice with oysters and shrimp
  const sx=cx, sz=cz+0.02; add(new THREE.CylinderGeometry(0.17,0.17,0.02,24),steel,sx,ty+0.012,sz); add(new THREE.CylinderGeometry(0.11,0.11,0.02,24),steel,sx,ty+0.2,sz); add(new THREE.CylinderGeometry(0.008,0.008,0.2,8),steel,sx,ty+0.11,sz);
  for (let i=0;i<8;i++){ const a=i/8*Math.PI*2; const o=add(new THREE.SphereGeometry(0.03,10,6),P(0xb8b0a0,0.5),sx+Math.cos(a)*0.12,ty+0.03,sz+Math.sin(a)*0.12); o.scale.y=0.35; }
  for (let i=0;i<6;i++){ const a=i/6*Math.PI*2; const t=add(new THREE.TorusGeometry(0.018,0.008,6,10,Math.PI*1.3),P(0xf07a4a,0.5),sx+Math.cos(a)*0.07,ty+0.225,sz+Math.sin(a)*0.07); t.rotation.x=Math.PI/2; }
  // caviar tin and cake
  add(new THREE.CylinderGeometry(0.05,0.05,0.025,16),gold,cx-0.75,ty+0.013,cz+0.3); add(new THREE.CylinderGeometry(0.045,0.045,0.01,16),P(0x111111,0.2),cx-0.75,ty+0.03,cz+0.3);
  add(new THREE.CylinderGeometry(0.09,0.09,0.08,20),P(0x3a1a0e,0.6),cx+0.82,ty+0.04,cz+0.28); add(new THREE.CylinderGeometry(0.092,0.092,0.012,20),P(0xf4e6d0,0.5),cx+0.82,ty+0.086,cz+0.28);
  for (let i=0;i<5;i++) S(0.012,P(0xc0101c,0.4),cx+0.82+Math.cos(i*1.26)*0.06,ty+0.1,cz+0.28+Math.sin(i*1.26)*0.06);
  // candles and a gold cigar box
  for (const dx of [-0.6,0.6]){ cyl(0.022,0.022,0.12,emis(0xffd8a0,1.0),cx+dx,ty+0.06,cz+0.32,{cast:false});
    const fl=new THREE.Sprite(new THREE.SpriteMaterial({map:softTex,color:new THREE.Color(6,3.4,1.2),blending:THREE.AdditiveBlending,depthWrite:false})); fl.scale.set(0.06,0.1,1); fl.position.set(cx+dx,ty+0.15,cz+0.32); scene.add(fl);
    const pl=new THREE.PointLight(0xff9a4a,0.9,2.6,2); pl.position.set(cx+dx,ty+0.25,cz+0.32); scene.add(pl); candles.push({fl,pl,ph:rnd(0,9)}); }
  add(new THREE.BoxGeometry(0.2,0.05,0.13),gold,cx+1.15,ty+0.025,cz+0.05,0.3);
  // warm pin spot over the table
  const sp=new THREE.SpotLight(0xffc27a,3.2,5,0.55,0.6,1.6); sp.position.set(cx,3.1,cz+0.2); sp.target.position.set(cx,ty,cz); scene.add(sp,sp.target);
}
const candles = [];
// ---------------- booths ----------------
function booth(cz){
  box(2.6,0.45,0.6,M.leather,10.6,0.22,cz-0.95); box(2.6,0.9,0.18,M.leather,10.6,0.85,cz-1.2);
  box(2.6,0.45,0.6,M.leather,10.6,0.22,cz+0.95); box(2.6,0.9,0.18,M.leather,10.6,0.85,cz+1.2);
  box(1.3,0.05,0.85,M.barTop,10.5,0.75,cz); cyl(0.06,0.18,0.73,M.steel,10.5,0.37,cz);
  const c = cyl(0.03,0.03,0.08,emis(0xffd8a0,1.2),10.3,0.82,cz,{cast:false});
  const fl = new THREE.Sprite(new THREE.SpriteMaterial({map:softTex,color:new THREE.Color(6,3.4,1.2),blending:THREE.AdditiveBlending,depthWrite:false})); fl.scale.set(0.07,0.11,1); fl.position.set(10.3,0.9,cz); scene.add(fl);
  const pl = new THREE.PointLight(0xff9a4a,1.1,3.2,2); pl.position.set(10.3,1.0,cz); scene.add(pl);
  candles.push({fl,pl,ph:rnd(0,9)});
  col(9.25,cz-1.3,11.9,cz+1.3);
}
[-1.2,2.4,6.0].forEach(booth);
// VIP corner sofa + round table
{ box(4.4,0.45,0.7,M.leatherBk,8.8,0.22,-7.4); box(4.4,1.0,0.2,M.leatherBk,8.8,0.9,-7.8);
  box(0.7,0.45,3.2,M.leatherBk,11.5,0.22,-5.9); box(0.2,1.0,3.2,M.leatherBk,11.85,0.9,-5.9);
  // long low banquet table, laid for the Don
  box(2.5,0.06,1.0,M.barTop,9.0,0.5,-6.35); box(0.1,0.47,0.8,M.leatherBk,7.85,0.24,-6.35); box(0.1,0.47,0.8,M.leatherBk,10.15,0.24,-6.35);
  vipFeast(9.0,0.53,-6.35);
  col(6.5,-8,11.9,-7.0); col(11.1,-8,11.9,-4.2); col(7.65,-6.85,10.35,-5.75);
  const vipT = tex(glowText('Famiglia','italic 700 170px Georgia, serif','#ff3a6a',1024,240,28));
  const vm = new THREE.MeshBasicMaterial({map:vipT,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,color:new THREE.Color(2.6,2.6,2.6)});
  plane(2.6,0.6,vm,8.8,2.75,-7.96); flick.push({m:vm,base:2.6});
}
// velvet rope around the staff door zone (gap at the right end)
{ const posts=[[-4,-7.9],[-4,-5.3],[-1.6,-5.3],[0.8,-5.3],[2.0,-5.3]];
  for (const [x,z] of posts){ cyl(0.03,0.03,0.95,M.brass,x,0.48,z); const t=new THREE.Mesh(new THREE.SphereGeometry(0.055,14,10),M.brass); t.position.set(x,0.98,z); scene.add(t); cyl(0.15,0.17,0.03,M.brass,x,0.015,z); }
  for (let i=0;i<posts.length-1;i++){ const [x1,z1]=posts[i],[x2,z2]=posts[i+1]; const mid=new V3((x1+x2)/2,0.68,(z1+z2)/2);
    const curve=new THREE.QuadraticBezierCurve3(new V3(x1,0.9,z1),mid,new V3(x2,0.9,z2)); const m=new THREE.Mesh(new THREE.TubeGeometry(curve,20,0.022,8),M.velvet); m.castShadow=true; scene.add(m); }
  col(-4.1,-7.9,-3.9,-5.2); col(-4.1,-5.4,2.05,-5.2);
}
// DJ booth on the back wall: desk, two decks, mixer, laptop, speaker stacks, LED front, sweeping beams over the floor
{ const x=4.0, z=-6.85;
  box(2.3,1.02,0.7,M.black,x,0.51,z); box(2.34,0.04,0.74,M.steel,x,1.04,z);
  const led=emis(0xc9f714,3); box(2.28,0.03,0.02,led,x,0.98,z+0.36,{cast:false}); box(2.28,0.03,0.02,led,x,0.06,z+0.36,{cast:false});
  const djT=tex(glowText('AFTERPARTY · DJ','900 118px "Big Shoulders Display", Impact','#ff2a8a',1024,200,22));
  plane(1.8,0.34,new THREE.MeshBasicMaterial({map:djT,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,color:new THREE.Color(2.4,2.4,2.4)}),x,0.6,z+0.355,0);
  const platters=[];
  for (const dx of [-0.66,0.66]){ box(0.5,0.07,0.42,M.steel,x+dx,1.09,z); const pl=cyl(0.17,0.17,0.02,M.black,x+dx-0.04,1.135,z,{cast:false});
    const lab=cyl(0.05,0.05,0.022,emis(dx<0?0xff2a8a:0x2a8aff,2.2),x+dx-0.04,1.137,z,{cast:false}); const arm=box(0.015,0.015,0.2,M.brass,x+dx+0.17,1.15,z-0.02,{cast:false}); arm.rotation.y=0.3; platters.push(pl,lab); }
  box(0.36,0.08,0.4,M.black,x,1.1,z); for (let i=0;i<8;i++) cyl(0.012,0.012,0.02,emis([0xc9f714,0xff2a8a,0x2a8aff][i%3],3),x-0.12+(i%4)*0.08,1.15,z-0.1+(i>3?0.12:0),{cast:false});
  const lap=box(0.3,0.2,0.01,new THREE.MeshBasicMaterial({color:new THREE.Color(0.5,0.9,1.4)}),x+0.25,1.22,z-0.28,{cast:false}); lap.rotation.x=-0.3;
  for (const sx of [-1.55,-2.13]){ box(0.55,1.5,0.5,M.black,x+sx,0.75,z-0.1); for (const [y,r] of [[0.45,0.2],[1.05,0.13],[1.35,0.06]]){ const c=cyl(r,r,0.02,M.steel,x+sx,y,z+0.16,{cast:false}); c.rotation.x=Math.PI/2; }
    col(x+sx-0.3,z-0.38,x+sx+0.3,z+0.18); }
  col(x-1.2,z-0.38,x+1.2,z+0.38);
  // moving-head beams over the dance floor
  const mh=[[2.6,-4.2,0xff2a8a],[4.0,-3.4,0xc9f714],[5.4,-4.4,0x2a8aff]].map(([bx,bz,c])=>{ const b=beam(bx,H-0.15,bz,H-0.2,0.6,c,0.24); cyl(0.09,0.12,0.18,emis(c,4),bx,H-0.1,bz,{cast:false}); box(0.24,0.08,0.24,M.black,bx,H-0.02,bz,{cast:false}); return {b,ph:rnd(0,6)}; });
  animators.push(t=>{ const h=(t*0.07)%1; wash.color.setHSL((h+0.9)%1,1,0.5); platters.forEach(p=>p.rotation.y=t*3.5);
    if (!RM) mh.forEach((m,i)=>{ m.b.rotation.x=Math.sin(t*0.7+m.ph)*0.5; m.b.rotation.z=Math.cos(t*0.55+m.ph*1.3)*0.5; });
    led.color.setHSL(h,1,0.5).multiplyScalar(3); });
  // dance floor: dark glossy tiles
  const df=new THREE.Mesh(new THREE.PlaneGeometry(4.4,3.2),new THREE.MeshPhysicalMaterial({color:0x050407,roughness:0.35,metalness:0.1,clearcoat:0.8,clearcoatRoughness:0.15,envMapIntensity:0.08}));
  df.rotation.x=-Math.PI/2; df.position.set(4.0,0.006,-4.6); df.receiveShadow=true; scene.add(df);
}
// wood wainscoting + chair rail around the room, ceiling pipes, beer taps, a TV over the bar end
{ const pan=new THREE.MeshStandardMaterial({color:0x1c100a,roughness:0.55,envMapIntensity:0.25});
  const rail=new THREE.MeshStandardMaterial({color:0x2a170c,roughness:0.4,envMapIntensity:0.3});
  const runs=[[0,7.93,24,0],[-9.2,-7.93,5.6,0],[-3.36,-7.93,4.08,0],[6.16,-7.93,11.68,0],[11.93,0,16,Math.PI/2]];   // the back wall run stops at the staff door
  for (const [rx,rz,len,ry] of runs){ const b=box(len,1.1,0.05,pan,rx,0.55,rz,{cast:false}); b.rotation.y=ry; const r=box(len,0.06,0.09,rail,rx,1.12,rz,{cast:false}); r.rotation.y=ry;
    for (let i=-len/2+0.6;i<len/2;i+=1.2){ const st=box(0.04,0.9,0.07,rail,ry?rx:rx+i,0.5,ry?rz+i:rz,{cast:false}); } }
  const pipe=new THREE.MeshStandardMaterial({color:0x2b2622,roughness:0.5,metalness:0.6,envMapIntensity:0.4});
  for (const [pz,r] of [[-6.6,0.08],[-6.35,0.05],[5.8,0.07]]){ const c=cyl(r,r,23.6,pipe,0,H-0.22,pz,{cast:false}); c.rotation.z=Math.PI/2; }
  // beer taps on the bar
  box(0.12,0.32,1.0,M.brass,-8.95,1.27,-2.6); for (let i=0;i<5;i++){ const z=-3.0+i*0.2; cyl(0.012,0.012,0.12,M.brass,-8.85,1.28,z,{cast:false});
    const hnd=cyl(0.018,0.014,0.16,new THREE.MeshStandardMaterial({color:[0x7a1a10,0x1a1a1a,0xc9a040,0x10305a,0x2a5a1a][i],roughness:0.4}),-8.95,1.5,z,{cast:false}); }
  // TV with a match on the wall over the bar end
  const tvC=cvs(512,288,(g,w,h)=>{ g.fillStyle='#1f6b2a'; g.fillRect(0,0,w,h); g.strokeStyle='rgba(255,255,255,.7)'; g.lineWidth=3; g.strokeRect(20,20,w-40,h-40); g.beginPath(); g.moveTo(w/2,20); g.lineTo(w/2,h-20); g.stroke(); g.beginPath(); g.arc(w/2,h/2,40,0,7); g.stroke();
    g.fillStyle='rgba(0,0,0,.65)'; g.fillRect(14,12,170,34); g.fillStyle='#fff'; g.font='600 20px Inter'; g.fillText('WAR 2 : 1 KRK  88\'',22,36); });
  box(1.3,0.76,0.06,M.black,-7.2,3.3,-7.94,{cast:false}); const tvT=tex(tvC); plane(1.22,0.68,new THREE.MeshBasicMaterial({map:tvT,color:new THREE.Color(0.9,0.9,0.9)}),-7.2,3.3,-7.9,0);
  // a live match: two teams drift with the ball, the camera pans a little (above the chalk menu, not over it — Lana 16.12)
  const pl=[...Array(14)].map((_,i)=>{ const hx=(i<7?0.2:0.55)+((i%7)/6)*0.25, hy=0.2+((i*37)%7)/6*0.6; return {x:hx,y:hy,hx,hy,c:i<7?'#e8e8e8':'#d0263a',ph:Math.random()*6}; }); let bx=0.5,by=0.5,acc=0;
  animators.push((t,dt)=>{ acc+=dt; if (acc<0.1) return; acc=0; const g=tvC.getContext('2d'), w=tvC.width, h=tvC.height, pan=Math.sin(t*0.12)*40;
    bx=0.5+Math.sin(t*0.37)*0.3+Math.sin(t*1.3)*0.05; by=0.5+Math.cos(t*0.29)*0.25;
    g.fillStyle='#1f6b2a'; g.fillRect(0,0,w,h); for (let i=0;i<8;i++){ g.fillStyle=i%2?'#226f2d':'#1c6427'; g.fillRect(i*w/8-pan%(w/8),0,w/8,h); }
    g.save(); g.translate(-pan,0); g.strokeStyle='rgba(255,255,255,.7)'; g.lineWidth=3; g.strokeRect(20,20,w-40,h-40); g.beginPath(); g.moveTo(w/2,20); g.lineTo(w/2,h-20); g.stroke(); g.beginPath(); g.arc(w/2,h/2,40,0,7); g.stroke();
    for (const p of pl){ const txp=p.hx*0.65+bx*0.35, typ=p.hy*0.7+by*0.3; p.x+=(txp-p.x)*0.05+Math.sin(t*1.7+p.ph)*0.002; p.y+=(typ-p.y)*0.05+Math.cos(t*1.3+p.ph)*0.002; g.fillStyle=p.c; g.beginPath(); g.arc(p.x*w,p.y*h,5,0,7); g.fill(); }
    g.fillStyle='#fff'; g.beginPath(); g.arc(bx*w,by*h,3,0,7); g.fill(); g.restore();
    g.fillStyle='rgba(0,0,0,.65)'; g.fillRect(14,12,190,34); g.fillStyle='#fff'; g.font='600 20px Inter'; g.textAlign='left'; g.fillText("WAR 2 : 1 KRK  "+(88+Math.floor((t/40)%3))+"'",22,36); tvT.needsUpdate=true; });
}
// high tables
for (const [x,z] of [[4.4,3.6],[-4.6,5.2]]){ cyl(0.35,0.35,0.04,M.barTop,x,1.08,z); cyl(0.04,0.04,1.06,M.steel,x,0.53,z); cyl(0.25,0.25,0.02,M.steel,x,0.01,z); col(x-0.36,z-0.36,x+0.36,z+0.36); }
// ceiling fan
let fan; { fan=new THREE.Group(); fan.position.set(4,H-0.45,1); scene.add(fan); cyl(0.12,0.12,0.12,M.brass,0,0,0,{p:fan}); for (let i=0;i<4;i++){ const b=box(0.9,0.015,0.16,M.darkWood,0.5,0,0,{p:new THREE.Group(),cast:false}); b.parent.rotation.y=i*Math.PI/2; fan.add(b.parent);} cyl(0.01,0.01,0.45,M.black,4,H-0.22,1,{cast:false}); }

// ---------------- office ----------------
const laptopScreen = new THREE.MeshBasicMaterial({color:new THREE.Color(1.4,1.4,1.4)});
{ box(1.9,0.06,0.85,M.darkWood,-0.6,0.76,-11.7); for (const [x,z] of [[-1.45,-12.05],[0.25,-12.05],[-1.45,-11.35],[0.25,-11.35]]) box(0.06,0.74,0.06,M.darkWood,x,0.37,z);
  col(-1.6,-12.2,0.4,-11.25);
  box(0.36,0.02,0.25,M.steel,-0.4,0.8,-11.7); // laptop base
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(0.34,0.22),laptopScreen); scr.position.set(-0.4,0.92,-11.83); scr.rotation.x=-0.25; scene.add(scr);
  const screenC=cvs(512,320,(g,w,h)=>{ g.fillStyle='#0a0f14'; g.fillRect(0,0,w,h); g.fillStyle='#c9f714'; g.font='600 22px Inter'; g.fillText('TRACKER · CLICK LOG',20,36); g.font='18px monospace';
    ['00:58  offer#77  geo PL','01:13  offer#77  OPEN  wifi: BAR_STAFF','01:13  offer#77  export → ??? ','01:21  landing cloned'].forEach((s,i)=>{ g.fillStyle=i===1?'#ff5a5a':'#9fb4c8'; g.fillText(s,20,90+i*44); }); });
  laptopScreen.map=tex(screenC); laptopScreen.needsUpdate=true;
  // banker lamp
  cyl(0.07,0.09,0.03,M.brass,-1.1,0.8,-11.8); cyl(0.01,0.01,0.3,M.brass,-1.1,0.95,-11.8); const sh=box(0.32,0.08,0.14,new THREE.MeshStandardMaterial({color:0x0a5a2a,roughness:0.3,emissive:0x1aff5a,emissiveIntensity:0.15}),-1.1,1.12,-11.75);
  // chair
  box(0.5,0.08,0.5,M.leatherBk,-0.5,0.48,-11.0); box(0.5,0.6,0.08,M.leatherBk,-0.5,0.8,-10.75); cyl(0.03,0.03,0.42,M.steel,-0.5,0.23,-11.0);
  // cabinets + safe + poster
  box(0.6,1.3,0.5,M.steel,-3.5,0.65,-12.1); box(0.6,1.3,0.5,M.steel,-2.85,0.65,-12.1); col(-3.85,-12.4,-2.5,-11.8);
  box(0.7,0.9,0.6,new THREE.MeshStandardMaterial({color:0x1d2024,roughness:0.4,metalness:0.7}),2.4,0.45,-12.0); col(2.0,-12.4,2.85,-11.65);
  const posterC=cvs(512,720,(g,w,h)=>{ g.fillStyle='#120d10'; g.fillRect(0,0,w,h); g.fillStyle='#c9f714'; g.font='900 120px "Big Shoulders Display", Impact'; g.textAlign='center'; g.fillText('AFF',w/2,250); g.fillText('LAND',w/2,370); g.fillStyle='#e8e2d6'; g.font='500 30px Inter'; g.fillText('семья превыше ROI',w/2,460); g.strokeStyle='#c9f714'; g.lineWidth=6; g.strokeRect(30,30,w-60,h-60); });
  plane(0.9,1.27,new THREE.MeshStandardMaterial({map:tex(posterC),roughness:0.7}),1.4,1.7,-12.48);
  plane(0.7,0.9,mkOfficeRain(),-3.98,1.8,-10.3,Math.PI/2);
}
function mkOfficeRain(){ return officeRain || new THREE.MeshBasicMaterial({color:0x111}); }

// ---------------- particles: dust, smoke, steam ----------------
const dustGeo = new THREE.BufferGeometry(); const DN=500; const dp=new Float32Array(DN*3), dv=new Float32Array(DN);
const dustZones=[[0,1.6,1.3,2.0],[8.3,-4.6,1.0,3.5],[-8.4,-1.5,0.9,2.6]];
for (let i=0;i<DN;i++){ const z=dustZones[i%3]; dp[i*3]=z[0]+rnd(-z[2],z[2]); dp[i*3+1]=rnd(0.4,z[3]); dp[i*3+2]=z[1]+rnd(-z[2],z[2]); dv[i]=rnd(0.3,1); }
dustGeo.setAttribute('position',new THREE.BufferAttribute(dp,3));
const dust = new THREE.Points(dustGeo,new THREE.PointsMaterial({map:softTex,size:0.018,color:new THREE.Color(2.2,1.9,1.5),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0.7}));
scene.add(dust);
const puffs = [];
function emitter(x,y,z,color,rate,rise,size,life){ return {x,y,z,color,rate,rise,size,life,acc:0}; }
const emitters = [emitter(-11.45,1.05,-4.35,0xffffff,2.2,0.45,0.35,2.6)]; // espresso steam; cigar added when Riddick is placed
const puffMat = ()=>new THREE.SpriteMaterial({map:smokeTex,transparent:true,depthWrite:false,opacity:0});
function updPuffs(dt){
  for (const e of emitters){ e.acc+=dt*e.rate*(RM?0.4:1); while(e.acc>1){ e.acc--; const s=new THREE.Sprite(puffMat()); s.material.color.set(e.color); s.position.set(e.x+rnd(-.03,.03),e.y,e.z+rnd(-.03,.03)); s.userData={age:0,life:e.life*rnd(.8,1.2),rise:e.rise,size:e.size,dx:rnd(-.06,.06),rot:rnd(-.5,.5)}; scene.add(s); puffs.push(s);} }
  for (let i=puffs.length-1;i>=0;i--){ const s=puffs[i], u=s.userData; u.age+=dt; const k=u.age/u.life; if(k>=1){ scene.remove(s); s.material.dispose(); puffs.splice(i,1); continue; }
    s.position.y+=u.rise*dt; s.position.x+=u.dx*dt; s.material.rotation+=u.rot*dt; const sc=u.size*(0.3+k*1.6); s.scale.set(sc,sc,1); s.material.opacity=Math.sin(k*Math.PI)*0.35; }
}

// ---------------- procedural extras (crowd) ----------------
const SK=[0xe0b394,0xc58c66,0x8d5a3b,0xf1cbb0,0xb07850,0x6b4228].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:0.6}));
const HAIR=[0x1a120c,0x3a2414,0x0a0a0a,0x6a4a2a,0xc8a060,0x2a1a10].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:0.75}));
const cloth=(c,r=0.8)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
const G = { thigh:new THREE.CapsuleGeometry(0.075,0.34,4,10), shin:new THREE.CapsuleGeometry(0.06,0.36,4,10), torso:new THREE.CapsuleGeometry(0.17,0.32,6,14),
  upper:new THREE.CapsuleGeometry(0.05,0.24,4,8), fore:new THREE.CapsuleGeometry(0.043,0.22,4,8), hand:new THREE.SphereGeometry(0.05,10,8), head:new THREE.SphereGeometry(0.105,20,16),
  shoe:new THREE.BoxGeometry(0.1,0.07,0.25), neck:new THREE.CylinderGeometry(0.045,0.05,0.1,10), cap:new THREE.SphereGeometry(0.112,18,10,0,Math.PI*2,0,Math.PI/2) };
const people = [];
function person(x,z,ry,o={}){
  const i=people.length, h=o.h||1.75;
  const root=new THREE.Group(); root.position.set(x,0,z); root.rotation.y=ry; root.scale.setScalar(h/1.75); scene.add(root);
  const body=new THREE.Group(); root.add(body);
  const mk=(g,m,px,py,pz,par,sx=1,sy=1,sz=1)=>{ const me=new THREE.Mesh(g,m); me.position.set(px,py,pz); me.scale.set(sx,sy,sz); me.castShadow=true; par.add(me); return me; };
  const top=cloth(o.top??0x222222,o.topR??0.8), pants=cloth(o.pants??0x15151a), skin=SK[o.skin??i%SK.length], shoe=cloth(o.shoe??0x0a0a0a,0.4);
  const leg=(sx)=>{ const hip=new THREE.Group(); hip.position.set(sx,0.92,0); body.add(hip); mk(G.thigh,pants,0,-0.22,0,hip);
    const knee=new THREE.Group(); knee.position.set(0,-0.45,0); hip.add(knee); mk(G.shin,pants,0,-0.22,0,knee); mk(G.shoe,shoe,0,-0.45,0.05,knee); return {hip,knee}; };
  const L=leg(-0.09), R=leg(0.09);
  mk(G.torso,top,0,1.22,0,body,1.08,1,0.7);
  if (o.skirt) mk(new THREE.CylinderGeometry(0.17,0.27,0.34,16),top,0,0.86,0,body);
  const arm=(sx)=>{ const sh=new THREE.Group(); sh.position.set(sx,1.43,0); body.add(sh); mk(G.upper,top,0,-0.16,0,sh);
    const el=new THREE.Group(); el.position.set(0,-0.31,0); sh.add(el); mk(G.fore,o.sleeves===false?skin:top,0,-0.14,0,el); mk(G.hand,skin,0,-0.3,0.01,el,0.8,1.1,0.6);
    sh.rotation.z = sx<0?0.1:-0.1; return {sh,el}; };
  const LA=arm(-0.235), RA=arm(0.235);
  mk(G.neck,skin,0,1.52,0,body);
  const head=new THREE.Group(); head.position.set(0,1.66,0); body.add(head);
  mk(G.head,skin,0,0,0.01,head,0.92,1.08,1);
  const hm=HAIR[o.hair??i%HAIR.length];
  mk(G.cap,hm,0,0.015,-0.01,head,0.98,o.long?1.0:0.9,1.04);
  if (o.long) mk(new THREE.CapsuleGeometry(0.09,0.22,4,10),hm,0,-0.12,-0.06,head,1.25,1,0.6);
  if (o.cap) { mk(G.cap,cloth(o.cap),0,0.03,0,head,1.04,0.8,1.06); mk(new THREE.BoxGeometry(0.16,0.015,0.12),cloth(o.cap),0,0.05,0.12,head); }
  if (o.cue){ const cue=mk(new THREE.CylinderGeometry(0.008,0.014,1.45,8),M.darkWood,0,-0.3,0.5,RA.el); cue.rotation.x=Math.PI/2.1; }
  if (o.glass){ const g=mk(new THREE.CylinderGeometry(0.03,0.025,0.1,10),new THREE.MeshPhysicalMaterial({color:0xd08a30,transparent:true,opacity:0.7,roughness:0.05}),0,-0.33,0.04,RA.el); }
  const p={root,body,L,R,LA,RA,head,ph:rnd(0,9),o,mode:o.mode||'idle',speed:0,look:0};
  people.push(p); return p;
}
// real people (Mixamo, free) are loaded into these anchors in loadAll()
const npcs=[];
function npc(x,z,ry,o={}){ const root=new THREE.Group(); root.position.set(x,0,z); root.rotation.y=ry; scene.add(root); const n={root,speed:0,o,mode:o.mode||'idle',mx:null,look:0,ph:rnd(0,9)}; npcs.push(n); if (o.solid!==false) col(x-0.22,z-0.22,x+0.22,z+0.22); return n; }
const bartender = npc(-9.82,-1.6,Math.PI/2,{m:'lewis',h:1.82,recol:[150,260,0.03,[34,34,40]]});   // teal polo -> black bar shirt                 // Gosha behind the bar
const buyer     = npc(-1.95,1.85,Math.PI/2+0.3,{m:'jody',tint:{Shirt:0x2b2e36,Zipper:0x9a9aa0}});                       // media buyer by the pool table, on the phone
const bouncer   = npc(-3.2,-6.6,Math.PI/2,{m:'alex',walk:true,solid:false,h:1.9});
const waitress  = npc(2,5,0,{m:'megan',walk:true,solid:false,h:1.68,tint:{Shirt:0x141416,Pants:0x121214,Sneakers:0x1a1a1a}});
npc(-7.95,-3.12,-Math.PI/2,{m:'kate',h:1.68,drink:0x2d5a1e});                     // drinking at the bar
npc(-7.95,0.62,-Math.PI/2+0.25,{m:'martha',h:1.66,drink:0x5a2e0e});               // drinking at the bar
npc(4.0,3.15,0.7,{m:'bryce',h:1.8,tint:{Shirt:0x17171a,Shorts:0x23252b,Sneakers:0x1c1c1c}});                             // two talking at the high table

                           // second high table: a joke and a laugh
npc(4.62,3.88,0.7+Math.PI,{m:'elizabeth',h:1.7});   // laughing at Bryce's joke across the high table
npc(1.3,3.1,Math.PI+0.4,{m:'louise',h:1.68});                    // texting by the pool table
npc(11.55,0.6,-Math.PI/2,{m:'adam',h:1.82,tint:{Hoodie:0x2c2e35,Pants:0x1c1d22,Sneakers:0x1a1a1a}});                     // leaning on the wall between booths
npc(-6.2,-5.4,0.6,{m:'leonard',h:1.85});                         // on the phone by the dartboard
// dance floor in front of the DJ booth
npc(3.2,-4.6,Math.PI*0.85,{m:'remy',h:1.78,solid:false,travel:true});

npc(3.9,-3.6,Math.PI*0.9,{m:'sophie',h:1.67,solid:false,travel:true,tint:{Cloth:0x1d4b55,Socks:0x151515}});
npc(2.5,-5.7,Math.PI*0.7,{m:'josh',h:1.8,solid:false,travel:true});
npc(5.3,-3.7,Math.PI*1.2,{m:'suzie',h:1.66,solid:false,tint:{Coat:0x3a2430}});
npc(8.05,-7.2,0.25,{m:'louise',h:1.7,solid:false,clip:'sittalk',tint:{Suit:0x4a0c18,Shirt:0x1a0a0e,Pants:0x120c0e,Heels:0x0c0c0c}}).root.position.y=0.1;   // Riddick's companion: burgundy suit, heels (was Eve's tactical armour)   // VIP: one girl on Riddick's left (Lana 16.12: only her at his table)
const dj = npc(4.0,-7.33,0,{m:'brian',h:1.8,solid:false,tint:{Shirt:0x16161a,Pants:0x141416}});   // close enough to reach the decks (djLive)
// waitress loop path
const wPath=[[2,5],[6.5,5.2],[8,0.8],[6.5,-3.6],[2.5,-3.6],[-3,-3.2],[-5,0],[-5,3],[-2,5.6]]; let wSeg=0;

function animPerson(p,t,dt){
  const s=Math.sin, ph=p.ph;
  const sitting=p.mode.startsWith('sit');
  if (sitting){ p.body.position.y=-0.47; p.L.hip.rotation.x=p.R.hip.rotation.x=-1.45; p.L.knee.rotation.x=p.R.knee.rotation.x=1.5; }
  if (p.mode==='walk'){
    const w=(p.wph=(p.wph||0)+dt*p.speed*5.4), a=s(w);
    p.L.hip.rotation.x=a*0.45; p.R.hip.rotation.x=-a*0.45; p.L.knee.rotation.x=Math.max(0,-s(w+0.9))*0.8; p.R.knee.rotation.x=Math.max(0,s(w+0.9))*0.8;
    p.LA.sh.rotation.x=-a*0.35; p.RA.sh.rotation.x=a*0.35; p.LA.el.rotation.x=p.RA.el.rotation.x=-0.25; p.body.position.y=Math.abs(Math.cos(w))*0.025*Math.min(1,p.speed);
    if (p.speed<0.05){ p.L.hip.rotation.x*=0.8; p.R.hip.rotation.x*=0.8; }
  } else if (p.mode==='dance'){
    const b=t*2*Math.PI*1.6/2+ph; p.body.position.y=Math.abs(s(b))*0.05; p.body.rotation.y=s(b*0.5)*0.35; p.L.knee.rotation.x=Math.abs(s(b))*0.25; p.R.knee.rotation.x=Math.abs(s(b+1))*0.25;
    p.LA.sh.rotation.x=-1.2-s(b)*0.6; p.RA.sh.rotation.x=-1.0+s(b)*0.6; p.LA.el.rotation.x=-0.8; p.RA.el.rotation.x=-0.6; p.head.rotation.x=s(b*2)*0.08;
  } else if (p.mode==='cue'){
    const k=(t*0.45+ph)%1, stroke=k<0.25?s(k/0.25*Math.PI*2)*0.12:0;
    p.body.rotation.x=0.45; p.body.position.y=-0.04; p.RA.sh.rotation.x=-0.9+stroke; p.RA.el.rotation.x=-0.9; p.LA.sh.rotation.x=-1.25; p.LA.el.rotation.x=-0.2; p.L.hip.rotation.x=-0.35; p.R.hip.rotation.x=0.25;
  } else {
    p.body.rotation.z=s(t*0.6+ph)*0.012; p.body.position.y=(sitting?-0.47:0)+s(t*1.6+ph)*0.004;
    if (!sitting){ p.L.hip.rotation.x=0; p.R.hip.rotation.x=0; }
    p.LA.el.rotation.x=-0.15;
    if (p.mode.includes('talk')){ const g=Math.max(0,s(t*0.9+ph)); p.RA.sh.rotation.x=-0.3-g*0.5+s(t*3+ph)*0.08*g; p.RA.el.rotation.x=-0.6-g*0.6; p.LA.sh.rotation.x=-0.1+Math.max(0,s(t*0.7+ph+2))*-0.3; }
    else { p.RA.sh.rotation.x=p.o.glass?-0.35:0; p.RA.el.rotation.x=p.o.glass?-1.2:-0.15; }
  }
  // head: look at player when near, else wander
  let ly=s(t*0.35+ph)*0.35, lx=s(t*0.5+ph*2)*0.05;
  if (player && p.mode!=='cue' && p.mode!=='dance'){ const dx=player.position.x-p.root.position.x, dz=player.position.z-p.root.position.z, d=Math.hypot(dx,dz);
    if (d<2.6){ let a=Math.atan2(dx,dz)-p.root.rotation.y-p.body.rotation.y; a=Math.atan2(Math.sin(a),Math.cos(a)); if (Math.abs(a)<1.6){ ly=THREE.MathUtils.clamp(a,-1.0,1.0); lx=0.05; } } }
  p.look+=(ly-p.look)*Math.min(1,dt*4); p.head.rotation.y=p.look; p.head.rotation.x=lx;
}

// ---------------- GLB characters ----------------
let player=null, riddick=null, pMixer=null, rMixer=null, pIdle=null, pWalk=null, rHead=null, rNeck=null;
const loader = new THREE.GLTFLoader(); if (window.MeshoptDecoder) loader.setMeshoptDecoder(MeshoptDecoder);   /* compressed GLBs (gltf-transform meshopt + webp), 136 -> 40 MB */
const loadState = {a:0,b:0,ta:0,tb:0};
function loadGLB(url,key){ return new Promise((res,rej)=>loader.load(url,res,(e)=>{ loadState[key]=e.loaded; loadState['t'+key]=e.total||0; showLoad(); },rej)); }
function showLoad(){ const l=loadState.a+loadState.b, tt=loadState.ta+loadState.tb; $('#loadBar').style.width=(tt?Math.min(100,l/tt*100):Math.min(90,l/2e6))+'%'; $('#loadtxt').textContent=`Загружаю персонажей… ${(l/1048576).toFixed(1)}${tt&&tt>l?' / '+(tt/1048576).toFixed(1):''} МБ`; }
function prepModel(gltf,height){
  // Meshy rigs: bones in cm under a 0.01 armature, so measure the skeleton, not the bind-pose geometry
  const root=gltf.scene; root.updateMatrixWorld(true);
  const top=findBone(root,/head_?end|headtop/i)||findBone(root,/^head$/i);
  const tp=new V3(); top.getWorldPosition(tp); // native rig already stands on y=0 at its rigging height
  const s=height/(tp.y+0.03); root.scale.setScalar(s);
  const g=new THREE.Group(); g.add(root);
  root.traverse(o=>{ if(o.isMesh){ o.castShadow=true; o.receiveShadow=true; o.frustumCulled=false; if(o.material){ o.material.envMapIntensity=0.55; } } });
  return g;
}
function cleanClip(clip,borrowed){
  const c=clip.clone();
  c.tracks=c.tracks.filter(t=>{ if (t.name.endsWith('.scale')) return false; if (!t.name.endsWith('.position')) return true;
    if (borrowed) return false; const bone=t.name.split('.')[0];
    if (/hips|pelvis|root/i.test(bone)){ const v=t.values, x0=v[0], z0=v[2]; for (let i=0;i<v.length;i+=3){ v[i]=x0; v[i+2]=z0; } return true; }
    return true; });
  return c;
}
// heroine v2 has open flat hands and no finger bones: curl the fingers into a loose fist in bind space, once at load.
// Hand bone: +Y to the fingertips, palm on the sign*X side. Verts past the knuckle line wrap along an arc toward the palm.
function makeFists(sm,sign,amt){ const sk=sm.skeleton, g=sm.geometry, P=g.attributes.position, N=g.attributes.normal, SI=g.attributes.skinIndex, SW=g.attributes.skinWeight;
  // morph targets instead of baking (Lana 18.12: fists clenched even at rest looked wrong): per hand [relaxed curl, tight fist]; influences set each frame in the pose code
  const v=new THREE.Vector3(), n=new THREE.Vector3(), q=new THREE.Quaternion(), Z=new THREE.Vector3(0,0,1); let moved=0;
  const tg=[], tn=[], names=[], nail=new Float32Array(P.count);
  for (const [nm,sg] of [['LeftHand',sign.L],['RightHand',sign.R]]){ const bi=sk.bones.findIndex(b=>b.name===nm); if (bi<0) continue;
    const inv=sk.boneInverses[bi], bind=inv.clone().invert(), rotB=new THREE.Quaternion().setFromRotationMatrix(bind), rotI=rotB.clone().invert();
    let ymax=0; const idx=[], wv=[];
    for (let i=0;i<P.count;i++){ const ids=[SI.getX(i),SI.getY(i),SI.getZ(i),SI.getW(i)], ws=[SW.getX(i),SW.getY(i),SW.getZ(i),SW.getW(i)]; let w=0; for (let j=0;j<4;j++) if (ids[j]===bi) w+=ws[j]; if (w<0.6) continue;
      v.fromBufferAttribute(P,i).applyMatrix4(inv); idx.push(i); wv.push(w); if (v.y>ymax) ymax=v.y; }
    // feminine hand (Lana 18.12: hands looked male): narrower palm, slimmer fingers, in hand-bone space about the bone axis; blended by the hand weight so the wrist seam stays smooth
    const SL=window.__handSlim||[0.8,0.72];
    idx.forEach((i,k)=>{ v.fromBufferAttribute(P,i).applyMatrix4(inv); const t=THREE.MathUtils.smoothstep(v.y/ymax,0.35,0.6), f=1-(1-(SL[0]+(SL[1]-SL[0])*t))*Math.min(1,(wv[k]-0.6)/0.3+0.4);
      v.x*=f; v.z*=f; v.applyMatrix4(bind); P.setXYZ(i,v.x,v.y,v.z); });
    // nails: back of the hand (+x after the sign flip), last ~13% of the length
    { let xmn=1e9,xmx=-1e9; const tip=[]; for (const i of idx){ v.fromBufferAttribute(P,i).applyMatrix4(inv); if (v.y>ymax*0.83){ const x=v.x*sg; tip.push([i,x,v.y]); xmn=Math.min(xmn,x); xmx=Math.max(xmx,x); } }
      for (const [i,x,y] of tip){ nail[i]=THREE.MathUtils.smoothstep(y/ymax,0.83,0.875)*THREE.MathUtils.smoothstep((x-xmn)/(xmx-xmn+1e-9),0.45,0.62); } }
    for (const [kind,a] of [['relax',0.3*amt],['fist',amt]]){ const yK=ymax*(kind==='relax'?0.42:0.5), L=ymax-yK, r=L/(Math.PI*0.85*a);
      const dp=new Float32Array(P.count*3), dn=new Float32Array(P.count*3);
      for (const i of idx){ v.fromBufferAttribute(P,i).applyMatrix4(inv); const d=v.y-yK; if (d<=0) continue;
        const phi=d/r, x=v.x*sg, rr=r+x;   // palm side is −x after the sign flip
        v.x=sg*(-r+rr*Math.cos(phi)); v.y=yK+rr*Math.sin(phi); v.applyMatrix4(bind);
        dp[i*3]=v.x-P.getX(i); dp[i*3+1]=v.y-P.getY(i); dp[i*3+2]=v.z-P.getZ(i);
        if (N){ n.fromBufferAttribute(N,i).applyQuaternion(rotI); q.setFromAxisAngle(Z,phi*sg); n.applyQuaternion(q).applyQuaternion(rotB); dn[i*3]=n.x-N.getX(i); dn[i*3+1]=n.y-N.getY(i); dn[i*3+2]=n.z-N.getZ(i); }
        if (kind==='fist') moved++; }
      tg.push(new THREE.BufferAttribute(dp,3)); tn.push(new THREE.BufferAttribute(dn,3)); names.push(nm[0]+kind); } }
  if (!tg.length) return 0;
  g.setAttribute('nail',new THREE.BufferAttribute(nail,1));
  const mats=Array.isArray(sm.material)?sm.material:[sm.material];
  for (const m of mats){ const prev=m.onBeforeCompile; m.onBeforeCompile=(sh,r)=>{ if (prev) prev(sh,r);
      sh.vertexShader='attribute float nail;\nvarying float vNail;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n  vNail=nail;');
      sh.fragmentShader='varying float vNail;\n'+sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.30,0.015,0.035),vNail*0.92);')
        .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n  roughnessFactor=mix(roughnessFactor,0.25,vNail);'); };
    m.customProgramCacheKey=()=>'heroNails'; m.needsUpdate=true; }
  g.morphAttributes.position=tg; if (N) g.morphAttributes.normal=tn; g.morphTargetsRelative=true; sm.updateMorphTargets();
  sm.userData.fistIdx={}; names.forEach((k,i)=>{ sm.userData.fistIdx[k]=i; sm.morphTargetInfluences[i]=k.endsWith('relax')?1:0; });
  sm.frustumCulled=false; window.__fistMesh=sm; return moved; }
// per-hand clench 0 = relaxed, 1 = tight fist
function setFists(l,r){ const sm=window.__fistMesh; if (!sm||!sm.morphTargetInfluences) return; const I=sm.userData.fistIdx, M=sm.morphTargetInfluences;
  for (const [h,c] of [['L',l],['R',r]]){ if (I[h+'fist']===undefined) continue; M[I[h+'fist']]+=(c-M[I[h+'fist']])*0.3; M[I[h+'relax']]=1-M[I[h+'fist']]; } }
function restMap(root){ const m={}; root.traverse(o=>{ if(o.isBone) m[o.name]=o.quaternion.clone(); }); return m; }
// retarget a clip between Meshy rigs with the same bone names but different rest rotations
function retarget(clip,restS,restT,mode){
  const c=clip.clone(); const q=new THREE.Quaternion(), a=new THREE.Quaternion(), b=new THREE.Quaternion();
  for (const t of c.tracks){ if (!t.name.endsWith('.quaternion')) continue; const bone=t.name.split('.')[0]; const rs=restS[bone], rt=restT[bone]; if(!rs||!rt) continue;
    const inv=rs.clone().invert(); const v=t.values;
    for (let i=0;i<v.length;i+=4){ q.fromArray(v,i); if (mode===1){ a.copy(rt).multiply(inv).multiply(q); } else { a.copy(q).multiply(inv).multiply(rt); } a.toArray(v,i); } }
  return c;
}
function findBone(root,re){ let b=null; root.traverse(o=>{ if(!b && o.isBone && re.test(o.name)) b=o; }); return b; }
// The heroine's auto-rig ties jacket vertices on her sides to the upper-arm bones, so a raised arm drags a leather "wing" out of her ribs.
// In bind pose, any arm-weighted vertex far from the upper-arm axis (or above/inside the shoulder joint) belongs to the torso: hand that weight to the chest.
const GC=['getX','getY','getZ','getW'], SC=['setX','setY','setZ','setW'];
const gc=(a,i,j)=>a[GC[j]](i), sc=(a,i,j,v)=>a[SC[j]](i,v);
// Meshy bound skirt/hip/thigh verts to the forearm & hand (her arms hang along the skirt in the bind pose),
// so every punch dragged the skirt and the side of the body. Keep only verts close to the forearm/hand axis;
// hand the rest back to the vertex's own body bones (or Hips / Spine02 by height).
function fixHandSkin(root){
  root.traverse(m=>{ if (!m.isSkinnedMesh) return;
    const sk=m.skeleton, B=sk.bones, I=n=>B.findIndex(b=>b.name===n);
    const hips=I('Hips'), low=I('Spine02')>=0?I('Spine02'):I('Spine01'); if (hips<0||low<0) return;
    const geo=m.geometry, pos=geo.attributes.position, si=geo.attributes.skinIndex, sw=geo.attributes.skinWeight; if (!si||!sw) return;
    const jp=i=>new V3().setFromMatrixPosition(new THREE.Matrix4().copy(sk.boneInverses[i]).invert());
    const segD=(p,A,C)=>{ const ab=C.clone().sub(A), t=THREE.MathUtils.clamp(p.clone().sub(A).dot(ab)/ab.lengthSq(),0,1); return p.distanceTo(A.clone().addScaledVector(ab,t)); };
    const N=pos.count, P=[]; for (let i=0;i<N;i++) P.push(new V3().fromBufferAttribute(pos,i).applyMatrix4(m.bindMatrix));
    // weld by position so UV seams don't split the surface, then build edge adjacency
    const WELD=!!m.userData.weld, key=new Map(), wid=new Int32Array(N); for (let i=0;i<N;i++){ if (!WELD){ wid[i]=i; continue; } const k=Math.round(P[i].x*2000)+'_'+Math.round(P[i].y*2000)+'_'+Math.round(P[i].z*2000); if (!key.has(k)) key.set(k,key.size); wid[i]=key.get(k); }
    const W=WELD?key.size:N, adj=Array.from({length:W},()=>[]), idx=geo.index?geo.index.array:null, tri=idx?idx.length:N;
    for (let t=0;t<tri;t+=3){ const a=wid[idx?idx[t]:t], b=wid[idx?idx[t+1]:t+1], c=wid[idx?idx[t+2]:t+2]; adj[a].push(b,c); adj[b].push(a,c); adj[c].push(a,b); }
    const members=Array.from({length:W},()=>[]); for (let i=0;i<N;i++) members[wid[i]].push(i);
    const hipY=jp(hips).y; let moved=0;
    for (const side of ['Left','Right']){
      const ia=I(side+'Arm'), ie=I(side+'ForeArm'), ih=I(side+'Hand'); if (ie<0||ih<0) continue;
      const S=jp(ia), E=jp(ie), Wr=jp(ih), tip=Wr.clone().addScaledVector(Wr.clone().sub(E).normalize(),0.2);
      const chain=new Set(); B.forEach((b,i)=>{ if (b.name.startsWith(side) && /(ForeArm|Hand|Thumb|Index|Middle|Ring|Pinky)/.test(b.name)) chain.add(i); });
      const rr=p=>Math.min(segD(p,S,E),segD(p,E,Wr),segD(p,Wr,tip));
      // seed: verts hugging the arm/hand axis; grow over mesh edges, never more than 13 cm off the axis
      const seen=new Uint8Array(W), q=[]; for (let w=0;w<W;w++){ const i=members[w][0]; if (rr(P[i])<0.035){ seen[w]=1; q.push(w); } }
      while (q.length){ const w=q.pop(); for (const n of adj[w]) if (!seen[n] && rr(P[members[n][0]])<0.13){ seen[n]=1; q.push(n); } }
      for (let i=0;i<N;i++){ if (seen[wid[i]]) continue;
        let give=0; for (let j=0;j<4;j++) if (chain.has(gc(si,i,j))){ give+=gc(sw,i,j); sc(sw,i,j,0); } if (give<1e-4) continue;
        let body=0; for (let j=0;j<4;j++) if (!chain.has(gc(si,i,j))) body+=gc(sw,i,j);
        if (body>0.02){ for (let j=0;j<4;j++) if (!chain.has(gc(si,i,j))){ const w=gc(sw,i,j); sc(sw,i,j,w+give*w/body); } }
        else { const tb=P[i].y<hipY+0.08?hips:low; let slot=0; for (let j=0;j<4;j++) if (chain.has(gc(si,i,j))) slot=j; sc(si,i,slot,tb); sc(sw,i,slot,1); }
        let t=0; for (let j=0;j<4;j++) t+=gc(sw,i,j); if (t>0) for (let j=0;j<4;j++) sc(sw,i,j,gc(sw,i,j)/t);
        moved++; }
    }
    si.needsUpdate=true; sw.needsUpdate=true; m.userData.handSkinFixed=moved; });
}
function fixArmWeights(root){
  root.traverse(m=>{ if (!m.isSkinnedMesh) return;
    const sk=m.skeleton, bones=sk.bones, idx=n=>bones.findIndex(b=>b.name===n);
    const chest=idx('Spine02')>=0?idx('Spine02'):idx('Spine01'); if (chest<0) return;
    const pos=m.geometry.attributes.position, si=m.geometry.attributes.skinIndex, sw=m.geometry.attributes.skinWeight; if (!si||!sw) return;
    const jp=i=>new V3().setFromMatrixPosition(new THREE.Matrix4().copy(sk.boneInverses[i]).invert());
    let moved=0;
    for (const side of ['Right','Left']){
      const ia=idx(side+'Arm'), ie=idx(side+'ForeArm'), is=idx(side+'Shoulder'); if (ia<0||ie<0) continue;
      const S=jp(ia), E=jp(ie), ax=E.clone().sub(S), L=ax.length(); ax.normalize();
      const v=new V3();
      for (let i=0;i<pos.count;i++){
        let wArm=0; for (let j=0;j<4;j++){ const b=gc(si,i,j); if (b===ia||b===is) wArm+=gc(sw,i,j); } if (wArm<0.01) continue;
        v.fromBufferAttribute(pos,i).applyMatrix4(m.bindMatrix);
        const d=v.clone().sub(S), t=d.dot(ax)/L, r=d.clone().addScaledVector(ax,-d.dot(ax)).length()/L;
        // sleeve = close to the axis along the upper arm; everything else is torso/collar
        let keep = t>0.12 ? THREE.MathUtils.clamp((0.42-r)/0.12,0,1) : (t>-0.05 ? THREE.MathUtils.clamp((0.3-r)/0.12,0,1)*THREE.MathUtils.clamp((t+0.05)/0.17,0,1) : 0);
        // the jacket's side panel hangs 7–9 cm inside the arm axis (the sleeve's inner wall is 4–6 cm): that is torso, not sleeve
        { const tc=THREE.MathUtils.clamp(t,0,1), qx=S.x+ax.x*tc*L, rAbs=r*L; if (qx*(v.x-qx)<0 && rAbs>0.062) keep*=THREE.MathUtils.clamp((0.07-rAbs)/0.008,0,1); }
        if (keep>=0.999) continue;
        let give=0; for (let j=0;j<4;j++){ const b=gc(si,i,j); if (b===ia||b===is){ const w=gc(sw,i,j); sc(sw,i,j,w*keep); give+=w*(1-keep); } }
        // add the freed weight to the chest slot (reuse it if present, else the smallest slot)
        let slot=-1; for (let j=0;j<4;j++) if (gc(si,i,j)===chest) slot=j;
        if (slot<0){ let mn=9; for (let j=0;j<4;j++){ const w=gc(sw,i,j); if (w<mn){ mn=w; slot=j; } } sc(si,i,slot,chest); }
        sc(sw,i,slot,gc(sw,i,slot)+give); moved++;
      }
    }
    // keep weights summing to 1
    for (let i=0;i<pos.count;i++){ let t=0; for (let j=0;j<4;j++) t+=gc(sw,i,j); if (t>0) for (let j=0;j<4;j++) sc(sw,i,j,gc(sw,i,j)/t); }
    si.needsUpdate=true; sw.needsUpdate=true; m.userData.armFix=moved;
  });
}

// ---------------- game state ----------------
const S = { phase:'title', board:false, links:{}, solved:false, clues:[false,false,false], talked:false, tries:0, caught:0, gameMin:120, startT:0, playT:0, sus:0, sneak:false, coins:3, hack:0, hackDone:false, doorCheck:false, dlg:null, done:false };
const DAWN = 330; // 05:30
const keys = {};
let camYaw=Math.PI, camPitch=0.16, camDist=3.0, camYawT=camYaw; const CAMROOM={id:null};
const joy={x:0,y:0,id:null};

// interactables
const inter = [];
function addInt(o){ inter.push(o); return o; }
// clue markers
const markerMat = new THREE.MeshBasicMaterial({color:new THREE.Color(0.79*3,0.97*3,0.08*3),transparent:true,opacity:0.8,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
function marker(x,y,z){ const m=new THREE.Mesh(new THREE.RingGeometry(0.12,0.16,32),markerMat.clone()); m.rotation.x=-Math.PI/2; m.position.set(x,y+0.01,z); m.visible=false; scene.add(m);
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:softTex,color:new THREE.Color(2,2.6,0.4),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true})); sp.position.set(x,y+0.08,z); sp.scale.set(0.25,0.25,1); sp.visible=false; scene.add(sp); return {m,sp}; }
// clue props
{ const usb=box(0.06,0.012,0.022,new THREE.MeshStandardMaterial({color:0xc9f714,roughness:0.4}),1.55,0.01,2.5,{cast:false}); usb.rotation.y=0.6;
  const nap=box(0.16,0.004,0.16,M.paper,10.65,0.78,2.55,{cast:false}); nap.rotation.y=0.3; }
const clueDefs = [
  {i:0,name:'Флешка у бильярда',pos:new V3(1.55,0,2.5),y:0.01,
   lines:['Флешка с наклейкой «geo_setup_final». Пустая.','Лежит прямо на проходе у бильярда. Слишком на виду, будто её подбросили, чтобы подумали на того, кто играет.']},
  {i:1,name:'Салфетка в кабинке',pos:new V3(10.65,0,2.55),y:0.78,r:2.0,
   lines:['Салфетка с надписью: «Ссылка ушла. Остаток — наличкой».','Вместо подписи — смайлик с бокалом коктейля. Где-то в баре ты уже видела такой рисунок.']},
  {i:2,name:'Ноутбук в офисе',pos:new V3(-0.4,0,-11.7),y:0.8,
   lines:['Лог трекера: кампанию на новое ГЕО открыли в 01:13 через Wi-Fi «BAR_STAFF». В 01:21 связку выгрузили: источник, креативы, лендинг.','Рядом журнал смен. Охрана в 01:13 — на входе, это видно на камере. Бармен: «перерыв 01:05–01:20».']},
];
clueDefs.forEach(c=>{ c.mk=marker(c.pos.x,c.y,c.pos.z);
  c.finish=()=>{ S.clues[c.i]=true; saveGame(); c.mk.m.visible=c.mk.sp.visible=false; sfx('clue');
    say(c.lines.map(t=>({who:'me',t,cam:false})), ()=>{ const n=S.clues.filter(Boolean).length; toast(`Улика ${n} из 3`, n===3?(TOUCH?'Сложи улики на доске (кнопка «Доска») и возвращайся к Риддику.':'Сложи улики на доске (Tab) и возвращайся к Риддику.'):c.name+' — на доске улик (Tab).'); updObj(); $('#bBoard').classList.add('new'); }); };
  addInt({pos:c.pos, r:c.r||1.25, label:()=>c.i===2?(S.hack>0?'Копирую лог…':'Скопировать лог трекера'):'Осмотреть: '+c.name.toLowerCase(), on:()=>S.talked && !S.clues[c.i] && !(c.i===2&&S.hack>0), act:()=>{ if (c.i===2){ S.hack=0.001; sfx('clue'); return; } S.clues[c.i]=true; c.mk.m.visible=c.mk.sp.visible=false; sfx('clue');
    say(c.lines.map(t=>({who:'me',t,cam:false})), ()=>{ const n=S.clues.filter(Boolean).length; toast(`Улика ${n} из 3`, n===3?(TOUCH?'Сложи улики на доске (кнопка «Доска») и возвращайся к Риддику.':'Сложи улики на доске (Tab) и возвращайся к Риддику.'):c.name+' — на доске улик (Tab).'); updObj(); $('#bBoard').classList.add('new'); }); }}); });
// NPC chatter
addInt({pos:new V3(-9.6,0,-1.6), r:1.5, label:()=>'Поговорить с барменом', on:()=>true, act:()=>say([{who:'gosha',t: S.clues[1]?'Что смотришь? Я весь вечер за стойкой. Ну, почти весь.':'Что будешь? Сегодня все нервные. Риддик не в духе, так что пей молча.'}])});
addInt({pos:new V3(-1.95,0,1.85), r:1.4, label:()=>'Поговорить с медиабайером', on:()=>true, act:()=>say([{who:'buyer',t:'Не смотри на меня так. Я весь вечер тут, у стола. Все видели.'}])});
addInt({pos:bouncer.root.position, r:1.6, label:()=>'Поговорить с охранником', on:()=>!inRestricted(player.position), act:()=>say([{who:'timur',t:'Дальше ленты — только персонал. Проходи мимо.'}])});

const WHO = { thug:{n:'Громила · охрана Риддика',img:''}, riddick:{n:'Риддик',img:'assets/p_riddick.jpg'}, me:{n:'Ты',img:'assets/p_mascot.jpg'}, gosha:{n:'Гоша · бармен',img:''}, buyer:{n:'Медиабайер',img:''}, timur:{n:'Тимур · охрана',img:''} };

// ---------------- dialog ----------------
let typeT=0;
function say(lines,done,opts){ S.dlg={lines,i:0,done,opts}; showLine(); }
function showLine(){
  const d=S.dlg; const L=d.lines[d.i]; const w=WHO[L.who];
  $('#dlg').classList.remove('hide'); $('#dWho').textContent=w.n;
  const im=$('#dImg'); if (w.img){ im.src=w.img; im.style.visibility='visible'; } else im.style.visibility='hidden';
  dlgCam(L.cam===false?null:L.who);
  $('#dTxt').textContent=''; d.full=window.tr(L.t); d.k=0; typeT=0;
  const last=d.i===d.lines.length-1; const o=$('#dOpts'); o.innerHTML='';
  $('#dNext').style.display = (last && d.opts) ? 'none':'block';
}
function finishType(){ const d=S.dlg; if(!d) return; d.k=d.full.length; $('#dTxt').textContent=d.full; showOpts(); }
function showOpts(){ const d=S.dlg; if (d.i!==d.lines.length-1 || !d.opts || $('#dOpts').childElementCount) return;
  d.opts.forEach(([label,fn],k)=>{ const b=document.createElement('button'); b.type='button'; b.textContent=(k+1)+'. '+label; b.onclick=(e)=>{ e.stopPropagation(); closeDlg(); fn(); }; $('#dOpts').appendChild(b); });
  $('#dOpts button').focus(); }
function advance(){ const d=S.dlg; if(!d) return; if (d.k<d.full.length){ finishType(); return; } if (d.i===d.lines.length-1 && d.opts) return; d.i++; if (d.i>=d.lines.length){ const f=d.done; closeDlg(); f&&f(); } else showLine(); }
function closeDlg(){ S.dlg=null; $('#dlg').classList.add('hide'); dlgCam(null); canvas.focus(); }
// cinematic close-ups (HappyWan clips) behind the dialog box: a "camera cut" to whoever speaks
const CAM={riddick:'cutscenes/cam_don.mp4', me:'cutscenes/cam_me.mp4', thug:'cutscenes/cam_thug.mp4', madam:'cutscenes/cam_madam.mp4'};
let camWho=null;
function dlgCam(who){
  const box=$('#dlgCam'), v=$('#dlgCamV'), src=who&&CAM[who]&&AMAP[CAM[who]]?CAM[who]:null;
  if (!src){ box.classList.remove('on'); camWho=null; setTimeout(()=>{ if(!camWho) v.pause(); },400); return; }
  if (camWho!==who){ camWho=who; v.src=U(src); v.currentTime=0; }
  v.play().catch(()=>{}); box.classList.add('on');
}
$('#dlg').addEventListener('click',()=>advance());

// ---------------- Riddick logic ----------------
function talkRiddick(){
  if (!S.talked){
    say([{who:'riddick',t: F.won?'Ты уложила двоих моих парней, чтобы до меня дойти. Садись. Ты же новенькая? Тогда слушай внимательно.':'Садись. Ты же новенькая? Тогда слушай внимательно.'},
         {who:'riddick',t:'Сегодня кто-то слил мою связку по проливу на новое ГЕО. Источник, креативы, лендинг — всё. Конкурент уже льёт по ней трафик.'},
         {who:'riddick',t:'Это сделал кто-то из своих. Найди три улики до рассвета и скажи мне имя.'},
         {who:'riddick',t:'И не лезь за красную ленту при Тимуре. Он сначала выводит, потом спрашивает.'}],
        ()=>{ S.talked=true; saveGame(); clueDefs.forEach(c=>{ c.mk.m.visible=c.mk.sp.visible=true; }); toast('Найди 3 улики','Светящиеся метки — места, где стоит посмотреть.'); updObj(); });
  } else if (S.clues.every(Boolean)){
    say([{who:'riddick',t:'Ну? Кто слил связку?'}],null,[
      ['Медиабайер у бильярда — флешка лежала у его стола',()=>accuse('buyer')],
      [(S.solved?'✓ ':'')+'Гоша-бармен — его смайлик на салфетке и Wi-Fi персонала в его перерыв'+(S.solved?' (доказано на доске)':''),()=>accuse('gosha')],
      ['Тимур-охранник — у него ключ от офиса',()=>accuse('timur')]]);
  } else say([{who:'riddick',t:`У тебя ${S.clues.filter(Boolean).length} из 3. Приходи, когда будет всё. Рассвет ждать не будет.`}]);
}
function accuse(who){
  if (who==='gosha'){
    say([{who:'riddick',t:'Гоша… Наливал мне десять лет.'},{who:'riddick',t:'Ты принесла правду, а не версию. В AffLand это редкость. Добро пожаловать в семью.'}],()=>finish(true));
  } else { S.tries++;
    if (S.tries<2) say([{who:'riddick',t: who==='buyer'?'Флешку подбросили, чтобы ты так и подумала. Посмотри на улики ещё раз.':'Тимур был на входе, это видно на камере. Подумай ещё.'}],()=>talkRiddick());
    else say([{who:'riddick',t:'Две ошибки за ночь. Ты не убедила меня. Иди, отдохни. Поговорим, когда научишься слушать улики.'}],()=>finish(false));
  }
}


// ---------------- evidence board ----------------
// cork board with mugshots rendered from the live scene, the clues found so far and red threads the player pins between them
const SUSP=[{k:'buyer',n:'Медиабайер',s:'весь вечер у бильярда',npc:()=>buyer,x:20},{k:'gosha',n:'Гоша',s:'бармен · 10 лет у Риддика',npc:()=>bartender,x:50},{k:'timur',n:'Тимур',s:'охрана · ключ от офиса',npc:()=>bouncer,x:80}];
const CLUEB=[
  {t:'Флешка у бильярда',d:'«geo_setup_final», пустая. Лежала на самом виду.',x:22,r:-3,ok:'buyer',fake:true,
   good:'Флешку подбросили на виду — байера хотели подставить. Ложный след.',
   bad:{gosha:'Флешка ничего не говорит про бар. Кого она должна была подставить?',timur:'Тимур к бильярду не подходил. Кому выгодно, чтобы флешку нашли у стола?'}},
  {t:'Салфетка в кабинке',d:'«Ссылка ушла. Остаток — наличкой». Смайлик с бокалом.',x:50,r:2,ok:'gosha',
   good:'Смайлик с бокалом — так рисуют на чеках в этом баре. Почерк Гоши.',
   bad:{buyer:'Байер не рисует смайлики на салфетках бара. Где ты видела этот бокал?',timur:'Тимур не стоит за стойкой. Чей это рисунок — бокал коктейля?'}},
  {t:'Ноутбук в офисе',d:'01:13 вход через Wi-Fi «BAR_STAFF». Охрана на входе, бармен на перерыве 01:05–01:20.',x:78,r:-2,ok:'gosha',
   good:'Wi-Fi персонала в 01:13 — ровно в перерыв Гоши. Тимур в это время на камере у входа: у него алиби.',
   bad:{buyer:'Байер не знает пароль от сети персонала. У кого он есть?',timur:'В 01:13 Тимур на камере у входа. Это алиби, а не улика.'}}];
let bSel=-1; const shots={}; const CLUE_IMG=['c_usb.jpg','c_napkin.jpg','c_laptop.jpg'];
function mugshot(n){
  const m=n.mx, head=m&&m.head; if (!head) return null;
  n.root.updateMatrixWorld(true); const hp=head.getWorldPosition(new V3());
  const ry=n.root.rotation.y, f=new V3(Math.sin(ry),0,Math.cos(ry));
  const cam=new THREE.PerspectiveCamera(28,0.8,0.05,30); cam.position.copy(hp).addScaledVector(f,1.0); cam.position.y+=0.02; cam.lookAt(hp.x,hp.y-0.1,hp.z);
  const W=200,H=250, pr=renderer.getPixelRatio(), sz=renderer.getSize(new THREE.Vector2()), ex=renderer.toneMappingExposure;
  const c=document.createElement('canvas'); c.width=W; c.height=H;
  renderer.setRenderTarget(null); renderer.toneMappingExposure=2.4; renderer.setViewport(0,0,W,H); renderer.setScissor(0,0,W,H); renderer.setScissorTest(true);
  renderer.render(scene,cam);
  c.getContext('2d').drawImage(renderer.domElement,0,renderer.domElement.height-H*pr,W*pr,H*pr,0,0,W,H);
  renderer.setScissorTest(false); renderer.setViewport(0,0,sz.x,sz.y); renderer.toneMappingExposure=ex;
  return c; }
function buildBoard(){
  const cork=$('#cork'); cork.querySelectorAll('.card,.tag').forEach(e=>e.remove());
  const mk=(html,cls,x,y,r,extra={})=>{ const b=document.createElement('button'); b.type='button'; b.className='card '+cls; b.style.left=x+'%'; b.style.top=y+'%'; b.style.setProperty('--r',(r||0)+'deg'); b.innerHTML='<i class="pin"></i>'+html; Object.assign(b.dataset,extra); cork.appendChild(b); return b; };
  mk('<b>Слита связка Риддика</b><br>Пролив на новое ГЕО. 01:13 — кто-то вошёл в трекер. 01:21 — связку выгрузили. Конкурент уже льёт по ней трафик.','case',14,19,1,{id:'case'}).disabled=true;
  SUSP.forEach((p,i)=>{ const b=mk(`<span class="ph"></span><b>${p.n}</b><small>${p.s}</small><span class="stamp" data-st></span>`,'photo',p.x,80,(i-1)*3,{s:p.k,n:String(i+4)});
    // Lana 17.12: real photos instead of grey scene renders
    { const im=document.createElement('img'); im.alt=p.n; im.src=U('assets/board/s_'+p.k+'.jpg'); im.decoding='async'; b.querySelector('.ph').replaceWith(im); }
    b.addEventListener('click',()=>{ if (bSel<0){ bSay('Сначала выбери улику — записку сверху.'); return; } linkClue(bSel,p.k); }); });
  CLUEB.forEach((c,i)=>{ const have=S.clues[i];
    const b=mk(have?`<img class="ev" src="${U('assets/board/'+CLUE_IMG[i])}" alt=""><b>${c.t}</b>${c.d}`:`<b>Улика ${i+1}</b>Ещё не найдена`,'note'+(have?' found':' miss'),[28,54,80][i],44,c.r,{c:String(i),n:String(i+1)});
    if (!have) b.disabled=true;
    b.addEventListener('click',()=>{ if (S.links[i]){ bSay(CLUEB[i].good,'good'); return; } bSel=bSel===i?-1:i; markSel(); if (bSel>=0) bSay('Теперь выбери, к кому ведёт эта улика.'); }); });
  markSel(); drawThreads(); stamps(); }
function markSel(){ document.querySelectorAll('#cork .note').forEach(e=>e.classList.toggle('sel',+e.dataset.c===bSel)); }
function pinXY(el,bottom){ const o=$('#cork').getBoundingClientRect(); if (bottom){ const r=el.getBoundingClientRect(); return [r.left+r.width/2-o.left, r.bottom-6-o.top]; } const r=el.querySelector('.pin').getBoundingClientRect(); return [r.left+r.width/2-o.left, r.top+r.height/2-o.top]; }
function thread(a,b,cls){ const [x1,y1]=pinXY(a,true),[x2,y2]=pinXY(b), sag=Math.min(60,Math.hypot(x2-x1,y2-y1)*0.12);
  const p=document.createElementNS('http://www.w3.org/2000/svg','path'); p.setAttribute('d',`M${x1},${y1} Q${(x1+x2)/2},${(y1+y2)/2+sag} ${x2},${y2}`); if (cls) p.setAttribute('class',cls); $('#threads').appendChild(p); return p; }
function drawThreads(){ $('#threads').innerHTML=''; const c=$('#cork');
  for (const [i,k] of Object.entries(S.links)){ const a=c.querySelector(`.note[data-c="${i}"]`), b=c.querySelector(`.photo[data-s="${k}"]`); if (a&&b) thread(a,b,CLUEB[i].fake?'fake':''); }
  if (S.solved){ const g=c.querySelector('.photo[data-s="gosha"]'), cs=c.querySelector('.case'); if (g&&cs) thread(cs,g,''); } }
function stamps(){ const st=(k,txt,col)=>{ const e=document.querySelector(`#cork .photo[data-s="${k}"] [data-st]`); if (!e) return; e.textContent=txt; e.className='stamp on '+col; };
  if (S.links[0]) st('buyer','ПОДСТАВА','grey');
  if (S.links[2]) st('timur','АЛИБИ','blue');
  if (S.solved) st('gosha','КРЫСА','red'); }
function bSay(t,cls){ const e=$('#bSay'); e.className=cls||''; e.innerHTML=`<img src="${U('assets/p_mascot.jpg')}" alt=""><span></span>`; e.querySelector('span').textContent=t; }
function linkClue(i,k){ const c=CLUEB[i], cork=$('#cork'); bSel=-1; markSel();
  if (c.ok===k){ S.links[i]=k; sfx('clue'); bSay(c.good,'good'); drawThreads(); stamps();
    if (S.links[1]==='gosha' && S.links[2]==='gosha' && !S.solved){ S.solved=true; updObj(); saveGame(); setTimeout(()=>{ sfx('heavy'); drawThreads(); stamps(); bSay(S.links[0]?'Всё сходится: салфетка и Wi-Fi ведут к Гоше. Флешку подбросили. Иди к Риддику.':'Салфетка и Wi-Fi ведут к Гоше. Иди к Риддику — или проверь, зачем у бильярда лежала флешка.','good'); updObj(); },500); } }
  else { sfx('swing'); const a=cork.querySelector(`.note[data-c="${i}"]`), b=cork.querySelector(`.photo[data-s="${k}"]`); if (a&&b){ const p=thread(a,b,'snap'); setTimeout(()=>p.remove(),700); } bSay(c.bad[k],'bad'); } }
function openBoard(){ if (S.board) return; S.board=true; Object.keys(keys).forEach(k=>keys[k]=false); $('#bBoard').classList.remove('new'); buildBoard(); $('#board').classList.add('on');
  const n=S.clues.filter(Boolean).length; bSay(n===0?'Пока пусто. Улики светятся метками по всему пабу.':(S.solved?'Дело сложилось. Осталось сказать Риддику.':'Выбери улику, потом подозреваемого — протяни нить. Цифры 1–6 тоже работают.')); }
function closeBoard(){ S.board=false; $('#board').classList.remove('on'); canvas.focus(); }
$('#bBoard').addEventListener('click',e=>{ e.stopPropagation(); openBoard(); });
$('#bClose').addEventListener('click',closeBoard);
addEventListener('resize',()=>{ if (S.board) drawThreads(); });

// ---------------- HUD ----------------
function updObj(){
  const n=S.clues.filter(Boolean).length;
  [...document.querySelectorAll('#clues i')].forEach((e,i)=>e.classList.toggle('on',S.clues[i]));
  $('#bBoard').classList.toggle('on',S.talked);
  if (F.ambush){ $('#objT').textContent='Отбейся от людей крысы'; $('#objS').textContent='Трое у выхода. Ногой пробиваешь блок, адреналин удваивает удары.'; }
  else if (!F.won){ $('#objT').textContent='Пробейся к Риддику'; $('#objS').textContent='VIP-зону в дальнем правом углу держат двое громил.'; }
  else if (!S.talked){ $('#objT').textContent='Поговори с Риддиком'; $('#objS').textContent='Путь в VIP-зону свободен.'; }
  else if (n<3){ $('#objT').textContent=`Найди улики · ${n}/3`; $('#objS').textContent= S.clues[2]?'Осмотри бар и кабинки.':'Одна из улик — в офисе за лентой. Красться: Shift.'; }
  else if (!S.solved){ $('#objT').textContent='Сложи улики'; $('#objS').textContent='Открой доску (Tab) и протяни нити от улик к подозреваемым.'; }
  else { $('#objT').textContent='Вернись к Риддику'; $('#objS').textContent='Доска сложилась. Назови Риддику имя.'; }
}
let toastTimer=0;
// ---------------- settings (persisted) ----------------
const SET=Object.assign({music:0.8,sfx:0.9,sens:1,quality:'auto',marker:true},(()=>{ try{ return JSON.parse(localStorage.getItem('affland.set')||'{}'); }catch(e){ return {}; } })());
function saveSet(){ try{ localStorage.setItem('affland.set',JSON.stringify(SET)); }catch(e){} applySet(); }
function applySet(){ if (typeof sfxBus!=='undefined' && sfxBus) sfxBus.gain.value=0.9*SET.sfx/0.9; }
// ---------------- save / continue ----------------
const SAVE_KEY='affland.l1';
function saveGame(){ try{ localStorage.setItem(SAVE_KEY,JSON.stringify({won:F.won||F.ambush,talked:S.talked,clues:S.clues,solved:S.solved,links:S.links,caught:S.caught,tries:S.tries,playT:S.playT,gameMin:S.gameMin,bottle:F.bottle})); }catch(e){} }
function loadSave(){ try{ const d=JSON.parse(localStorage.getItem(SAVE_KEY)||'null'); return d&&(d.won||d.talked)?d:null; }catch(e){ return null; } }
function clearSave(){ try{ localStorage.removeItem(SAVE_KEY); }catch(e){} }
function applySave(d){
  S.caught=d.caught||0; S.tries=d.tries||0; S.playT=d.playT||0; S.gameMin=Math.max(120,d.gameMin||120);
  if (d.won){ DON.goal=0; DON.p=0; DON.auto=true; F.won=true; F.started=false; F.gate.forEach(c=>c.off=true); thugs.forEach(h=>{ h.st='down'; h.hp=0; setThugAnim(h,'knockout',0); if (h.m){ const a=h.m.acts.knockout; Object.values(h.m.acts).forEach(x=>{ if (x!==a) x.stop(); }); if (a){ a.reset(); a.setEffectiveWeight(1); a.play(); a.time=a.getClip().duration-0.01; } h.m.mixer.update(0.001); } }); }
  if (d.talked){ S.talked=true; clueDefs.forEach((c,i)=>{ S.clues[i]=!!(d.clues&&d.clues[i]); c.mk.m.visible=c.mk.sp.visible=!S.clues[i]; }); if (S.clues[2]){ S.hack=HACK_T; S.hackDone=true; } }
  if (d.solved){ S.links=d.links||{}; S.solved=true; }
  updObj(); $('#bBoard').classList.toggle('on',S.talked); }

function toast(a,b){ $('#toastT').textContent=a; $('#toastS').textContent=b||''; $('#toast').style.opacity=1; toastTimer=3.2; }
function fmt(min){ const h=Math.floor(min/60), m=Math.floor(min%60); return String(h).padStart(2,'0')+':'+String(m).padStart(2,'0'); }

// ---------------- input ----------------
addEventListener('keydown',e=>{
  if (S.phase!=='play') return;
  const k=e.key.toLowerCase();
  if (e.code==='Tab' || (S.board && e.code==='Escape')){ e.preventDefault(); if (S.board) closeBoard(); else if (S.talked && !S.dlg) openBoard(); return; }
  if (S.board){ if (/^[1-6]$/.test(k)){ const el=document.querySelector(`#cork [data-n="${k}"]`); el&&el.click(); } return; }
  if (e.code==='KeyH'){ $('#help').classList.toggle('hide'); return; }
  if (S.dlg){ if (k==='e'||k===' '||k==='enter'){ e.preventDefault(); advance(); } else if (/^[1-3]$/.test(k)){ const b=$('#dOpts').children[+k-1]; b&&b.click(); } return; }
  keys[e.code]=true; kbPress(e.code,true);
  if (k==='e'||k==='enter'){ e.preventDefault(); doAct(); }
  if (k==='f'){ e.preventDefault(); playerAttack(); }
  if (k==='r'){ e.preventDefault(); playerKick(); }
  if (k==='q'){ e.preventDefault(); throwCoin(); kbFlash('coin'); }
  if (k===' '){ e.preventDefault(); playerDodge(); }
  if (k==='shift'||k==='c'){ S.sneak = k==='c'? !S.sneak : true; syncSneak(); }
});
addEventListener('keyup',e=>{ keys[e.code]=false; kbPress(e.code,false); if (e.key==='Shift'){ S.sneak=false; syncSneak(); } });
function syncSneak(){ $('#bSneak').setAttribute('aria-pressed',String(S.sneak)); }
// bottom key bar: light the key while pressed, and show what fits the moment
const KB_CODE={KeyV:'sense',KeyQ:'coin',KeyW:'move',KeyA:'move',KeyS:'move',KeyD:'move',ArrowUp:'move',ArrowDown:'move',ArrowLeft:'move',ArrowRight:'move',ShiftLeft:'sneak',ShiftRight:'sneak',KeyC:'sneak',KeyE:'act',Enter:'act',KeyF:'hit',Space:'dodge',KeyH:'help'};
const KB_SUB={KeyW:'w',KeyA:'a',KeyS:'s',KeyD:'d',ArrowUp:'w',ArrowLeft:'a',ArrowDown:'s',ArrowRight:'d'};
function kbPress(code,on){ const g=KB_CODE[code]; if (!g) return; const el=document.querySelector(`#keybar [data-g="${g}"]`); if (!el) return;
  const sub=KB_SUB[code]; if (sub){ const c=el.querySelector(`[data-s="${sub}"]`); c&&c.classList.toggle('down',on); } else el.classList.toggle('down',on); }
function kbFlash(g){ const el=document.querySelector(`#keybar [data-g="${g}"]`); if (!el) return; el.classList.add('down'); setTimeout(()=>el.classList.remove('down'),160); }
function kbUpdate(tele){ if (TOUCH) return; const fight=F.started&&!F.won;
  const set=(g,cls,on)=>{ const el=document.querySelector(`#keybar [data-g="${g}"]`); el&&el.classList.toggle(cls,!!on); };
  set('act','hot',near&&!S.dlg); $('#kbAct').textContent=S.dlg?'дальше':(near?near.label().toLowerCase():'действие');
  set('hit','hot',fight||F.bottle); $('#kbHit').textContent=F.bottle?'удар бутылкой':'удар';
  set('dodge','hot',fight); set('dodge','alert',tele); set('kick','hot',fight);
  set('sneak','on',S.sneak); set('coin','hot',S.talked && player && player.position.distanceTo(tmpV.set(-0.8,0,-6.5))<7 && S.coins>0); }
let drag=null;
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('pointerdown',e=>{ if (S.phase!=='play') return; if (e.button===2){ if (!S.dlg){ playerDodge(); kbFlash('dodge'); } return; } drag={id:e.pointerId,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,t:performance.now()}; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove',e=>{ if (!drag||drag.id!==e.pointerId) return; const dx=e.clientX-drag.x, dy=e.clientY-drag.y; drag.x=e.clientX; drag.y=e.clientY; camYawT-=dx*0.006*SET.sens; camPitch=THREE.MathUtils.clamp(camPitch+dy*0.004*SET.sens,0.02,1.0); });
canvas.addEventListener('pointerup',e=>{ if (drag&&drag.id===e.pointerId){ const moved=Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy); if (!S.dlg && e.pointerType==='mouse' && moved<6 && performance.now()-drag.t<400){ playerAttack(); kbFlash('hit'); } drag=null; } });
canvas.addEventListener('wheel',e=>{ camDist=THREE.MathUtils.clamp(camDist+e.deltaY*0.003,1.6,5.5); e.preventDefault(); },{passive:false});
canvas.addEventListener('click',()=>{ if (S.dlg) advance(); });
// joystick: touch anywhere in the lower-left zone and the stick appears under the thumb
const joyEl=$('#joy'), knob=$('#knob'), joyZ=$('#joyZone'); let joyC={x:0,y:0};
const JR=62;
joyZ.addEventListener('pointerdown',e=>{ if (joy.id!==null) return; joy.id=e.pointerId; try{ joyZ.setPointerCapture(e.pointerId); }catch(_){} joyC={x:e.clientX,y:e.clientY};
  joyEl.style.left=(e.clientX-JR)+'px'; joyEl.style.top=(e.clientY-JR)+'px'; joyEl.style.bottom='auto'; joyZ.classList.add('on','used'); joyMove(e); e.preventDefault(); });
joyZ.addEventListener('pointermove',e=>{ if (joy.id===e.pointerId) joyMove(e); });
const joyEnd=e=>{ if (joy.id!==e.pointerId) return; joy.id=null; joy.x=joy.y=0; knob.style.transform=''; joyZ.classList.remove('on'); joyEl.style.left=joyEl.style.top=joyEl.style.bottom=''; };
joyZ.addEventListener('pointerup',joyEnd); joyZ.addEventListener('pointercancel',joyEnd);
function joyMove(e){ let x=(e.clientX-joyC.x)/JR, y=(e.clientY-joyC.y)/JR; const l=Math.hypot(x,y);
  if (l>1){ joyC.x+= (e.clientX-joyC.x)*(1-1/l); joyC.y+=(e.clientY-joyC.y)*(1-1/l); joyEl.style.left=(joyC.x-JR)+'px'; joyEl.style.top=(joyC.y-JR)+'px'; x/=l; y/=l; }   // stick follows a thumb that overshoots
  joy.x=x; joy.y=y; knob.style.transform=`translate(${x*38}px,${y*38}px)`; }
// buttons fire on touch-down (no 300 ms click delay), haptics where the phone has them
const buzz=p=>{ try{ if (TOUCH && navigator.vibrate) navigator.vibrate(p); }catch(e){} };
function tapBtn(id,fn){ const b=$(id); b.addEventListener('pointerdown',e=>{ e.preventDefault(); e.stopPropagation(); b.classList.add('down'); fn(); });
  const up=()=>b.classList.remove('down'); b.addEventListener('pointerup',up); b.addEventListener('pointercancel',up); b.addEventListener('pointerleave',up);
  b.addEventListener('click',e=>{ if (e.detail===0) fn(); }); }   // keyboard / screen-reader activation
// pinch to zoom the camera, two fingers on the view
const pinch=new Map(); let pinchD=0;
canvas.addEventListener('pointerdown',e=>{ if (e.pointerType!=='touch') return; pinch.set(e.pointerId,{x:e.clientX,y:e.clientY}); if (pinch.size===2){ const [p1,p2]=[...pinch.values()]; pinchD=Math.hypot(p1.x-p2.x,p1.y-p2.y); drag=null; } });
canvas.addEventListener('pointermove',e=>{ if (!pinch.has(e.pointerId)) return; pinch.set(e.pointerId,{x:e.clientX,y:e.clientY}); if (pinch.size===2){ const [p1,p2]=[...pinch.values()], d=Math.hypot(p1.x-p2.x,p1.y-p2.y); camDist=THREE.MathUtils.clamp(camDist-(d-pinchD)*0.012,1.6,5.5); pinchD=d; } });
const pinchEnd=e=>pinch.delete(e.pointerId); canvas.addEventListener('pointerup',pinchEnd); canvas.addEventListener('pointercancel',pinchEnd);
// portrait: suggest turning the phone (once dismissed, never again)
let rotDismissed=false;
function rotCheck(){ const show=TOUCH && !rotDismissed && innerHeight>innerWidth*1.1 && S.phase==='play'; $('#rotate').classList.toggle('hide',!show); }
$('#rotOk').addEventListener('click',()=>{ rotDismissed=true; rotCheck(); });
// fullscreen in ANY orientation (no landscape lock: portrait stays portrait, rotating keeps fullscreen)
let fsUserExit=false;
async function goFull(){ fsUserExit=false; try{ const d=document.documentElement; if (document.fullscreenElement||document.webkitFullscreenElement) return; if (d.requestFullscreen) await d.requestFullscreen({navigationUI:'hide'}); else if (d.webkitRequestFullscreen) d.webkitRequestFullscreen(); if (screen.orientation&&screen.orientation.unlock) try{ screen.orientation.unlock(); }catch(e){} }catch(e){} }
// one corner button: ← in fullscreen / home-screen app (leave = exit fullscreen + pause), ⛶ to go back in
const STANDALONE=(window.matchMedia&&matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches)||navigator.standalone===true;
const FS_OK=!!(document.fullscreenEnabled||document.webkitFullscreenEnabled);
const isFull=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
function fsUI(){ const b=$('#bFull'), full=isFull()||STANDALONE; b.textContent=full?'←':'⛶'; b.setAttribute('aria-label',full?'Выйти':'Во весь экран'); b.style.display=(full||FS_OK)?'':'none'; }
$('#bFull').addEventListener('click',e=>{ e.stopPropagation(); if (isFull()){ fsUserExit=true; (document.exitFullscreen?document.exitFullscreen():document.webkitExitFullscreen&&document.webkitExitFullscreen()); pause(); } else if (STANDALONE) pause(); else goFull(); });
['fullscreenchange','webkitfullscreenchange'].forEach(ev=>document.addEventListener(ev,()=>{ fsUI(); if (!isFull() && TOUCH && S.phase==='play') pause(); }));
fsUI();
// first tap anywhere on a phone (title screen included) → fullscreen at once; any later tap brings it back unless the player left with ←
if (TOUCH && FS_OK && !STANDALONE){ const autoFs=e=>{ if (fsUserExit || isFull() || (e.target&&e.target.closest&&e.target.closest('#bFull'))) return; goFull(); };
  ['touchend','click'].forEach(ev=>document.addEventListener(ev,autoFs,{capture:true,passive:true})); }
if (TOUCH && /iP(hone|od)/.test(navigator.userAgent) && !STANDALONE){ const h=document.getElementById('iosFull'); if (h) h.classList.remove('hide'); }
// context: which buttons matter right now
function touchUI(){ if (!TOUCH) return; const tb=$('#tbtn'), fight=F.started&&!F.won;
  tb.classList.toggle('fight',fight); tb.classList.toggle('calm',!fight);
  tb.classList.toggle('coin',S.talked && !fight && S.coins>0);
  $('#bAct').classList.toggle('hot',!!near || !!S.dlg);
  const lab=S.dlg?'Дальше':'Действие'; if ($('#bAct').textContent!==lab) $('#bAct').textContent=lab; }
tapBtn('#bAct',()=>{ if (S.dlg) advance(); else doAct(); });
tapBtn('#bSneak',()=>{ S.sneak=!S.sneak; syncSneak(); });
tapBtn('#bCoin',()=>throwCoin());
tapBtn('#bHit',()=>playerAttack());
tapBtn('#bKick',()=>playerKick());
tapBtn('#bDodge',()=>playerDodge());

let near=null;
function doAct(){ if (near) near.act(); }

// ---------------- objective marker: a lime diamond over the target, an edge arrow when it is off-screen ----------------
const wpMesh=new THREE.Mesh(new THREE.OctahedronGeometry(0.11,0),new THREE.MeshBasicMaterial({color:new THREE.Color(1.6,2.4,0.2),transparent:true,opacity:0.9,depthTest:false}));
wpMesh.renderOrder=98; wpMesh.scale.y=1.6; wpMesh.visible=false; scene.add(wpMesh);
const wpV=new V3();
function wpTarget(){ if (!player || S.dlg || S.board || S.phase!=='play') return null;
  if (!F.won) return F.started?null:wpV.set(8.2,0,-3.4);
  if (!S.talked || (S.clues.every(Boolean) && S.solved)) return wpV.set(riddick.position.x,0,riddick.position.z);
  if (!S.clues.every(Boolean)){ let best=null, bd=1e9; clueDefs.forEach(c=>{ if (S.clues[c.i]) return; const d=c.pos.distanceTo(player.position); if (d<bd){ bd=d; best=c; } }); return best?wpV.copy(best.pos):null; }
  return null; }
function updWaypoint(t){ const el=$('#wp'); const tg=SET.marker?wpTarget():null;
  if (!tg){ wpMesh.visible=false; el.classList.remove('on'); return; }
  const d=Math.hypot(tg.x-player.position.x,tg.z-player.position.z);
  wpMesh.visible=d>1.6; wpMesh.position.set(tg.x,2.35+Math.sin(t*2.4)*0.06,tg.z); wpMesh.rotation.y=t*1.5;
  const sp=tmpV.copy(wpMesh.position).project(camera), behind=sp.z>1, onScr=!behind && Math.abs(sp.x)<0.86 && Math.abs(sp.y)<0.8;
  if (d<1.6){ el.classList.remove('on'); return; }
  el.classList.add('on'); $('#wpD').textContent=Math.round(d)+(window.LANG==='en'?' m':' м');
  let x=sp.x, y=sp.y; if (behind){ x=-x; y=-y; }
  if (onScr){ el.classList.remove('edge'); el.style.left=((x+1)/2*100)+'%'; el.style.top=((1-y)/2*100)+'%'; el.style.setProperty('--a','0deg'); }
  else { el.classList.add('edge'); if (behind && Math.abs(y)<0.3) y=-0.6; const k=0.86/Math.max(Math.abs(x)/0.86,Math.abs(y)/0.78,1e-3)/0.86; const ex=THREE.MathUtils.clamp(x*k,-0.9,0.9), ey=THREE.MathUtils.clamp(y*k,-0.78,0.78);
    el.style.left=((ex+1)/2*100)+'%'; el.style.top=((1-ey)/2*100)+'%'; el.style.setProperty('--a',(Math.atan2(ex,ey)*180/Math.PI)+'deg'); } }
// ---------------- pause / settings ----------------
function pause(){ if (S.phase!=='play' || S.paused || S.board) return; S.paused=true; $('#pause').classList.remove('hide'); syncSetUI(); for (const k in keys) keys[k]=false; joy.x=joy.y=0; }
function resume(){ if (!S.paused) return; if (TOUCH && !isFull() && !STANDALONE && FS_OK) goFull(); S.paused=false; $('#pause').classList.add('hide'); clock.getDelta(); canvas.focus(); }
function syncSetUI(){ $('#sMusic').value=SET.music; $('#sSfx').value=SET.sfx; $('#sSens').value=SET.sens; $('#sQual').value=SET.quality; $('#sMark').checked=SET.marker; }
$('#sMusic').addEventListener('input',e=>{ SET.music=+e.target.value; saveSet(); });
$('#sSfx').addEventListener('input',e=>{ SET.sfx=+e.target.value; saveSet(); });
$('#sSens').addEventListener('input',e=>{ SET.sens=+e.target.value; saveSet(); });
$('#sMark').addEventListener('change',e=>{ SET.marker=e.target.checked; saveSet(); });
$('#sQual').addEventListener('change',e=>{ SET.quality=e.target.value; saveSet(); PR=SET.quality==='low'?Math.min(PR_MAX,0.8):PR_MAX; resize(); });
if (SET.quality==='low'){ PR=Math.min(PR_MAX,0.8); } else if (SET.quality==='high'){ PR=PR_MAX; }
$('#pResume').addEventListener('click',resume);
$('#pHelp').addEventListener('click',()=>{ resume(); $('#help').classList.remove('hide'); });
// Lana 17.12: on a phone the controls sheet lists the on-screen buttons, not keyboard keys
if (TOUCH){ const hl=$('#help .how'); if (hl) hl.innerHTML=[['джойстик слева','веди пальцем — идти'],['правая половина экрана','веди пальцем — повернуть камеру; щипок — ближе / дальше'],['Действие','поговорить, взять бутылку, осмотреть улику'],['Удар','жми подряд — серия: джеб, кросс, хук, апперкот, локоть'],['Ногой','в грудину, в лицо или в пах; пробивает блок'],['Уклон','отскок; вовремя на «ЗАМАХ!» — контрудар'],['Красться','тихий шаг, Тимур не слышит'],['Монета','бросить — Тимур пойдёт на звук'],['Чутьё','на 5 секунд подсветить улики'],['Доска','доска улик'],['⏸','пауза']].map(([a,b])=>`<dt><b>${a}</b></dt><dd>${b}</dd>`).join(''); const ht=$('#help h3'); if (ht) ht.textContent='Управление на телефоне'; }
$('#pRestart').addEventListener('click',()=>{ clearSave(); location.reload(); });
$('#bPause').addEventListener('click',e=>{ e.stopPropagation(); pause(); });
addEventListener('keydown',e=>{ if (e.code==='KeyP' || (e.code==='Escape' && !S.board && !S.dlg && S.phase==='play')){ if (S.paused) resume(); else pause(); e.preventDefault(); } else if (S.paused && e.code!=='Tab') e.stopImmediatePropagation(); },true);
addEventListener('blur',()=>{ if (S.phase==='play' && !S.dlg) pause(); });
document.addEventListener('visibilitychange',()=>{ if (document.hidden && S.phase==='play' && !S.dlg) pause(); });

// ---------------- movement / collisions ----------------
// bodies never overlap: walkers (heroine, waitress, Тимур, thugs) slide around everyone; people standing still are not shoved
function separate(){
  const B=[];
  for (const n of npcs){ if (n===dj) continue; B.push({p:n.root.position, r:0.26, mov:!!n.o.walk}); }
  for (const h of thugs){ if (h.st!=='down') B.push({p:h.root.position, r:0.3, mov:true}); }
  if (player && F.dodge<=0) B.push({p:player.position, r:0.26, mov:true});
  if (riddick) B.push({p:riddick.position, r:0.3, mov:false});
  for (let i=0;i<B.length;i++) for (let j=i+1;j<B.length;j++){ const a=B[i], b=B[j]; if (!a.mov && !b.mov) continue;
    const dx=b.p.x-a.p.x, dz=b.p.z-a.p.z, d=Math.hypot(dx,dz), mn=a.r+b.r; if (d>=mn) continue;
    const nx=d>1e-4?dx/d:1, nz=d>1e-4?dz/d:0, o=mn-d, wa=a.mov&&b.mov?0.5:(a.mov?1:0), wb=1-wa;
    a.p.x-=nx*o*wa; a.p.z-=nz*o*wa; b.p.x+=nx*o*wb; b.p.z+=nz*o*wb; if (wa) collide(a.p,0.25); if (wb) collide(b.p,0.25); } }
function collide(p,r=0.28){
  for (const c of cols){ if (c.off) continue;
    const cx=THREE.MathUtils.clamp(p.x,c.x1,c.x2), cz=THREE.MathUtils.clamp(p.z,c.z1,c.z2);
    const dx=p.x-cx, dz=p.z-cz, d2=dx*dx+dz*dz;
    if (d2<r*r){ if (d2>1e-8){ const d=Math.sqrt(d2), k=(r-d)/d; p.x+=dx*k; p.z+=dz*k; }
      else { const l=p.x-c.x1, rr=c.x2-p.x, t=p.z-c.z1, b=c.z2-p.z, m=Math.min(l,rr,t,b); if(m===l)p.x=c.x1-r; else if(m===rr)p.x=c.x2+r; else if(m===t)p.z=c.z1-r; else p.z=c.z2+r; } }
  }
}
const inRestricted = p => (p.z<-5.3 && p.x>-4 && p.x<2.1) || (p.z<-8 && p.x>-4.3);

// ---------------- bouncer AI ----------------
const B = { pts:[[-3.2,-6.15],[1.6,-6.15]], i:1, wait:0, face:Math.PI/2, cone:null, st:'patrol', tgt:new V3(), look:0, alertT:0, lostT:0, hb:0, iconV:-1, iconS:'' };
{ const g=new THREE.CircleGeometry(4.5,40,-0.66,1.32); const m=new THREE.MeshBasicMaterial({color:new THREE.Color(1.6,1.3,0.7),transparent:true,opacity:0.07,depthWrite:false,blending:THREE.AdditiveBlending});
  B.cone=new THREE.Mesh(g,m); B.cone.rotation.x=-Math.PI/2; B.cone.position.y=0.015; scene.add(B.cone); }
// cover: two stacks of beer crates on the staff strip — crouch behind them and Timur can't see you
const COVERS=[[-2.55,-6.95,0.95,0.62],[1.05,-6.95,0.95,0.62]];   // x,z,w,d
{ const crateM=new THREE.MeshStandardMaterial({color:0x3a2416,roughness:0.75}), bottleM=new THREE.MeshStandardMaterial({color:0x1d3a14,roughness:0.25,metalness:0.1});
  for (const [x,z,w,d] of COVERS){ for (let k=0;k<3;k++){ const c=box(w,0.33,d,crateM,x+(k===1?0.04:0),0.165+k*0.33,z,{ry:k===2?0.06:0});
      for (let bx=0;bx<3;bx++) for (let bz=0;bz<2;bz++){ if (k<2) continue; const bt=cyl(0.035,0.035,0.24,bottleM,x-w/3+bx*w/3,1.11,z-d/4+bz*d/2); } }
    col(x-w/2,z-d/2,x+w/2,z+d/2); } }
function behindCover(a,b){ // 2-D segment a→b crosses a crate stack?
  for (const [x,z,w,d] of COVERS){ const x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2; let t0=0,t1=1; const dx=b.x-a.x, dz=b.z-a.z;
    let ok=true; for (const [p,q] of [[-dx,a.x-x0],[dx,x1-a.x],[-dz,a.z-z0],[dz,z1-a.z]]){ if (p===0){ if (q<0){ ok=false; break; } } else { const r=q/p; if (p<0){ if (r>t1){ok=false;break;} if (r>t0) t0=r; } else { if (r<t0){ok=false;break;} if (r<t1) t1=r; } } }
    if (ok && t0<=t1 && t1>0.02 && t0<0.98) return true; }
  return false; }
// alert icon over Timur's head: an eye that fills, "?" while he searches, "!" when he has you
const iconCv=document.createElement('canvas'); iconCv.width=iconCv.height=128; const iconTex=new THREE.CanvasTexture(iconCv);
const icon=new THREE.Sprite(new THREE.SpriteMaterial({map:iconTex,transparent:true,depthTest:false,depthWrite:false})); icon.scale.set(0.42,0.42,1); icon.renderOrder=99; icon.visible=false; scene.add(icon);
function drawIcon(v,sym){ const c=iconCv.getContext('2d'); c.clearRect(0,0,128,128);
  const col=v>=1?'#ff2b2b':(v>0.5?'#ff8a1f':'#ffd23a');
  c.save(); c.translate(64,64); c.beginPath(); c.moveTo(-50,0); c.quadraticCurveTo(0,-44,50,0); c.quadraticCurveTo(0,44,-50,0); c.closePath();
  c.fillStyle='rgba(0,0,0,.65)'; c.fill(); c.save(); c.clip(); c.fillStyle=col; c.fillRect(-52,30-60*v,104,60*v+4); c.restore();
  c.lineWidth=6; c.strokeStyle=col; c.stroke(); c.restore();
  c.font='900 54px "Big Shoulders Display",Impact,sans-serif'; c.textAlign='center'; c.textBaseline='middle'; c.fillStyle='#fff'; c.strokeStyle='#000'; c.lineWidth=6;
  if (sym){ c.strokeText(sym,64,68); c.fillText(sym,64,68); }
  iconTex.needsUpdate=true; }
const DOOR=new V3(-0.5,0,-8);
function sees(p,pp){ // can Timur see a point? cone + range + crates; into the office only through the door gap
  const dx=pp.x-p.x, dz=pp.z-p.z, d=Math.hypot(dx,dz);
  let ang=Math.atan2(dx,dz)-bouncer.root.rotation.y; ang=Math.abs(Math.atan2(Math.sin(ang),Math.cos(ang)));
  const range=(S.sneak?2.8:4.5)*(B.st==='search'?1.15:1);
  let ok=(d<range && ang<0.66) || d<(S.sneak?0.6:1.2);
  if (!ok) return 0;
  if (S.sneak && behindCover(p,pp)) return 0;
  if (pp.z<-8.05){ if (p.z<-8.05) return 1; const k=(DOOR.z-p.z)/(pp.z-p.z); const xd=p.x+(pp.x-p.x)*k; if (xd<-1.15||xd>0.15) return 0; }
  return THREE.MathUtils.clamp(1.6-d/range,0.35,1.5);
}
function updBouncer(dt,t){
  const p=bouncer.root.position;
  const walkTo=(x,z,sp)=>{ const dx=x-p.x, dz=z-p.z, d=Math.hypot(dx,dz); if (d<0.08) return true; p.x+=dx/d*sp*dt; p.z+=dz/d*sp*dt; bouncer.speed=sp; B.face=Math.atan2(dx,dz); return false; };
  if (B.st==='patrol'){
    const tg=B.pts[B.i];
    if (B.wait>0){ B.wait-=dt; bouncer.speed=0; B.face=Math.sin(t*0.8)*0.9; }
    else if (walkTo(tg[0],tg[1],1.05)){ B.wait=rnd(2.2,3.6); B.i=1-B.i; }
  } else if (B.st==='alert'){ bouncer.speed=0; B.face=Math.atan2(B.tgt.x-p.x,B.tgt.z-p.z); B.alertT-=dt; if (B.alertT<=0) B.st='search'; }
  else if (B.st==='search'){
    if (walkTo(B.tgt.x,Math.max(B.tgt.z,-7.6),1.35)){ B.st='look'; B.look=3.2; B.lookBase=Math.atan2(B.tgt.x-p.x||0.001,B.tgt.z-p.z); if (B.door) B.lookBase=Math.PI; } }
  else if (B.st==='look'){ bouncer.speed=0; B.look-=dt; B.face=(B.lookBase??Math.PI)+Math.sin(t*1.6)*0.75; if (B.look<=0){ B.st='patrol'; B.door=false; B.wait=0.5; } }
  if (B.st!=='patrol' && B.st!=='look' && B.st!=='alert' && p.z>-5.6) p.z=-5.6;
  let a=B.face-bouncer.root.rotation.y; a=Math.atan2(Math.sin(a),Math.cos(a)); bouncer.root.rotation.y+=a*Math.min(1,dt*4);
  B.cone.position.x=p.x; B.cone.position.z=p.z; B.cone.rotation.z=bouncer.root.rotation.y-Math.PI/2;
  B.cone.scale.setScalar((S.sneak?0.62:1)*(B.st==='search'||B.st==='look'?1.15:1));
  // detection
  if (!player || S.dlg || S.board || S.phase!=='play') return;
  const pp=player.position; let seen=0;
  if (inRestricted(pp)) seen=sees(p,pp);
  if (seen>0){ S.sus=Math.min(1,S.sus+dt*seen*(S.sneak?0.9:1.7)); B.tgt.copy(pp); B.lostT=1.2;
    if (B.st==='patrol' && S.sus>0.3){ B.st='alert'; B.alertT=0.7; sfx('hmm'); } }
  else { B.lostT-=dt; if (B.lostT<=0) S.sus=Math.max(0,S.sus-dt*0.35); }
  // heartbeat while he is onto you
  if (S.sus>0.25){ B.hb-=dt; if (B.hb<=0){ B.hb=0.95-S.sus*0.45; sfx('heart'); } }
  $('#eye').style.opacity=S.sus>0.01?1:0; $('#eyeBar').style.width=(S.sus*100)+'%';
  const st=B.st, sym=S.sus>=0.98?'!':((st==='search'||st==='look'||st==='alert')?'?':'');
  icon.visible=(S.sus>0.02||sym!=='') && !S.dlg; icon.position.set(p.x,2.25+Math.sin(t*4)*0.03,p.z);
  if (Math.abs(S.sus-B.iconV)>0.02 || sym!==B.iconS){ B.iconV=S.sus; B.iconS=sym; drawIcon(S.sus,sym); }
  const c=B.cone.material.color; if (S.sus>0.6) c.setRGB(2.2,0.15,0.1); else if (S.sus>0.2||st!=='patrol') c.setRGB(2,0.9,0.15); else c.setRGB(1.6,1.3,0.7);
  B.cone.material.opacity=0.07+S.sus*0.16;
  // crouched behind a crate stack on the staff strip: tell the player they're hidden
  const hid=inRestricted(pp) && pp.z>-8.05 && S.sneak && behindCover(p,pp);
  $('#hideTag').classList.toggle('on',hid);
  if (S.sus>=1) caught();
}
// coin throw (Q): a clink pulls Timur to the spot and turns his back on the door
const coinM=new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.03,0.006,16),new THREE.MeshStandardMaterial({color:0xd8a93a,metalness:1,roughness:0.3,emissive:0x3a2a08})); coinM.visible=false; scene.add(coinM);
const COIN={t:-1,a:new V3(),b:new V3()};
function throwCoin(){
  if (S.phase!=='play' || S.dlg || S.board || COIN.t>=0 || !player) return;
  if (S.coins<=0){ toast('Мелочь кончилась','Монеты снова будут, если тебя выведут, или найди другой путь.'); return; }
  S.coins--; coinUI(); sfx('swing');
  const fwd=new V3(-Math.sin(camYaw),0,-Math.cos(camYaw));
  COIN.a.set(player.position.x,1.3,player.position.z); COIN.b.copy(player.position).addScaledVector(fwd,5.5);
  COIN.b.x=THREE.MathUtils.clamp(COIN.b.x,-11.5,11.5); COIN.b.z=THREE.MathUtils.clamp(COIN.b.z,-7.7,7.5); COIN.b.y=0.01; COIN.t=0; coinM.visible=true;
  if (!S.coinTold){ S.coinTold=true; } }
function updCoin(dt){
  if (COIN.t<0) return; COIN.t+=dt/0.7; const k=Math.min(1,COIN.t);
  coinM.position.lerpVectors(COIN.a,COIN.b,k); coinM.position.y=THREE.MathUtils.lerp(COIN.a.y,0.02,k)+Math.sin(Math.PI*k)*1.1; coinM.rotation.x+=dt*20;
  if (k>=1){ COIN.t=-1; sfx('coin'); spawnNoise(COIN.b); setTimeout(()=>{ coinM.visible=false; },2500); } }
function spawnNoise(pt){ const p=bouncer.root.position;
  if (p.distanceTo(pt)>9 || S.sus>=1) return;
  B.tgt.copy(pt); B.st='alert'; B.alertT=0.5; B.door=false;
  if (!S.coinHint){ S.coinHint=true; toast('Тимур отвлёкся',(TOUCH?'Пока он смотрит в другую сторону — к двери. Жми «Красться».':'Пока он смотрит в другую сторону — к двери. Крадись (Shift).')); } }
function coinUI(){ const e=$('#kbCoin'); if (e) e.textContent=`монета ×${S.coins}`; const b=$('#bCoin'); if (b) b.textContent=`Монета ×${S.coins}`; }
// laptop: copying the tracker log takes a few seconds, and the typing can bring Timur to the door
const HACK_T=3.5;
function updHack(dt){
  if (!(S.hack>0) || S.hackDone) return;
  const near=player.position.distanceTo(tmpV.set(-0.4,0,-11.7))<1.5;
  $('#hack').classList.add('on'); $('#hackBar').style.width=(S.hack/HACK_T*100)+'%'; $('#hackT').textContent=near?'Копирую лог трекера…':'Пауза: вернись к ноутбуку';
  if (!near || S.dlg) return;
  S.hack+=dt;
  if (S.hack>1.3 && !S.doorCheck){ S.doorCheck=true; B.tgt.set(-0.5,0,-7.25); B.st='search'; B.door=true; sfx('hmm');
    toast('Тимур что-то услышал','Он идёт к двери. Уйди в сторону от проёма — влево или вправо — и замри.'); toastTimer=4.5; }
  if (S.hack>=HACK_T){ S.hackDone=true; $('#hack').classList.remove('on'); clueDefs[2].finish(); } }
function caught(){
  S.sus=0; S.caught++; sfx('caught'); buzz([70,50,70]); B.st='patrol'; B.door=false; S.coins=3; coinUI(); $('#hack').classList.remove('on');
  say([{who:'timur',t:'Куда собралась? За ленту — только персонал. Иди к бару.'}],()=>{ player.position.set(-6.5,0,1.5); B.i=0; bouncer.root.position.set(1.6,0,-6.15); S.doorCheck=false;
    toast('Тебя заметили',(TOUCH?'Жми «Красться», прячься за ящиками, «Монета» — отвлечь Тимура.':'Крадись (Shift), прячься за ящиками, кинь монету (Q), чтобы отвлечь Тимура.')); toastTimer=5; });
}

// ---------------- audio ----------------
let AC=null, master=null, muted=false, musicGain=null;
function audioStart(){
  try{ AC=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){ return; }
  master=AC.createGain(); master.gain.value=0.7; master.connect(AC.destination); loadSounds();
  // rain
  const len=AC.sampleRate*2, nb=AC.createBuffer(1,len,AC.sampleRate), d=nb.getChannelData(0); for (let i=0;i<len;i++) d[i]=Math.random()*2-1;
  const rn=AC.createBufferSource(); rn.buffer=nb; rn.loop=true; const bp=AC.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=1800; bp.Q.value=0.4; const rg=AC.createGain(); rg.gain.value=0; rn.connect(bp).connect(rg).connect(master); rn.start();
  // muffled groove
  musicGain=AC.createGain(); musicGain.gain.value=0.25; const lp=AC.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=520; musicGain.connect(lp).connect(master);
  const bpm=96, beat=60/bpm; let next=AC.currentTime+0.1, step=0; const bass=[43,43,46,48,43,43,50,48];
  setInterval(()=>{ while(next<AC.currentTime+0.3){
    const k=AC.createOscillator(), kg=AC.createGain(); k.frequency.setValueAtTime(110,next); k.frequency.exponentialRampToValueAtTime(40,next+0.12); kg.gain.setValueAtTime(0.9,next); kg.gain.exponentialRampToValueAtTime(0.001,next+0.25); k.connect(kg).connect(musicGain); k.start(next); k.stop(next+0.3);
    if (step%2===1){ const o=AC.createOscillator(), og=AC.createGain(); o.type='sawtooth'; o.frequency.value=440*Math.pow(2,(bass[(step>>1)%8]-69)/12); og.gain.setValueAtTime(0.18,next); og.gain.exponentialRampToValueAtTime(0.001,next+beat*0.9); o.connect(og).connect(musicGain); o.start(next); o.stop(next+beat); }
    if (step%4===2){ const h=AC.createBufferSource(); h.buffer=nb; const hg=AC.createGain(), hp=AC.createBiquadFilter(); hp.type='highpass'; hp.frequency.value=7000; hg.gain.setValueAtTime(0.12,next); hg.gain.exponentialRampToValueAtTime(0.001,next+0.05); h.connect(hp).connect(hg).connect(musicGain); h.start(next,rnd(0,1),0.06); }
    next+=beat/2; step++; } },100);
}

// ---------- recorded sound: music layers (DJ / fight / board), pub walla, Epidemic one-shots ----------
const SND={}, SFXV={punch:['sfx_punch1','sfx_punch2','sfx_punch3','sfx_punch4','sfx_punches1','sfx_punches2','sfx_punches3','sfx_punches4'],
  heavy:['sfx_heavy1','sfx_heavy2','sfx_heavy3'],whoosh:['sfx_whoosh1','sfx_whoosh2','sfx_whoosh3','sfx_whoosh4'],bodyfall:['sfx_bodyfall1','sfx_bodyfall2'],
  gasp:['sfx_gasp1','sfx_gasp2','sfx_gasp3'],step:['sfx_step1','sfx_step2','sfx_step3','sfx_step4','sfx_step5','sfx_step6'],ooh:['sfx_ooh1'],glass:['sfx_glass1']};
const MUS={}; let sfxBus=null, djLP=null;
async function loadSounds(){
  const DJSET=['m_techno1','m_techno2','m_dj'];
  const names=['m_techno1','m_techno2','m_dj','m_fight','m_board','m_tension','amb_pub','amb_rain','m_win','sfx_clue','sfx_coin','sfx_heart','sfx_alert',...Object.values(SFXV).flat()];
  await Promise.all(names.map(async n=>{ try{ const r=await fetch(U('audio/'+n+'.mp3')); if(!r.ok) return; SND[n]=await AC.decodeAudioData(await r.arrayBuffer()); }catch(e){} }));
  sfxBus=AC.createGain(); sfxBus.gain.value=SET.sfx; sfxBus.connect(master);
  djLP=AC.createBiquadFilter(); djLP.type='lowpass'; djLP.frequency.value=4000; djLP.connect(master);
  const t0=AC.currentTime+0.05;
  const djBus=AC.createGain(); djBus.gain.value=0; djBus.connect(djLP); MUS.m_dj=djBus;
  const set=DJSET.filter(n=>SND[n]); let k=0, at=t0;
  const queue=()=>{ if (!set.length) return; const n=set[k%set.length]; k++; const b=SND[n], X=6;
    const src=AC.createBufferSource(); src.buffer=b; const g=AC.createGain(); src.connect(g).connect(djBus);
    g.gain.setValueAtTime(0.0001,at); g.gain.exponentialRampToValueAtTime(1,at+X); const end=at+b.duration;
    g.gain.setValueAtTime(1,end-X); g.gain.exponentialRampToValueAtTime(0.0001,end); src.start(at); src.stop(end+0.05);
    const next=end-X; setTimeout(queue,Math.max(0,(next-AC.currentTime-8)*1000)); at=next; };
  queue();
  for (const [n,out] of [['m_fight',master],['m_board',master],['m_tension',master],['amb_pub',master],['amb_rain',master]]){ if(!SND[n]) continue;
    const src=AC.createBufferSource(); src.buffer=SND[n]; src.loop=true; const g=AC.createGain(); g.gain.value=0; src.connect(g).connect(out); src.start(t0); MUS[n]=g; }
}
function playS(n,vol=1,rate=1,delay=0){ const b=SND[n]; if(!b||!AC||!sfxBus||muted) return !!b; const s=AC.createBufferSource(); s.buffer=b; s.playbackRate.value=rate; const g=AC.createGain(); g.gain.value=vol; s.connect(g).connect(sfxBus); s.start(AC.currentTime+delay); return true; }
function playV(kind,vol=1,delay=0){ const l=SFXV[kind]; return playS(l[Math.floor(Math.random()*l.length)],vol,0.93+Math.random()*0.14,delay); }
function mixMusic(){ if (!AC || !MUS.m_dj || !player) return; const now=AC.currentTime, set=(n,v,tc=0.5)=>{ MUS[n]&&MUS[n].gain.setTargetAtTime(v*(S.paused?0.35:1)*SET.music/0.8*(n==='amb_pub'?SET.sfx/0.9:1),now,tc); };
  const film=!$('#film').classList.contains('hide'), office=player.position.z<-8, fight=F.started&&!F.won;
  const d=player.position.distanceTo(tmpV.set(4.0,0,-7.6)), near=THREE.MathUtils.clamp(1-d/14,0,1);
  djLP.frequency.setTargetAtTime(office?450:900+near*near*17000,now,0.3);
  const talk=!!S.dlg&&!film;   // dialogue = a scene: the DJ falls back, a low tension score comes up under the lines
  set('m_dj', film?0:(0.16+0.42*near)*(fight?0.3:1)*(S.board?0.25:1)*(office?0.7:1)*(F.slowT>0?0.4:1)*(talk?0.28:1), talk?0.35:0.8);
  set('m_tension', talk&&!S.board?0.62:0, talk?0.5:1.6);
  set('m_fight', film||!fight?0:0.5*(F.slowT>0?0.45:1), fight?0.25:1.2);
  set('m_board', film||!S.board?0:0.55, 0.6);
  set('amb_rain', film?0:(office?1.6:0.9)*(S.board?0.5:1)*(fight?0.6:1), 1.5);
  set('amb_pub', film?0:0.42*(office?0.35:1)*(S.board?0.35:1)*(fight?0.6:1)*(talk?0.55:1));
}
function sfx(kind){ if (!AC||muted) return;
  if (kind==='step' && playV('step',0.22+Math.random()*0.08)) return;
  if (kind==='step' && !SND.m_dj) return;
  if (kind==='clue' && playS('sfx_clue',0.55)) return;
  if (kind==='coin' && playS('sfx_coin',0.9)) return;
  if (kind==='heart' && playS('sfx_heart',0.5+S.sus*0.4)) return;
  if ((kind==='hmm'||kind==='caught') && playS('sfx_alert',kind==='caught'?0.9:0.45)) return;
  if (kind==='punch' && playV('punch',0.85)) return;
  if (kind==='heavy' && playV('heavy',1)) return;
  if (kind==='swing' && playV('whoosh',0.45)) return;
  if (kind==='glass' && playS('sfx_glass1',1)){ playV('heavy',0.7); return; }
  const t=AC.currentTime, o=AC.createOscillator(), g=AC.createGain(); o.connect(g).connect(master);
  if (kind==='heart'){ for (const [dl,f,v] of [[0,62,0.5],[0.16,55,0.35]]){ const o2=AC.createOscillator(), g2=AC.createGain(); o2.frequency.setValueAtTime(f,t+dl); o2.frequency.exponentialRampToValueAtTime(32,t+dl+0.14); g2.gain.setValueAtTime(v,t+dl); g2.gain.exponentialRampToValueAtTime(0.001,t+dl+0.18); o2.connect(g2).connect(master); o2.start(t+dl); o2.stop(t+dl+0.2); } g.gain.value=0; o.start(t); o.stop(t+0.01); return; }
  if (kind==='coin'){ for (const [dl,f] of [[0,3400],[0.09,4100],[0.2,3700]]){ const o2=AC.createOscillator(), g2=AC.createGain(); o2.type='triangle'; o2.frequency.value=f; g2.gain.setValueAtTime(0.08,t+dl); g2.gain.exponentialRampToValueAtTime(0.001,t+dl+0.12); o2.connect(g2).connect(master); o2.start(t+dl); o2.stop(t+dl+0.14); } g.gain.value=0; o.start(t); o.stop(t+0.01); return; }
  if (kind==='hmm'){ o.type='sine'; o.frequency.setValueAtTime(140,t); o.frequency.linearRampToValueAtTime(175,t+0.35); g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(0.09,t+0.08); g.gain.exponentialRampToValueAtTime(0.001,t+0.45); o.start(t); o.stop(t+0.5); return; }
  if (kind==='clue'){ o.type='triangle'; o.frequency.setValueAtTime(660,t); o.frequency.setValueAtTime(990,t+0.09); g.gain.setValueAtTime(0.15,t); g.gain.exponentialRampToValueAtTime(0.001,t+0.4); o.start(t); o.stop(t+0.45); }
  else if (kind==='step'){ o.type='sine'; o.frequency.setValueAtTime(140,t); o.frequency.exponentialRampToValueAtTime(60,t+0.05); g.gain.setValueAtTime(0.05,t); g.gain.exponentialRampToValueAtTime(0.001,t+0.07); o.start(t); o.stop(t+0.08); }
  else if (kind==='punch'){ o.type='sine'; o.frequency.setValueAtTime(160,t); o.frequency.exponentialRampToValueAtTime(45,t+0.12); g.gain.setValueAtTime(0.5,t); g.gain.exponentialRampToValueAtTime(0.001,t+0.18); o.start(t); o.stop(t+0.2); noise(0.08,900,0.25); }
  else if (kind==='heavy'){ o.type='sine'; o.frequency.setValueAtTime(90,t); o.frequency.exponentialRampToValueAtTime(30,t+0.25); g.gain.setValueAtTime(0.7,t); g.gain.exponentialRampToValueAtTime(0.001,t+0.35); o.start(t); o.stop(t+0.4); noise(0.2,300,0.35); }
  else if (kind==='swing'){ g.gain.value=0; o.start(t); o.stop(t+0.01); }
  else if (kind==='glass'){ o.type='triangle'; o.frequency.setValueAtTime(2600,t); o.frequency.exponentialRampToValueAtTime(900,t+0.3); g.gain.setValueAtTime(0.12,t); g.gain.exponentialRampToValueAtTime(0.001,t+0.35); o.start(t); o.stop(t+0.4); noise(0.45,5200,0.4); noise(0.12,200,0.5); }
  else { o.type='sawtooth'; o.frequency.setValueAtTime(220,t); o.frequency.exponentialRampToValueAtTime(90,t+0.4); g.gain.setValueAtTime(0.12,t); g.gain.exponentialRampToValueAtTime(0.001,t+0.5); o.start(t); o.stop(t+0.5); } }
function noise(dur,freq,vol){ if(!AC) return; const t=AC.currentTime, n=AC.createBufferSource(), b=AC.createBuffer(1,AC.sampleRate*dur,AC.sampleRate), d=b.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*(1-i/d.length);
  n.buffer=b; const f=AC.createBiquadFilter(); f.type='bandpass'; f.frequency.value=freq; f.Q.value=0.8; const g=AC.createGain(); g.gain.value=vol; n.connect(f).connect(g).connect(master); n.start(t); }
$('#mute').addEventListener('click',()=>{ muted=!muted; if (master) master.gain.value=muted?0:0.7; $('#mute').textContent='Звук: '+(muted?'выкл':'вкл'); });

// ---------------- post-processing ----------------
const rt = new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType, samples:TOUCH?0:4});
const composer = new THREE.EffectComposer(renderer, rt);
composer.addPass(new THREE.RenderPass(scene,camera));
const bloom = new THREE.UnrealBloomPass(new THREE.Vector2(1,1),0.66,0.5,1.7); composer.addPass(bloom);
const finalPass = new THREE.ShaderPass({
  uniforms:{ tDiffuse:{value:null}, exposure:{value:1.2}, t:{value:0}, red:{value:0}, sense:{value:0}, grade:{value:1}, streak:{value:TOUCH?0:1} },
  vertexShader:`varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
  fragmentShader:`uniform sampler2D tDiffuse; uniform float exposure; uniform float t; uniform float red; uniform float sense; uniform float grade; uniform float streak; varying vec2 vUv;
    vec3 afFit(vec3 v){ vec3 a=v*(v+0.0245786)-0.000090537; vec3 b=v*(0.983729*v+0.4329510)+0.238081; return a/b; }
    vec3 afAces(vec3 c){ const mat3 I=mat3(vec3(0.59719,0.07600,0.02840),vec3(0.35458,0.90834,0.13383),vec3(0.04823,0.01566,0.83777));
      const mat3 O=mat3(vec3(1.60475,-0.10208,-0.00327),vec3(-0.53108,1.10813,-0.07276),vec3(-0.07367,-0.00605,1.07602)); c*=exposure/0.6; c=I*c; c=afFit(c); c=O*c; return clamp(c,0.,1.); }
    vec3 afSRGB(vec3 c){ return mix(pow(c,vec3(0.41666))*1.055-vec3(0.055), c*12.92, vec3(lessThanEqual(c,vec3(0.0031308)))); }
    float afHash(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233))+t)*43758.5453); }
    void main(){ vec2 d0=vUv-.5; float cab=0.0022+0.006*sense; vec3 raw=vec3(texture2D(tDiffuse,vUv+d0*cab).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv-d0*cab).b);
      if (streak>0.){ vec3 st=vec3(0.); for (int i=1;i<=9;i++){ float o=float(i)*0.0052, w=1.-float(i)/10.; st+=(max(texture2D(tDiffuse,vUv+vec2(o,0.)).rgb-vec3(2.2),0.)+max(texture2D(tDiffuse,vUv-vec2(o,0.)).rgb-vec3(2.2),0.))*w*w; }
        raw+=vec3(dot(st,vec3(.33)))*vec3(.55,.8,1.)*0.05*streak; }   // thin teal anamorphic streaks, cinema-lens feel
      vec3 c=afAces(raw);
      float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,1.04);
      { float mx=max(c.r,max(c.g,c.b)), mn=min(c.r,min(c.g,c.b)); float sat=(mx-mn)/(mx+1e-3); float keep=smoothstep(.55,.85,sat)*smoothstep(.12,.3,mx); float lg=dot(c,vec3(.2126,.7152,.0722)); c=mix(c,vec3(lg)*vec3(.6,.85,1.15)*1.05,sense*.75*(1.-keep)); }
      c=afSRGB(c);
      // AffLand look, matched to the HappyWan cutscenes (16.12.2026): shadows (7,9,9) teal-black, mids (72,60,45) amber, highlights (209,189,154) cream, never pure white
      { vec3 o=c; float L=dot(c,vec3(.2126,.7152,.0722));
        float lime=smoothstep(.22,.45,c.g-c.b)*smoothstep(-.02,.12,c.g-c.r);           // brand lime #C9F714 stays itself
        float pink=smoothstep(.06,.28,min(c.r,c.b)-c.g);                               // magenta neon leans to noir red
        float sh=1.-smoothstep(.02,.22,L), hi=smoothstep(.42,.9,L), mid=(1.-sh)*(1.-hi);
        c=c*(1.-vec3(.012,.004,.0))+vec3(.0,.006,.008);                                   // lifted teal toe
        c=c*mix(vec3(1.),vec3(.56,.76,.82),sh)+vec3(0.,.007,.009)*sh;                            // teal-black shadows (brick red falls off into cold dark)
        c*=mix(vec3(1.),vec3(1.05,.985,.88),mid);                                         // amber mids
        c*=mix(vec3(1.),vec3(1.02,.96,.84),hi);                                           // cream highlights
        c=mix(c,vec3(c.r*1.02,c.g*.96,c.b*.72),pink*.55);
        c=pow(max(c,0.),vec3(1.06));                                                      // a touch more contrast, deep blacks
        c=min(c,vec3(.95,.93,.88))+max(c-vec3(.95,.93,.88),0.)*.25;                      // soft shoulder: no clipped white
        // Lana 17.12: closer still to the vertical story films — muted, warm-amber over teal-black, purple/pink neon pulled into the film's palette
        { vec3 pre=c; float L2=dot(c,vec3(.2126,.7152,.0722)); float smx=max(c.r,max(c.g,c.b)), smn=min(c.r,min(c.g,c.b)); float neon=smoothstep(.5,.8,(smx-smn)/(smx+1e-3))*smoothstep(.3,.6,smx);   // Lana 17.12: signs must keep their colour and stay readable
          float mxc=max(c.r,max(c.g,c.b))+.02; float purp=smoothstep(.12,.4,(c.b-c.g)/mxc)*smoothstep(-.1,.15,(c.r-c.g)/mxc);           // violet/magenta walls and lights
          float blu=smoothstep(.12,.4,(c.b-c.r)/mxc)*(1.-purp);                                // plain blue -> cold teal
          vec3 tint=mix(vec3(1.17,.97,.73),vec3(1.1,.99,.81),smoothstep(.35,.85,L2));    // the films' amber mids / cream highs
          tint=mix(vec3(.78,1.0,1.0),tint,smoothstep(.03,.2,L2));                        // ...over teal-black shadows
          vec3 film=vec3(L2)*tint;
          c=mix(c,vec3(L2*1.25,L2*.82,L2*.62),purp*.7);                                  // violet -> smoky red-amber
          c=mix(c,vec3(L2*.7,L2*1.0,L2*1.05),blu*.55);
          c=mix(c,film,.4); c=mix(c,pre,neon*.85);                                     // ~40% toward the films' palette; neon tubes and screens keep their own colour
          c=mix(c,vec3(dot(c,vec3(.2126,.7152,.0722)))*vec3(.96,1.,1.02)+.012,.06*(1.-smoothstep(.0,.25,L2))); }   // a faint teal haze in the darks
        c=mix(c,o*1.02,lime*.85);
        c=mix(o,c,grade); }
      vec2 d=vUv-.5; c*=1.-dot(d,d)*1.3; float gl=dot(c,vec3(.33)); c+=(afHash(vUv*vec2(1920.,1080.))-.5)*(0.06-0.025*gl);   // vignette + film grain, finer in the lights
      c=mix(c,c*vec3(1.4,.55,.55),red*smoothstep(.15,.7,length(d)));
      gl_FragColor=vec4(c,1.); }`
});
composer.addPass(finalPass);
if (SET.quality==='low') finalPass.uniforms.streak.value=0;

// adaptive resolution: keep ~50+ fps on phones and weak laptops
let frN=0, frT=0, frCool=3;
function adaptRes(raw){ if (document.hidden) return; frN++; frT+=raw; frCool-=raw; if (frT<2) return; const fps=frN/frT; frN=0; frT=0; if (frCool>0) return;
  if (SET.quality!=='auto') return;
  window.__fps=Math.round(fps);
  // tier: 0 full, 1 shadows every 2nd frame, 2 + half-res bloom and far NPCs at half rate
  if (fps<38 && PR<=0.71 && QT<2){ QT++; applyTier(); frCool=3; return; }
  if (fps>57 && PR>=PR_MAX-0.01 && QT>0){ QT--; applyTier(); frCool=4; return; }
  let np=PR; if (fps<45 && PR>0.7) np=Math.max(0.7,PR-0.15); else if (fps>57 && PR<PR_MAX && QT===0) np=Math.min(PR_MAX,PR+0.1);
  if (np!==PR){ PR=np; resize(); frCool=3; } }
let QT=0, shN=0; window.__qt=()=>QT;
function applyTier(){ renderer.shadowMap.autoUpdate=QT===0; renderer.shadowMap.needsUpdate=true; resize(); }
function resize(){ const w=innerWidth, h=innerHeight; renderer.setPixelRatio(PR); composer.setPixelRatio&&composer.setPixelRatio(PR); renderer.setSize(w,h,false); composer.setSize(w,h); bloom.setSize((TOUCH||QT>=2)?w/2:w,(TOUCH||QT>=2)?h/2:h); rotCheck&&rotCheck(); camera.aspect=w/h; camera.fov=w<h?68:55; camera.updateProjectionMatrix(); }
addEventListener('resize',resize); resize();

// ---------------- main loop ----------------
const clock = new THREE.Clock(); let stepPh=0, RAW=0.016;
const tmpV=new V3(), camT=new V3(), camP=new V3();
function loop(){
  requestAnimationFrame(loop);
  if (S.paused){ clock.getDelta(); mixMusic(); composer.render(); return; }
  const raw=Math.min(clock.getDelta(),0.05), t=clock.elapsedTime; RAW=raw;
  if (F.slowT>0) F.slowT-=raw; else if (F.slow2T>0){ F.slowT=F.slow2T; F.slowTs=F.slow2Ts; F.slow2T=0; } if (F.fin>0) F.fin-=raw; else if (CINE.on && !GUN.cine) cineEnd();
  if (GUN.cineT>0){ GUN.cineT-=raw; if (GUN.cineT<=0 && GUN.cine===GUN.cineG){ GUN.cine=GUN.cinePrev; if (F.fin<=0) cineBars(false); } }
  const dt=raw*(F.slowT>0?F.slowTs:1)*(window.__slow??1);
  // ambient life
  updWaitress(dt); updBouncer(dt,t); updCoin(dt); if (player) updHack(dt); for (const n of npcs) animNpc(n,t,dt); updFight(dt,t); separate();
  for (const c of candles){ const f=0.85+Math.sin(t*9+c.ph)*0.08+Math.sin(t*23+c.ph*2)*0.05; c.pl.intensity=1.1*f; c.fl.scale.set(0.07,0.11*f,1); }
  for (const f of flick){ const k=RM?1:(Math.random()<0.006?0.2:1); f.m.color.setScalar(NEON_K(f.base)*k); }
  fan.rotation.y+=dt*(RM?0.6:2.2);
  for (const a of animators) a(t,dt);
  for (const m of rainMats) m.uniforms.t.value=t*(RM?0.3:1);
  { const pa=dust.geometry.attributes.position; for (let i=0;i<DN;i++){ let y=pa.getY(i)+dt*0.02*dv[i]*(RM?0.3:1); pa.setX(i,pa.getX(i)+Math.sin(t*0.3+i)*0.0006); if (y>3.6) y=0.4; pa.setY(i,y);} pa.needsUpdate=true; }
  updPuffs(dt);
  clueDefs.forEach((c,i)=>{ if (c.mk.m.visible){ const k=0.5+0.5*Math.sin(t*3+i); c.mk.m.scale.setScalar(1+k*0.4); c.mk.m.material.opacity=0.4+k*0.5; c.mk.sp.scale.setScalar(0.18+k*0.12);} });
  { const tk=(S.dlg && S.dlg.lines[S.dlg.i] && S.dlg.lines[S.dlg.i].who==='riddick')?1:0; donTalk+=(tk-donTalk)*Math.min(1,dt*3); }
  if (riddick){ donSitUpd(dt); donPose(t); riddickLook(dt); }
  if (S.phase==='play' && player) updPlayer(dt,t);
  else if (S.phase==='title'){ camera.position.set(Math.sin(t*0.08)*2+1,2.2,6.5); camera.lookAt(2,1.2,-3); }
  if (pMixer) pMixer.update(dt);
  if (player){ playerAttackPose(dt); gunPose(); updHeroShadow(); }   // the pistol aim goes on top of everything else
  { const bigOn=$('#bigT').classList.contains('on'), te=$('#toast');   // Lana 17.12: on the phone the headline, toast and tip were printed on top of each other
    if (toastTimer>0){ if (bigOn){ te.style.opacity=0; } else { te.style.opacity=1; toastTimer-=dt; if (toastTimer<=0) te.style.opacity=0; } } }
  if (S.dlg && S.dlg.k<S.dlg.full.length){ typeT+=dt*48; const k=Math.min(S.dlg.full.length,Math.floor(typeT)); if (k!==S.dlg.k){ S.dlg.k=k; $('#dTxt').textContent=S.dlg.full.slice(0,k); if (k===S.dlg.full.length) showOpts(); } }
  if (QT>0 && (++shN&1)) renderer.shadowMap.needsUpdate=true;
  touchUI(); adaptRes(raw); if (player) updWaypoint(t);
  finalPass.uniforms.t.value=t%10; finalPass.uniforms.red.value+=((S.sus>0.05?S.sus:0)+F.hurt-finalPass.uniforms.red.value)*Math.min(1,dt*10); F.hurt=Math.max(0,F.hurt-dt*1.6);
  mixMusic(); if (SND.m_dj && musicGain) musicGain.gain.value=0; else if (musicGain && player){ const d=player.position.distanceTo(tmpV.set(4.0,0,-6.9)); musicGain.gain.value=muted?0:THREE.MathUtils.clamp(0.5-d*0.025,0.12,0.5)*(player.position.z<-8?0.5:1)*(F.started&&!F.won?0.22:1)*(F.slowT>0?0.5:1); }
  composer.render();
}
function updWaitress(dt){
  const p=waitress.root.position, tg=wPath[wSeg], dx=tg[0]-p.x, dz=tg[1]-p.z, d=Math.hypot(dx,dz);
  if (d<0.1) wSeg=(wSeg+1)%wPath.length; else { const sp=0.95; p.x+=dx/d*sp*dt; p.z+=dz/d*sp*dt; waitress.speed=sp; let a=Math.atan2(dx,dz)-waitress.root.rotation.y; a=Math.atan2(Math.sin(a),Math.cos(a)); waitress.root.rotation.y+=a*Math.min(1,dt*3); }
}
const qTmp=new THREE.Quaternion(), qTmp2=new THREE.Quaternion(), UP=new V3(0,1,0); let rLook=0;
// ---- the Don: clean bind pose, arms lowered, breathing, one-hand gestures while he talks ----
let donBase=null; const donB={};
// the Don sits on the VIP sofa; when the heroine drops his guards he gets up and speaks first
const DON={p:1, goal:1, e:1, auto:false, seat:new V3(9.05,0,-7.34), stand:new V3(9.05,0,-7.04)};
function donSitUpd(dt){
  if (DON.goal<DON.p) DON.p=Math.max(0,DON.p-dt/1.6); else if (DON.goal>DON.p) DON.p=Math.min(1,DON.p+dt/1.6);
  const p=DON.p; DON.e=p*p*(3-2*p);
  riddick.position.x=DON.stand.x+(DON.seat.x-DON.stand.x)*DON.e; riddick.position.z=DON.stand.z+(DON.seat.z-DON.stand.z)*DON.e; riddick.position.y=-0.40*DON.e;
  if (DON.goal===0 && DON.p===0 && !DON.auto && !S.dlg && !S.board && S.phase==='play'){ DON.auto=true; if (!S.talked) setTimeout(()=>{ if (!S.talked && !S.dlg) talkRiddick(); },300); }
}
function donSitPose(right,fwd){
  const e=DON.e; if (!donB.hips){ donB.hips=findBone(riddick,/^Hips$/); for (const s of ['Left','Right']) donB['leg'+s]={up:findBone(riddick,new RegExp('^'+s+'UpLeg$')),lo:findBone(riddick,new RegExp('^'+s+'Leg$'))}; }
  if (e>0.001){
    rotWorld(donB.hips,right,-0.12*e);                                           // sunk back into the sofa
    for (const [s,sg] of [['Left',1],['Right',-1]]){ const L=donB['leg'+s]; if(!L||!L.up) continue;
      rotWorld(L.up,right,-1.45*e); rotWorld(L.up,fwd,sg*0.16*e);                 // thighs forward, knees apart
      if (L.lo) rotWorld(L.lo,right,1.5*e);                                       // shins down to the floor
      const A=donB[s]; if (A){ rotWorld(A.arm,right,-0.28*e); rotWorld(A.arm,fwd,-sg*0.12*e); rotWorld(A.fore,right,-0.5*e); } }   // hands on the thighs
  }
  const mid=Math.sin(Math.PI*e); if (mid>0.01 && DON.goal===0) rotWorld(donB.chest||donB.hips,right,0.55*mid); // lean forward to get up
}
function rotWorld(bone,axis,ang){ if(!bone) return; qTmp.setFromAxisAngle(axis,ang); bone.parent.getWorldQuaternion(qTmp2); const loc=qTmp2.clone().invert().multiply(qTmp).multiply(qTmp2); bone.quaternion.premultiply(loc); }
function setupDonPose(){
  riddick.updateMatrixWorld(true);
  const facing=new V3(Math.sin(riddick.rotation.y),0,Math.cos(riddick.rotation.y));
  for (const s of ['Left','Right']){
    const arm=findBone(riddick,new RegExp('^'+s+'Arm$')), fore=findBone(riddick,new RegExp('^'+s+'ForeArm$')), hand=findBone(riddick,new RegExp('^'+s+'Hand$'));
    if (!arm||!fore) continue;
    const lower=(b,c,out,fw)=>{ const a=b.getWorldPosition(new V3()), f=c.getWorldPosition(new V3()), dw=f.clone().sub(a).normalize();
      const o=new V3(dw.x,0,dw.z); if (o.lengthSq()>1e-6) o.normalize();
      const tw=new V3(0,-1,0).addScaledVector(o,out).addScaledVector(facing,fw).normalize();
      const qd=new THREE.Quaternion().setFromUnitVectors(dw,tw), bw=b.getWorldQuaternion(new THREE.Quaternion()), pw=b.parent.getWorldQuaternion(new THREE.Quaternion());
      b.quaternion.copy(pw.invert().multiply(qd.multiply(bw))); riddick.updateMatrixWorld(true); };
    lower(arm,fore,0.14,0.04); if (hand) lower(fore,hand,0.05,0.18);
    donB[s]={arm,fore};
  }
  donB.chest=findBone(riddick,/^Spine02$/); donB.spine=findBone(riddick,/^Spine01$/);
  donBase=new Map(); riddick.traverse(o=>{ if(o.isBone) donBase.set(o,o.quaternion.clone()); });
}
function donPose(t){
  if (!donBase) return;
  for (const [b,q] of donBase) b.quaternion.copy(q);
  const ry=riddick.rotation.y, right=tmpV.set(Math.cos(ry),0,-Math.sin(ry)).clone(), fwd=new V3(Math.sin(ry),0,Math.cos(ry));
  donSitPose(right,fwd);
  const k=RM?0.3:1;
  rotWorld(donB.chest,right,Math.sin(t*1.3)*0.018*k);            // breathing
  rotWorld(donB.spine,fwd,Math.sin(t*0.45)*0.012*k);             // slow weight shift
  const w=donTalk;
  if (w>0.01 && donB.Right){                                      // talking: right hand opens toward her
    rotWorld(donB.Right.arm,right,-(0.32+0.06*Math.sin(t*1.7))*w);
    rotWorld(donB.Right.fore,right,-(0.85+0.22*Math.sin(t*2.6))*w);
    rotWorld(donB.Right.fore,fwd,0.25*w*Math.sin(t*1.9));
  }
  if (donB.Left) rotWorld(donB.Left.fore,right,-0.12-0.04*Math.sin(t*0.9)); // relaxed left arm
}
function riddickLook(dt){
  if (!rHead || !player) return;
  const dx=player.position.x-riddick.position.x, dz=player.position.z-riddick.position.z, d=Math.hypot(dx,dz);
  let a=Math.atan2(dx,dz)-riddick.rotation.y; a=Math.atan2(Math.sin(a),Math.cos(a));
  const target = d<5 ? THREE.MathUtils.clamp(a,-0.8,0.8) : 0; rLook+=(target-rLook)*Math.min(1,dt*3);
  const apply=(bone,amt)=>{ if(!bone) return; qTmp.setFromAxisAngle(UP,amt); bone.parent.getWorldQuaternion(qTmp2); const loc=qTmp2.clone().invert().multiply(qTmp).multiply(qTmp2); bone.quaternion.premultiply(loc); };
  apply(rNeck,rLook*0.35); apply(rHead,rLook*0.55);
}
function updPlayer(dt,t){
  // time
  if (!S.dlg && !S.board){ S.playT+=dt; S.gameMin+=dt*(210/540); }
  $('#time').textContent=fmt(S.gameMin);
  if (S.gameMin>=DAWN && !S.done){ S.done=true; S.phase='end'; showEnd(false,true); return; }
  // input
  let ix=0, iz=0;
  if (!S.dlg){ if (keys.KeyW||keys.ArrowUp) iz+=1; if (keys.KeyS||keys.ArrowDown) iz-=1; if (keys.KeyA||keys.ArrowLeft) ix-=1; if (keys.KeyD||keys.ArrowRight) ix+=1; if (joy.id!==null){ ix+=joy.x; iz-=joy.y; } }
  const il=Math.min(1,Math.hypot(ix,iz));
  camYaw+= (camYawT-camYaw)*Math.min(1,dt*12);
  const fwd=new V3(-Math.sin(camYaw),0,-Math.cos(camYaw)), right=new V3(-fwd.z,0,fwd.x);
  const mv=fwd.multiplyScalar(iz).add(right.multiplyScalar(ix)); if (mv.lengthSq()>0) mv.normalize();
  const sp=(S.sneak?0.78:1.85)*il*(F.stun>0?0:1)*(F.atk>0?0.25:1);
  player.position.addScaledVector(mv,sp*dt);
  if (F.dodge>0){ F.dodge-=dt; player.position.addScaledVector(F.dodgeDir,6.2*dt*Math.max(0,F.dodge/0.3)); }
  if (F.dodgeCd>0) F.dodgeCd-=dt;
  if (F.kb>0){ F.kb-=dt; player.position.addScaledVector(F.kbDir,1.6*dt*Math.max(0,F.kb/0.22)); }
  collide(player.position);
  for (const p of [bouncer,waitress,riddickProxy,...thugs.filter(h=>h.st!=='down').map(h=>h.root)]){ if(!p) continue; const q=p.root?p.root.position:p; const dx=player.position.x-q.x, dz=player.position.z-q.z, d=Math.hypot(dx,dz); if (d<0.5&&d>0){ player.position.x=q.x+dx/d*0.5; player.position.z=q.z+dz/d*0.5; } }
  if (il>0.05){ let a=Math.atan2(mv.x,mv.z)-player.rotation.y; a=Math.atan2(Math.sin(a),Math.cos(a)); player.rotation.y+=a*Math.min(1,dt*10); }
  // soft lock-on: in a fight she keeps facing the nearest thug (always while striking, and when standing still)
  if (F.started && !F.won && F.dodge<=0 && (F.atk>0 || il<=0.05)){ let tg=null, bd=3.2; for (const h of thugs){ if (h.st==='down') continue; const d=h.root.position.distanceTo(player.position); if (d<bd){ bd=d; tg=h; } }
    if (tg){ let a=Math.atan2(tg.root.position.x-player.position.x, tg.root.position.z-player.position.z)-player.rotation.y; a=Math.atan2(Math.sin(a),Math.cos(a)); player.rotation.y+=a*Math.min(1,dt*(F.atk>0?14:7)); } }
  // anim blend
  const mW=THREE.MathUtils.clamp(sp/0.8,0,1), sn=S.sneak&&anim.p.sneak?1:0; kickTick(dt); const kw=1-KICK.w;
  if (anim.p.walk){ anim.p.walk.setEffectiveWeight(mW*(1-sn)*kw); anim.p.walk.timeScale=Math.max(0.6,sp/1.42); }
  if (anim.p.sneak){ anim.p.sneak.setEffectiveWeight(mW*sn*kw); anim.p.sneak.timeScale=Math.max(0.35,sp/1.3); }
  if (anim.p.idle) anim.p.idle.setEffectiveWeight((1-mW)*kw);
  else if (anim.p.walk && mW<0.01){ anim.p.walk.setEffectiveWeight(1); anim.p.walk.timeScale=0; }
  if (sp>0.2){ stepPh+=dt*sp*1.7; if (stepPh>1){ stepPh=0; sfx('step'); } }
  // interactables
  near=null; let best=9;
  for (const it of inter){ if (!it.on()) continue; const d=Math.hypot(player.position.x-it.pos.x, player.position.z-it.pos.z); if (d<it.r && d<best){ best=d; near=it; } }
  if (S.dlg) near=null;
  $('#prompt').style.opacity=near?1:0; if (near){ $('#ptxt').textContent=near.label(); $('#pk').textContent=TOUCH?'Действие':'E'; }
  // camera
  const sneakDrop=S.sneak?0.3:0;
  camT.set(player.position.x,1.42-sneakDrop,player.position.z);
  const cd=camDist*(S.dlg?0.8:1);
  camP.set(camT.x+Math.sin(camYaw)*Math.cos(camPitch)*cd, camT.y+Math.sin(camPitch)*cd, camT.z+Math.cos(camYaw)*Math.cos(camPitch)*cd);
  // shoulder offset
  const sh=new V3(Math.cos(camYaw),0,-Math.sin(camYaw)).multiplyScalar(camera.aspect<1?0.12:0.42); camP.add(sh); camT.add(sh);
  // keep camera inside the room it is in
  const inPoker=player.position.z<-8.1 && player.position.x<-4.3, inMadam=player.position.z<-8.1 && player.position.x>5.0, inOffice=player.position.z<-8.1 && !inPoker && !inMadam;
  // crossing into another room swings the camera round so it looks into that room (Lana 16.12: the camera stayed behind the wall)
  { const room=inPoker?'poker':inOffice?'office':inMadam?(player.position.x<6.3?'corr':'madam'):'hall';
    if (room!==CAMROOM.id){ const F0={poker:[-9.2,-10.25],office:[-0.5,-10.8],corr:[5.75,-12.3],madam:[10.0,-10.25],hall:[player.position.x*0.3,0]}[room];
      if (CAMROOM.id!==null){ const goal=Math.atan2(player.position.x-F0[0], player.position.z-F0[1]); let d=goal-camYawT; d=Math.atan2(Math.sin(d),Math.cos(d)); camYawT+=d; }
      CAMROOM.id=room; } }
  const deep=player.position.z<-8.6, zIn=deep?-8.3:-7.6;   // once she is through the door the camera follows her inside
  if (inMadam){ camP.z=THREE.MathUtils.clamp(camP.z,-12.2,player.position.x<6.3?zIn:-8.35); camP.y=Math.min(camP.y,2.85);
    if (player.position.x<6.3) camP.x=THREE.MathUtils.clamp(camP.x,5.45,6.05); else camP.x=THREE.MathUtils.clamp(camP.x,6.45,11.6);
    if (player.position.x>=6.3) camP.z=THREE.MathUtils.clamp(camP.z,-12.2,-8.35); if (camP.z>-8.15) camP.x=THREE.MathUtils.clamp(camP.x,5.5,6.0); }
  else if (inPoker){ camP.x=THREE.MathUtils.clamp(camP.x,-11.7,-4.6); camP.z=THREE.MathUtils.clamp(camP.z,-12.2,zIn); camP.y=Math.min(camP.y,2.85); if (camP.z>-8.15) camP.x=THREE.MathUtils.clamp(camP.x,-6.2,-5.5); }
  else if (inOffice){ camP.x=THREE.MathUtils.clamp(camP.x,-3.7,2.7); camP.z=THREE.MathUtils.clamp(camP.z,-12.2,zIn); camP.y=Math.min(camP.y,2.9); }
  else { camP.x=THREE.MathUtils.clamp(camP.x,-11.7,11.7); camP.z=THREE.MathUtils.clamp(camP.z,-7.7,7.7); camP.y=Math.min(camP.y,3.9); }
  camP.y=Math.max(camP.y,0.4);
  if (GUN.cine){ camP.copy(GUN.cine.p); camT.copy(GUN.cine.t); camera.position.lerp(camP,Math.min(1,dt*(GUN.cine.k||4))); }
  else if (F.fin>0){ camP.copy(F.finP); camT.copy(F.finT); if (F.finCut){ camera.position.copy(camP); F.finCut=false; } else camera.position.lerp(camP,Math.min(1,RAW*(F.finK||6))); }
  else { const ds=dlgFocus(dt); if (ds){ camP.copy(ds.p); camT.copy(ds.t); camera.position.lerp(camP,Math.min(1,dt*3)); } else camera.position.lerp(camP,Math.min(1,dt*8)); }
  camera.lookAt(camT);
  if (window.__cam){ camera.position.set(...window.__cam.p); camera.lookAt(...window.__cam.l); }   // debug viewpoint for QA
  if (F.shake>0){ F.shake=Math.max(0,F.shake-dt*2.5); camera.position.x+=(Math.random()-.5)*F.shake*0.12; camera.position.y+=(Math.random()-.5)*F.shake*0.12; }
}
let riddickProxy=null;

// ======================================================================
// Real world: Mixamo people, Poly Haven furniture, PBR surfaces, fights
// ======================================================================
const AMAP = {}; const U = p => AMAP[p] || p;          // published build: GLB paths -> artifact asset URLs
const MX = {
  chars:{ jody:'assets/mx/ch_jody_phone.glb', megan:'assets/mx/ch_megan_idle.glb', kate:'assets/mx/ch_kate_drink.glb',
          joe:'assets/mx/ch_joe_fightidle.glb', david:'assets/mx/ch_david_fightidle.glb',
          martha:'assets/mx/ch_martha_drink.glb', bryce:'assets/mx/ch_bryce_talk.glb', alex:'assets/mx/ch_alex_talk.glb',
          elizabeth:'assets/mx/ch_elizabeth_laugh.glb', louise:'assets/mx/ch_louise_text.glb', adam:'assets/mx/ch_adam_lean.glb',
          leonard:'assets/mx/ch_leonard_phone.glb', remy:'assets/mx/ch_remy_dance.glb', sophie:'assets/mx/ch_sophie_ribpops.glb',
          josh:'assets/mx/ch_josh_hiphop.glb', eve:'assets/mx/ch_eve_sittalk.glb', kate2:'assets/mx/ch_kate_sitlaugh.glb', suzie:'assets/mx/ch_suzie_clap.glb', lewis:'assets/mx/ch_lewis_bartend.glb', brian:'assets/mx/ch_brian_music.glb', james:'assets/mx/ch_james_idle.glb' },
  clips:{ walk:'assets/mx/an_walk.glb', punch:'assets/mx/an_punch.glb', headhit:'assets/mx/an_headhit.glb', stomachhit:'assets/mx/an_stomachhit.glb', knockout:'assets/mx/an_knockout.glb' },
};
const mxG = {}, mxClip = {};      // loaded gltf per char, clip per name
let mxHipsRest = null;            // hips rest translation of the rig the shared clips were made on (Big Vegas)
const hipsName = 'mixamorigHips';
function hipsOf(root){ let h=null; root.traverse(o=>{ if(!h && o.isBone && o.name===hipsName) h=o; }); return h; }
// shared Mixamo clip -> this character: drop scale tracks, shift hips translation onto this rig's rest, optionally in place
function mxBind(clip, root, inPlace){
  const c=clip.clone(); const hb=hipsOf(root); const hr=hb?hb.position:null; const srcRest=clip.userData&&clip.userData.hips;
  c.tracks=c.tracks.filter(t=>!t.name.endsWith('.scale') && !(t.name.endsWith('.position') && !t.name.startsWith(hipsName+'.')));   // bone lengths stay the wearer's own (a woman's clip shrank the men)
  for (const t of c.tracks){ if (!t.name.startsWith(hipsName+'.') || !t.name.endsWith('.position') || !hr) continue;
    const v=t.values, src=srcRest||new V3(v[0],v[1],v[2]); const up=[Math.abs(src.x),Math.abs(src.y),Math.abs(src.z)].indexOf(Math.max(Math.abs(src.x),Math.abs(src.y),Math.abs(src.z)));
    if (inPlace==='travel'){
      // dance: keep the steps' real travel (feet stay planted), but close the loop (no drift per cycle) and centre it on the spot
      const n=v.length/3, tt=t.times, dur=tt[n-1]-tt[0]||1;
      for (let a=0;a<3;a++){ if (a===up){ const s0=[src.x,src.y,src.z][a], r=[hr.x,hr.y,hr.z][a]; for (let i=0;i<n;i++) v[i*3+a]+=r-s0; continue; }
        const d=v[(n-1)*3+a]-v[a]; let mean=0; for (let i=0;i<n;i++){ v[i*3+a]-=d*(tt[i]-tt[0])/dur; mean+=v[i*3+a]; } mean/=n;
        const r=[hr.x,hr.y,hr.z][a]; for (let i=0;i<n;i++) v[i*3+a]+=r-mean; }
      continue;
    }
    for (let i=0;i<v.length;i+=3) for (let a=0;a<3;a++){ const r=[hr.x,hr.y,hr.z][a], s0=[src.x,src.y,src.z][a]; v[i+a] = (inPlace && a!==up) ? r : v[i+a]-s0+r; }
  }
  return c;
}
// Mixamo rigs come as mixamorig, mixamorig1, mixamorig9...: one prefix for bones and tracks, so any clip fits any person
function mxNorm(g){ const re=/^mixamorig\d*:?/; g.scene.traverse(o=>{ o.name=o.name.replace(re,'mixamorig'); });
  g.animations.forEach(a=>a.tracks.forEach(t=>{ t.name=t.name.replace(re,'mixamorig'); })); }
// recolour one hue band of a texture (single-texture Mixamo rigs whose clothes cannot be tinted by mesh): keeps the shading, swaps the colour
function recolTex(mat,h0,h1,smin,rgb){ const img=mat.map&&mat.map.image; if (!img||!img.width) return 0; const c=document.createElement('canvas'); c.width=img.width; c.height=img.height; const g=c.getContext('2d'); g.drawImage(img,0,0);
  const d=g.getImageData(0,0,c.width,c.height), a=d.data; let n=0;
  for (let i=0;i<a.length;i+=4){ const r=a[i]/255, gg=a[i+1]/255, b=a[i+2]/255, mx=Math.max(r,gg,b), dl=mx-Math.min(r,gg,b); if (dl<1e-4) continue;
    let h=mx===r?((gg-b)/dl)%6:mx===gg?(b-r)/dl+2:(r-gg)/dl+4; h*=60; if (h<0) h+=360; if (h<h0||h>h1||dl/mx<smin) continue;
    const L=0.35+0.65*mx; a[i]=rgb[0]*L; a[i+1]=rgb[1]*L; a[i+2]=rgb[2]*L; n++; }
  g.putImageData(d,0,0); const t=mat.map.clone(); t.image=c; t.needsUpdate=true; mat.map=t; mat.needsUpdate=true; return n; }
function mxInstance(key,height,travel,tint){
  const g=mxG[key]; const sc=THREE.SkeletonUtils.clone(g.scene);
  const wrap=prepModel({scene:sc},height);
  const hairTint=null;
  sc.traverse(o=>{ if(!o.isMesh || !o.material) return; const ms=Array.isArray(o.material)?o.material:[o.material];
    const out=ms.map(m0=>{ const m=m0.clone(); m.metalness=0; m.metalnessMap=null; m.roughnessMap=null; m.roughness=0.72; m.envMapIntensity=0.45; if ('specularIntensity' in m) m.specularIntensity=0.4; if (m.specularColor) m.specularColor.setScalar(1);
      if (/hair|lash|brows|eyes|mouth/i.test(m.name)){ m.transparent=false; m.alphaTest=0.45; m.depthWrite=true; m.side=THREE.DoubleSide; m.roughness=0.55; if (hairTint && /hair/i.test(m.name)) m.color.copy(hairTint); }
      else { m.transparent=false; m.alphaTest=0; m.depthWrite=true; m.opacity=1; }
      return m; });
    if (tint){ const tk=Object.keys(tint).find(k=>o.name.endsWith('_'+k)); if (tk) out.forEach(m=>{ m.color.setHex(tint[tk]); if (tint.rough) m.roughness=tint.rough; }); }
    o.material=Array.isArray(o.material)?out:out[0]; });
  const mixer=new THREE.AnimationMixer(sc); const acts={};
  if (g.animations[0]) { acts.own=mixer.clipAction(mxBind(g.animations[0],sc,travel?'travel':true)); acts.own.play(); acts.own.time=rnd(0,g.animations[0].duration); }
  return {wrap,sc,mixer,acts,head:findBone(sc,/mixamorigHead$/)};
}
function addAct(m,name,inPlace,once){ const c=mxClip[name]; if(!c) return null; const a=m.mixer.clipAction(mxBind(c,m.sc,inPlace)); if (once){ a.setLoop(THREE.LoopOnce); a.clampWhenFinished=true; } else a.play(); m.acts[name]=a; return a; }

// ---------- NPC life ----------
function animNpc(n,t,dt){
  const m=n.mx; if (!m) return;
  if (n.o.walk && m.acts.walk){ const w=THREE.MathUtils.clamp(n.speed/0.9,0,1); m.acts.walk.setEffectiveWeight(w); m.acts.walk.timeScale=Math.max(0.5,n.speed/1.0); if (m.base) m.base.setEffectiveWeight(1-w); }
  if (QT>=2 && !n.o.walk && camera.position.distanceToSquared(n.root.position)>81){ n.acc=(n.acc||0)+dt; if (((n.fr=(n.fr||0)+1)&1)===0){ m.mixer.update(n.acc); n.acc=0; } } else m.mixer.update(dt);
  if (n.o.drink){ if (!n.held) n.held=giveBottle(m,n.o.drink); else if (n.held.g) aimBottle(n,m); }
  if (n===dj){ djLive(m,t,dt); return; }
  if (n===bartender) barLive(n,m,t,dt);
  if (n===waitress) trayLive(n,m,t);
  if (n.o.pk){ pkLive(n,m,t,dt); return; }
  // look at the heroine when she is close
  if (m.head && player){ const dx=player.position.x-n.root.position.x, dz=player.position.z-n.root.position.z, d=Math.hypot(dx,dz);
    let a=Math.atan2(dx,dz)-n.root.rotation.y; a=Math.atan2(Math.sin(a),Math.cos(a)); const tg=(d<2.8&&Math.abs(a)<1.7)?THREE.MathUtils.clamp(a,-0.9,0.9):0;
    n.look+=(tg-n.look)*Math.min(1,dt*4); if (Math.abs(n.look)>0.01){ qTmp.setFromAxisAngle(UP,n.look*0.8); m.head.parent.getWorldQuaternion(qTmp2); m.head.quaternion.premultiply(qTmp2.clone().invert().multiply(qTmp).multiply(qTmp2)); } }
}

// a beer bottle in the left hand of the drinkers at the bar (Mixamo hand: -X = up at rest, +Y fingers, -Z palm; units = cm)
function giveBottle(m,col){ let hand=null; m.sc.traverse(b=>{ if(!hand && b.isBone && /LeftHand$/.test(b.name)) hand=b; }); if(!hand) return true;
  m.sc.updateMatrixWorld(true); const s=1/hand.getWorldScale(new V3()).x, g=new THREE.Group();
  const glass=new THREE.MeshPhysicalMaterial({color:col,roughness:0.12,transparent:true,opacity:0.86,clearcoat:1,envMapIntensity:1.2});
  const pts=[[0,0],[0.031,0],[0.032,0.004],[0.032,0.12],[0.029,0.14],[0.014,0.17],[0.012,0.215],[0.013,0.222],[0,0.222]].map(([x,y])=>new THREE.Vector2(x,y));
  const body=new THREE.Mesh(new THREE.LatheGeometry(pts,16),glass); body.position.y=-0.075; g.add(body);
  const lab=new THREE.Mesh(new THREE.CylinderGeometry(0.0325,0.0325,0.06,16,1,true),new THREE.MeshStandardMaterial({color:0xe9dfc4,roughness:0.6})); lab.position.y=-0.005; g.add(lab);
  const cap=new THREE.Mesh(new THREE.CylinderGeometry(0.014,0.014,0.01,10),new THREE.MeshStandardMaterial({color:0xb08a2a,metalness:0.8,roughness:0.3})); cap.position.y=0.15; g.add(cap);
  g.traverse(o=>{ if(o.isMesh){ o.castShadow=true; } });
  g.position.set(0,7,-4); g.scale.setScalar(s); hand.add(g); let head=null; m.sc.traverse(b=>{ if(!head && b.isBone && /Head$/.test(b.name)) head=b; }); return {g,hand,head,dir:new V3(0,1,0)}; }
// the neck goes to her lips when the hand comes up, otherwise the bottle stands upright in the hand
function aimBottle(n,m){ const H=n.held; if(!H.head) return; m.sc.updateMatrixWorld(true);
  const hp=H.hand.getWorldPosition(new V3()), ry=n.root.rotation.y, mouth=H.head.getWorldPosition(new V3()).add(new V3(Math.sin(ry)*0.09,-0.02,Math.cos(ry)*0.09));
  const d=hp.distanceTo(mouth), k=THREE.MathUtils.clamp((0.42-d)/0.16,0,1), to=mouth.sub(hp).normalize();
  const want=new V3(0,1,0).lerp(to,k).normalize(); H.dir.lerp(want,0.35).normalize();
  const qw=new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),H.dir), pq=H.hand.getWorldQuaternion(new THREE.Quaternion());
  H.g.quaternion.copy(pq.invert().multiply(qw)); }

// ---------- bartender: wipes the bar with a rag (frozen upright frame of his clip + IK arms) ----------
const barB={};
// ---------- poker players: a fixed sitting frame, leaning in, forearms on the rail, cards checked, chips pushed, eyes around the table ----------
function pkDead(n,m,B){ const ry=n.root.rotation.y, side=new V3(Math.cos(ry),0,-Math.sin(ry)), u=n.deadT;
  const jolt=u<0.15?-0.35*Math.sin(u/0.15*Math.PI):0, k=THREE.MathUtils.smoothstep(u,0.12,0.7);     // knocked back by the shot, then folds onto the table
  rotWorld(B.sp,side,0.1+jolt+0.75*k); rotWorld(B.sp2,side,0.25*k); if (B.neck) rotWorld(B.neck,side,0.3*k); if (B.head){ rotWorld(B.head,side,0.35*k); rotWorld(B.head,UP,0.5*k*(n.o.pk%2?1:-1)); }
  m.sc.updateMatrixWorld(true);
  const x0=n.root.position.x, z0=n.root.position.z, dx=PK_T.x-x0, dz=PK_T.z-z0, dl=Math.hypot(dx,dz), ux=dx/dl, uz=dz/dl, rr=1/Math.hypot(ux/1.15,uz/0.7);
  for (const [a,f,h,sg] of [[B.ra,B.rf,B.rh,1],[B.la,B.lf,B.lh,-1]]){ if(!a||!f||!h) continue; const sh=a.getWorldPosition(new V3());
    const T=new V3(PK_T.x-ux*(rr-0.3)+side.x*sg*0.28*(n.o.pk%2?1:-1), 0.8, PK_T.z-uz*(rr-0.3)+side.z*sg*0.28*(n.o.pk%2?1:-1));
    aimBone(a,f,sh.clone().lerp(T,0.5).add(new V3(0,0.02,0)),k); aimBone(f,h,T,k); } }
function pkLive(n,m,t,dt){
  if (!n.pkRest){ const f=r=>findBone(m.sc,r);
    n.pkB={ra:f(/mixamorigRightArm$/),rf:f(/mixamorigRightForeArm$/),rh:f(/mixamorigRightHand$/),la:f(/mixamorigLeftArm$/),lf:f(/mixamorigLeftForeArm$/),lh:f(/mixamorigLeftHand$/),sp:f(/mixamorigSpine1$/),sp2:f(/mixamorigSpine2$/),neck:f(/mixamorigNeck$/),head:m.head};
    if (m.base){ m.base.time=n.o.ft||0.5; m.base.timeScale=0; } m.mixer.update(0); n.pkRest=[]; m.sc.traverse(o=>{ if(o.isBone) n.pkRest.push([o,o.quaternion.clone(),o.position.clone()]); });
    n.pkT={r:new V3(),l:new V3(),init:false}; }
  const B=n.pkB; if (!B.ra) return;
  for (const [b,q,p] of n.pkRest){ b.quaternion.copy(q); b.position.copy(p); }   // a frozen clip is not re-applied by the mixer: reset by hand
  if (XS.shot && !n.dead){ pkKill(n,true); n.deadT=9; }   // a saved shootout: bodies keep their blood after a reload
  if (n.dead){ n.deadT+=dt; pkDead(n,m,B); return; }
  const ry=n.root.rotation.y, fwd=new V3(Math.sin(ry),0,Math.cos(ry)), side=new V3(Math.cos(ry),0,-Math.sin(ry)), k=RM?0:1, ph=n.o.pk*1.7;
  rotWorld(B.sp,side,0.07+0.012*Math.sin(t*1.1+ph)*k); rotWorld(B.sp2,side,0.0);                               // lean in over the felt, breathing
  // where the rail is in front of him
  const x0=n.root.position.x, z0=n.root.position.z, dx=PK_T.x-x0, dz=PK_T.z-z0, dl=Math.hypot(dx,dz), ux=dx/dl, uz=dz/dl;
  const rr=1/Math.hypot(ux/1.15,uz/0.7), rx=PK_T.x-ux*(rr-0.14), rz=PK_T.z-uz*(rr-0.14), top=0.86;
  // card check every few seconds (right hand lifts the cards, he peeks), chip push now and then (left hand slides in)
  const cyc=(t*0.23+n.o.pk*0.31)%1, peek=k*Math.max(0,Math.sin(Math.min(1,Math.max(0,(cyc-0.1)/0.22))*Math.PI));
  const cyc2=(t*0.11+n.o.pk*0.53)%1, push=k*Math.max(0,Math.sin(Math.min(1,Math.max(0,(cyc2-0.55)/0.3))*Math.PI));
  m.sc.updateMatrixWorld(true);
  for (const [a,f,h,key,arm] of [[B.ra,B.rf,B.rh,'r','R'],[B.la,B.lf,B.lh,'l','L']]){ if(!a||!f||!h) continue;
    const sh=a.getWorldPosition(new V3()); const off=(sh.x-x0)*side.x+(sh.z-z0)*side.z;              // which side of him this shoulder is
    const goal=new V3(rx+side.x*off*0.85, top, rz+side.z*off*0.85).addScaledVector(fwd,0.05);
    if (arm==='R') goal.addScaledVector(side,-off*0.5*peek).add(new V3(0,0.09*peek,0)).addScaledVector(fwd,-0.06*peek);
    else goal.addScaledVector(fwd,0.22*push).addScaledVector(side,-off*0.4*push);
    const T=n.pkT[key]; if (!n.pkT.init) T.copy(goal); else T.lerp(goal,Math.min(1,dt*6));
    const el=sh.clone().lerp(T,0.5).add(new V3(0,-0.08,0)).addScaledVector(side,Math.sign(off)*0.16);
    aimBone(a,f,el,1); aimBone(f,h,T,1); }
  n.pkT.init=true;
  // head: looks around the table, down at his cards when he checks them
  const look=k*(Math.sin(t*0.31+ph)*0.45+Math.sin(t*0.73+ph*2)*0.15);
  if (B.neck) rotWorld(B.neck,UP,look*0.4); if (B.head){ rotWorld(B.head,UP,look*0.6); rotWorld(B.head,side,0.12+0.3*peek); }
}
// the waitress carries a round tray with two cocktails on her right hand, forearm level, elbow at the waist
function trayLive(n,m,t){
  if (!n.tb){ const f=r=>findBone(m.sc,r); n.tb={a:f(/mixamorigRightArm$/),f:f(/mixamorigRightForeArm$/),h:f(/mixamorigRightHand$/)};
    const g=new THREE.Group(), steel=new THREE.MeshStandardMaterial({color:0x9a9aa2,metalness:0.85,roughness:0.3});
    const tr=new THREE.Mesh(new THREE.CylinderGeometry(0.19,0.19,0.012,28),steel); tr.castShadow=true; g.add(tr);
    const rim=new THREE.Mesh(new THREE.TorusGeometry(0.19,0.007,6,28),steel); rim.rotation.x=Math.PI/2; rim.position.y=0.008; g.add(rim);
    const glass=new THREE.MeshPhysicalMaterial({color:0xffffff,transmission:0.6,roughness:0.05,transparent:true,opacity:0.45});
    for (const [x,z,col] of [[-0.06,0.03,0xc0122a],[0.07,-0.04,0xe8a020]]){ const c=new THREE.Mesh(new THREE.ConeGeometry(0.045,0.07,16,1,true),glass); c.rotation.x=Math.PI; c.position.set(x,0.13,z); g.add(c);
      const st=new THREE.Mesh(new THREE.CylinderGeometry(0.004,0.004,0.09,6),glass); st.position.set(x,0.05,z); g.add(st);
      const liq=new THREE.Mesh(new THREE.ConeGeometry(0.036,0.05,16),new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:0.25,roughness:0.2})); liq.rotation.x=Math.PI; liq.position.set(x,0.122,z); g.add(liq); }
    scene.add(g); n.tray=g; }
  const B=n.tb; if (!B.a||!B.f||!B.h) return;
  const ry=n.root.rotation.y, fwd=new V3(Math.sin(ry),0,Math.cos(ry)), side=new V3(-Math.cos(ry),0,Math.sin(ry));   // side: her right
  m.sc.updateMatrixWorld(true); const sh=B.a.getWorldPosition(new V3());
  const el=sh.clone().add(new V3(0,-0.27,0)).addScaledVector(side,0.05).addScaledVector(fwd,-0.02);
  const hd=el.clone().addScaledVector(fwd,0.26).addScaledVector(side,0.03).add(new V3(0,0.06+Math.sin(t*6.5)*0.006,0));
  aimBone(B.a,B.f,el,1); aimBone(B.f,B.h,hd,1); m.sc.updateMatrixWorld(true);
  const hp=B.h.getWorldPosition(new V3()); n.tray.position.copy(hp).addScaledVector(fwd,0.04).add(new V3(0,0.035,0)); n.tray.rotation.set(0,ry,0); }
function barLive(n,m,t,dt){
  if (!barB.ra){ const f=r=>findBone(m.sc,r);
    Object.assign(barB,{ra:f(/mixamorigRightArm$/),rf:f(/mixamorigRightForeArm$/),rh:f(/mixamorigRightHand$/),la:f(/mixamorigLeftArm$/),lf:f(/mixamorigLeftForeArm$/),lh:f(/mixamorigLeftHand$/),sp:f(/mixamorigSpine1$/),sp2:f(/mixamorigSpine2$/),head:m.head});
    if (m.base){ m.base.time=0.3; m.base.timeScale=0; } m.mixer.update(0); barB.rest=[]; m.sc.traverse(o=>{ if(o.isBone) barB.rest.push([o,o.quaternion.clone(),o.position.clone()]); });
    const geo=new THREE.PlaneGeometry(0.27,0.2,8,6), pa=geo.attributes.position; for (let i=0;i<pa.count;i++) pa.setZ(i,(Math.sin(pa.getX(i)*41)+Math.cos(pa.getY(i)*37))*0.004+Math.random()*0.003);
    geo.computeVertexNormals(); barB.rag=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:0x8e98a2,roughness:0.95,side:THREE.DoubleSide}));
    barB.rag.rotation.x=-Math.PI/2; barB.rag.receiveShadow=true; barB.rag.castShadow=true; scene.add(barB.rag); barB.rT=new V3(); barB.lT=new V3(); barB.init=false; }
  if (!barB.ra) return;
  for (const [b,q,p] of barB.rest){ b.quaternion.copy(q); b.position.copy(p); }   // a frozen clip is not re-applied by the mixer, so reset by hand
  const ry=n.root.rotation.y, fwd=new V3(Math.sin(ry),0,Math.cos(ry)), side=new V3(Math.cos(ry),0,-Math.sin(ry)), x0=n.root.position.x, z0=n.root.position.z;
  const k=RM?0:1, sweep=Math.sin(t*0.33)*0.32*k, cx=-9.33, top=1.135;
  const rGoal=new V3(cx+Math.cos(t*4.4)*0.06*k, top+0.035, z0+0.05+sweep+Math.sin(t*4.4)*0.06*k);
  const lGoal=new V3(-9.4, top+0.035, z0-0.34+sweep*0.25);
  if (!barB.init){ barB.rT.copy(rGoal); barB.lT.copy(lGoal); barB.init=true; } else { const q=Math.min(1,dt*8); barB.rT.lerp(rGoal,q); barB.lT.lerp(lGoal,q); }
  rotWorld(barB.sp,side,0.22); rotWorld(barB.sp2,side,0.12+0.02*Math.sin(t*8.8)*k); rotWorld(barB.sp,UP,-sweep*0.5);   // lean over the counter, follow the rag
  if (barB.head) rotWorld(barB.head,side,0.22);                                                                     // eyes on the counter
  for (const [a,f,h,T,sg] of [[barB.ra,barB.rf,barB.rh,barB.rT,1],[barB.la,barB.lf,barB.lh,barB.lT,-1]]){ if(!a||!f||!h) continue;
    m.sc.updateMatrixWorld(true); const sh=a.getWorldPosition(new V3());
    const el=sh.clone().lerp(T,0.5).add(new V3(0,-0.14,0)).addScaledVector(side,-sg*0.12);
    aimBone(a,f,el,1); aimBone(f,h,T,1); }
  m.sc.updateMatrixWorld(true); const hp=barB.rh.getWorldPosition(new V3());
  barB.rag.position.set(THREE.MathUtils.clamp(hp.x+fwd.x*0.07,-9.42,-8.6), top+0.006, hp.z+fwd.z*0.07); barB.rag.rotation.z=0.3+Math.sin(t*4.4)*0.12*k;
}

// ---------- DJ at work: headphones, nodding on the beat, right hand on the deck/mixer, left hand cueing the headphone ----------
const djB={}, DJT={deck:new V3(3.32,1.17,-6.86), mix:new V3(4.0,1.18,-6.95), deckL:new V3(4.6,1.17,-6.86)};
function djLive(m,t,dt){
  if (!djB.ra){ const f=r=>findBone(m.sc,r);
    Object.assign(djB,{ra:f(/mixamorigRightArm$/),rf:f(/mixamorigRightForeArm$/),rh:f(/mixamorigRightHand$/),la:f(/mixamorigLeftArm$/),lf:f(/mixamorigLeftForeArm$/),lh:f(/mixamorigLeftHand$/),sp:f(/mixamorigSpine2$/),head:m.head,rT:DJT.deck.clone(),lT:DJT.mix.clone(),w:0});
    if (m.head){ m.sc.updateMatrixWorld(true); const s=1/m.head.getWorldScale(new V3()).x, g=new THREE.Group();
      const pad=new THREE.MeshStandardMaterial({color:0x111111,roughness:0.5}), metal=new THREE.MeshStandardMaterial({color:0x2a2a2a,roughness:0.3,metalness:0.8});
      const band=new THREE.Mesh(new THREE.TorusGeometry(0.098,0.011,8,24,Math.PI),metal); band.position.y=0.02; g.add(band);
      for (const sx of [-1,1]){ const c=new THREE.Mesh(new THREE.CylinderGeometry(0.046,0.046,0.032,18),pad); c.rotation.z=Math.PI/2; c.position.set(sx*0.098,0.0,0); g.add(c);
        const ring=new THREE.Mesh(new THREE.TorusGeometry(0.046,0.006,6,18),emis(0xc9f714,1.6)); ring.rotation.y=Math.PI/2; ring.position.set(sx*0.116,0,0); g.add(ring); }
      g.position.set(0,0.095*s,0.0); g.scale.setScalar(s); g.traverse(o=>{ if(o.isMesh) o.castShadow=true; }); m.head.add(g); } }
  if (RM || !djB.ra) return;
  const beat=t*124/60, nod=Math.pow(Math.max(0,Math.sin(beat*Math.PI*2)),2), ry=dj.root.rotation.y, side=new V3(Math.cos(ry),0,-Math.sin(ry));
  djB.w=Math.min(1,djB.w+dt*0.8); const w=0.92*djB.w;
  rotWorld(djB.sp,side,0.05*nod); rotWorld(djB.head,side,0.16*nod);
  // where the hands go: an 8-bar loop — right on the deck (small scratch circles) or tweaking the mixer; left on the mixer or holding the cup to the ear
  const bar=(beat/4)%8, scr=Math.sin(beat*Math.PI)*0.05;
  const rGoal=(bar<3||bar>=5.5)? DJT.deck.clone().add(new V3(Math.cos(beat*1.6)*0.05,0,Math.sin(beat*1.6)*0.04+scr*0.3)) : DJT.mix.clone().add(new V3(-0.08+Math.sin(beat*0.8)*0.04,0,0.02));
  let lGoal; if (bar>=1.5&&bar<4.5){ m.sc.updateMatrixWorld(true); lGoal=djB.head.getWorldPosition(new V3()).addScaledVector(side,0.13).add(new V3(0,0.06,0)); }
  else lGoal=(bar<6.5? DJT.mix.clone().add(new V3(0.09,0,Math.sin(beat*0.5)*0.03)) : DJT.deckL.clone());
  const k=Math.min(1,dt*5); djB.rT.lerp(rGoal,k); djB.lT.lerp(lGoal,k);
  for (const [a,f,h,T,sg] of [[djB.ra,djB.rf,djB.rh,djB.rT,1],[djB.la,djB.lf,djB.lh,djB.lT,-1]]){ if(!a||!f||!h) continue;
    m.sc.updateMatrixWorld(true); const sh=a.getWorldPosition(new V3());
    const el=sh.clone().lerp(T,0.5).add(new V3(0,-0.16,0)).addScaledVector(side,-sg*0.1);   // elbow down and out: a natural bend
    aimBone(a,f,el,w); aimBone(f,h,T,w); }
}

// ---------- fight state ----------
const F = { adr:0, adrT:0, kz:0, kickZone:'chest', blockTold:false, wave:1, ambush:false, ambT:0, combo:-1, comboWin:0, queued:0, chain:0, slowT:0, slowTs:1, fin:0, finP:new V3(), finT:new V3(), kb:0, kbDir:new V3(), dodge:0, dodgeCd:0, dodgeDir:new V3(), hint:false, firstDodge:false, hp:100, atk:0, atkKind:'', hitDone:false, stun:0, hurt:0, shake:0, bottle:false, started:false, won:false, warned:false, gate:[] };
const thugs = [];
const THUG_HP=1.25;   // Lana 17.12: «драку с охраной на 25% труднее» — every guard takes a quarter more hits
function thug(key,name,x,z,hp,dmg){ hp*=THUG_HP; const root=new THREE.Group(); root.position.set(x,0,z); root.rotation.y=Math.PI*0.95; scene.add(root);
  const h={key,name,root,home:new V3(x,0,z),hp,maxHp:hp,dmg,st:'guard',cd:rnd(0.6,1.4),t:0,hitAt:0,dealt:false,m:null}; thugs.push(h); return h; }
thug('joe','Бруно',7.3,-3.35,9,15); thug('david','Сальваторе',9.1,-3.6,8,12);
// wave 2: reinforcements run out of the WC corridor when the first two drop; wave 3: the rat's crew ambush her at the front door after the board
{ const w2=[thug('joe','Луиджи',7.6,-3.3,8,14),thug('david','Тони',8.8,-3.5,8,13)]; w2.forEach(h=>{ h.wave=2; h.from=new V3(5.75,0,-4.4); });
  const w3=[thug('joe','Карло',-0.9,6.4,9,15),thug('david','Нико',0.9,6.4,8,14),thug('joe','Фредо',0,7.2,10,16)]; w3.forEach(h=>{ h.wave=3; h.from=h.home.clone(); }); }
// VIP enclosure: brass posts and red velvet rope, entrance gap between the two thugs
{ const runs=[[[6.35,-7.9],[6.35,-6.5],[6.35,-5.1],[6.35,-3.8],[7.55,-3.8]],[[8.85,-3.8],[9.9,-3.8],[10.9,-3.8],[11.8,-3.8]]];
  for (const posts of runs){ for (const [x,z] of posts){ cyl(0.03,0.03,0.95,M.brass,x,0.48,z); const t=new THREE.Mesh(new THREE.SphereGeometry(0.055,14,10),M.brass); t.position.set(x,0.98,z); scene.add(t); cyl(0.15,0.17,0.03,M.brass,x,0.015,z); }
    for (let i=0;i<posts.length-1;i++){ const [x1,z1]=posts[i],[x2,z2]=posts[i+1]; const curve=new THREE.QuadraticBezierCurve3(new V3(x1,0.9,z1),new V3((x1+x2)/2,0.68,(z1+z2)/2),new V3(x2,0.9,z2)); const m=new THREE.Mesh(new THREE.TubeGeometry(curve,20,0.022,8),M.velvet); m.castShadow=true; scene.add(m); } }
  col(6.25,-8,6.45,-3.7); col(6.25,-3.9,7.6,-3.7); col(8.8,-3.9,11.9,-3.7);
}
// VIP gate: invisible until the two of them are down
col(6.35,-3.9,11.9,-3.75); col(6.2,-8,6.45,-3.75); F.gate=[cols[cols.length-2],cols[cols.length-1]];

// Riddick's guards at peace: upright, hands clasped in front of the belt; the fists come up only when she won't leave (fight)
function guardPose(h,m){
  if (!h.gb){ const f=r=>findBone(m.sc,r); h.gb={ra:f(/mixamorigRightArm$/),rf:f(/mixamorigRightForeArm$/),rh:f(/mixamorigRightHand$/),la:f(/mixamorigLeftArm$/),lf:f(/mixamorigLeftForeArm$/),lh:f(/mixamorigLeftHand$/),
    hips:f(/mixamorigHips$/),sp:f(/mixamorigSpine$/),sp1:f(/mixamorigSpine1$/),head:m.head}; }
  const B=h.gb; if (!B.ra||!B.hips) return;
  const ry=h.root.rotation.y, fwd=new V3(Math.sin(ry),0,Math.cos(ry)), side=new V3(Math.cos(ry),0,-Math.sin(ry));
  rotWorld(B.sp,side,-0.12); rotWorld(B.sp1,side,-0.06); if (B.head) rotWorld(B.head,side,-0.08);   // stand tall, chin up
  m.sc.updateMatrixWorld(true);
  const hp=B.hips.getWorldPosition(new V3()), base=hp.clone().addScaledVector(fwd,0.2).add(new V3(0,-0.02,0));
  for (const [a,f,hand,sg] of [[B.ra,B.rf,B.rh,1],[B.la,B.lf,B.lh,-1]]){ if (!a||!f||!hand) continue;
    const sh=a.getWorldPosition(new V3()); const off=Math.sign((sh.x-hp.x)*side.x+(sh.z-hp.z)*side.z)||sg;
    const T=base.clone().addScaledVector(side,off*0.04);
    const el=sh.clone().add(new V3(0,-0.29,0)).addScaledVector(side,off*0.07).addScaledVector(fwd,0.02);
    aimBone(a,f,el,1); aimBone(f,hand,T,1); }
}
function setThugAnim(h,name,fade=0.15){ const m=h.m; if(!m) return; const a=m.acts[name]; if(!a) return;
  for (const k in m.acts){ const b=m.acts[k]; if (b!==a && b.isRunning()) b.fadeOut(fade); }
  a.reset(); a.setEffectiveWeight(1); a.fadeIn(fade); a.play(); m.cur=name; }
function hpUI(){ $('#hpBar').style.width=F.hp+'%'; $('#hp').classList.toggle('low',F.hp<35);
  const tg=thugs.filter(h=>h.st!=='down').sort((a,b)=>a.root.position.distanceTo(player.position)-b.root.position.distanceTo(player.position))[0];
  $('#ehp').style.opacity=(F.started&&tg&&!F.won)?1:0; if (tg){ $('#ehpN').textContent=tg.name; $('#ehpBar').style.width=(tg.hp/tg.maxHp*100)+'%'; } }

function startFight(){
  if (F.started) return; F.started=true;
  say([{who:'thug',t:'Стоп. VIP закрыт. Риддик сегодня не принимает новеньких.'},{who:'me',t:'Он меня ждёт.'},{who:'thug',t:'Тогда пройди через нас.'}],
      ()=>{ thugs.forEach(h=>{ if(h.st!=='down'){ h.st='fight'; h.cd=rnd(0.5,1.2); setThugAnim(h,'idle',0.3); } }); $('#hp').style.opacity=1; hpUI();
        toast('Драка!', TOUCH?'«Удар» — кулаки, «Ногой» — в грудину, лицо или пах, «Уклон» — увернуться. Удары копят адреналин.':(F.bottle?'Бутылка в руке: подойди вплотную и кликни. R — ногой.':'Клик — кулаки, R — ногой (в грудину, лицо, пах), правая кнопка — уклон. Удары копят адреналин.')); toastTimer=6; updObj(); });
}
function playerDodge(){
  if (S.phase!=='play' || S.dlg || F.dodgeCd>0 || F.stun>0 || !player) return;
  // dash where the stick points, else straight back from the nearest thug, else backwards
  let ix=0, iz=0; if (keys.KeyW||keys.ArrowUp) iz+=1; if (keys.KeyS||keys.ArrowDown) iz-=1; if (keys.KeyA||keys.ArrowLeft) ix-=1; if (keys.KeyD||keys.ArrowRight) ix+=1; if (joy.id!==null){ ix+=joy.x; iz-=joy.y; }
  const fwd=new V3(-Math.sin(camYaw),0,-Math.cos(camYaw)), right=new V3(-fwd.z,0,fwd.x);
  const d=fwd.multiplyScalar(iz).add(right.multiplyScalar(ix));
  if (d.lengthSq()<0.01){ const tg=thugs.filter(h=>h.st!=='down').sort((a,b)=>a.root.position.distanceTo(player.position)-b.root.position.distanceTo(player.position))[0];
    if (tg && tg.root.position.distanceTo(player.position)<3) d.set(player.position.x-tg.root.position.x,0,player.position.z-tg.root.position.z); else d.set(-Math.sin(player.rotation.y),0,-Math.cos(player.rotation.y)); }
  F.dodgeDir.copy(d.normalize()); F.dodge=0.3; F.dodgeCd=0.7; sfx('swing'); if (F.started&&!F.won) adrAdd(4);
  // perfect dodge: a thug is mid-swing and about to land -> slow motion and an opening to counter
  const sw=thugs.find(h=>h.st==='punch' && !h.dealt && h.t>0.12 && h.root.position.distanceTo(player.position)<2.0);
  if (sw){ adrAdd(16); sw.open=1.6; sw.cd=Math.max(sw.cd,1.8); F.slowT=0.75; F.slowTs=0.28; F.dodgeCd=0.35; flash(0.18); bigText('КОНТРУДАР!','Бей сейчас — урон ×2',1.1); sfx('heavy');
    if (!F.counterTold){ F.counterTold=true; } }
}
// Lana 17.12: «удары плоские» — a real boxing chain with weight: lead jab, rear cross, lead hook, rear uppercut, spinning elbow to finish
// [kind, duration, hit moment (fraction), damage, knockback m, label]
const COMBO=[['jab',0.3,0.42,1,0.16,''],['cross',0.36,0.46,1,0.26,'КРОСС'],['hook',0.44,0.52,2,0.45,'ХУК'],['upper',0.46,0.52,2,0.38,'АППЕРКОТ'],['elbow',0.54,0.55,3,0.75,'ЛОКТЕМ!']];
const PUNCH=Object.fromEntries(COMBO.map(c=>[c[0],{dur:c[1],hit:c[2],dmg:c[3],kb:c[4],tag:c[5]}]));
// kick: the zone picks itself — groin if he is winding up a punch (interrupts it), face if he is staggered, else the sternum (big shove)
// real mocap kicks on her own rig (Meshy library): Spartan front kick to the sternum, roundhouse to the head, straight kick low
const KICK={acts:{},cur:null,w:0,from:0,to:0,hitK:0.48};
const KCUT={chest:{from:0.2,to:1.3,hit:0.6,ts:1.3}, face:{from:0.78,to:2.0,hit:1.47,ts:1.4}, groin:{clip:'chest',from:0.2,to:0.5,hit:0.5,ts:1.5,rev:true}};   // groin = a snap: the front kick chambered and cut at hip height, then pulled straight back   // times from the foot-height curve of each clip
function kickTick(dt){ const a=KICK.cur; if (!a) return;
  if (KICK.rev && !KICK.back && a.time>=KICK.to-0.001){ KICK.back=true; a.timeScale=-Math.abs(a.timeScale); }
  const span=KICK.to-KICK.from, el=KICK.rev?(KICK.back?1-(a.time-KICK.from)/span*0.5:(a.time-KICK.from)/span*0.5):(a.time-KICK.from)/span, win=Math.min(1,el/0.12,(1-el)/0.16);
  KICK.w=THREE.MathUtils.clamp(win,0,1); a.setEffectiveWeight(KICK.w);
  if ((!KICK.rev && a.time>=KICK.to-0.001) || (KICK.back && a.time<=KICK.from+0.001) || F.atkKind!=='kick'){ a.stop(); a.setEffectiveWeight(0); KICK.cur=null; KICK.w=0; } }
function playerKick(){
  if (S.phase!=='play' || S.dlg || F.stun>0 || !player || F.atk>0) return;
  const tg=thugs.filter(h=>h.st!=='down'&&h.root.position.distanceTo(player.position)<2.4).sort((a,b)=>a.root.position.distanceTo(player.position)-b.root.position.distanceTo(player.position))[0];
  F.kickZone = tg&&tg.st==='punch' ? 'groin' : (tg&&tg.st==='hit' ? 'face' : (['chest','face','chest','groin'][F.kz++%4]));
  F.atk=0.52; F.atkDur=0.52; F.atkKind='kick'; F.combo=-1; F.queued=0; F.hitDone=false; sfx('swing'); playV('whoosh',0.5);
  { const c=KCUT[F.kickZone], a=c&&KICK.acts[c.clip||F.kickZone]; if (a&&c){ KICK.rev=!!c.rev; KICK.back=false; if (KICK.cur&&KICK.cur!==a){ KICK.cur.stop(); KICK.cur.setEffectiveWeight(0); }
      a.reset(); a.timeScale=c.ts; a.play(); a.time=c.from; KICK.cur=a; KICK.from=c.from; KICK.to=c.to; KICK.w=0; a.setEffectiveWeight(0);
      F.atk=F.atkDur=(c.to-c.from)/c.ts*(c.rev?2:1); KICK.hitK=c.rev?0.5:(c.hit-c.from)/(c.to-c.from); } else KICK.hitK=0.48; }
  if (tg) player.rotation.y=Math.atan2(tg.root.position.x-player.position.x, tg.root.position.z-player.position.z);
  kbFlash('kick'); }
function playerAttack(){
  if (S.phase!=='play' || S.dlg || F.stun>0 || !player) return;
  if (F.atk>0){ if (!F.bottle && F.atkKind!=='bottle' && F.combo+F.queued<COMBO.length-1 && 1-F.atk/F.atkDur>0.25) F.queued++; return; }
  startAttack();
}
function startAttack(){
  F.queued=Math.max(0,F.queued-1);
  if (F.bottle){ F.atk=0.55; F.atkKind='bottle'; F.combo=-1; }
  else { F.combo=(F.comboWin>0&&F.combo>=0&&F.combo<COMBO.length-1)?F.combo+1:0; const c=COMBO[F.combo]; F.atk=c[1]; F.atkKind=c[0]; F.lungeS=0; if (F.combo>=2) playV('whoosh',0.35); }
  F.atkDur=F.atk; F.hitDone=false; sfx('swing');
  // snap toward the nearest standing thug in front
  const tg=thugs.filter(h=>h.st!=='down'&&h.root.position.distanceTo(player.position)<2.2).sort((a,b)=>a.root.position.distanceTo(player.position)-b.root.position.distanceTo(player.position))[0];
  if (tg){ player.rotation.y=Math.atan2(tg.root.position.x-player.position.x, tg.root.position.z-player.position.z); }
}
function resolvePlayerHit(){
  const fx=Math.sin(player.rotation.y), fz=Math.cos(player.rotation.y);
  let best=null, bd=9;
  for (const h of thugs){ if (h.st==='down') continue; const dx=h.root.position.x-player.position.x, dz=h.root.position.z-player.position.z, d=Math.hypot(dx,dz);
    if (d<(F.atkKind==='kick'?1.7:1.35) && (dx*fx+dz*fz)/d>0.45 && d<bd){ bd=d; best=h; } }
  if (!best){ return; }
  if (!F.started) startFight();
  const PU=PUNCH[F.atkKind], bottle=F.atkKind==='bottle', hook=!!PU&&PU.dmg>=2, counter=best.open>0, kick=F.atkKind==='kick', zone=kick?F.kickZone:'';
  // fists can be blocked; a kick, the bottle or a counter goes through
  if (!kick && !bottle && !counter && best.st==='fight' && F.adrT<=0 && Math.random()<0.3){
    sfx('punch'); F.shake=0.25; comboUI('БЛОК'); best.cd=Math.min(best.cd,0.45); adrAdd(3);
    if (!F.blockTold){ F.blockTold=true; toast('Он закрылся', TOUCH?'Кулаки он держит. «Ногой» пробивает блок.':'Кулаки он держит. R — удар ногой, пробивает блок.'); toastTimer=4; }
    return; }
  let dmg=bottle?99:(PU?PU.dmg:1); if (kick) dmg=zone==='face'?3:2; if (counter) dmg*=2; if (F.adrT>0) dmg*=2;
  { const hy=kick?(zone==='face'?1.62:zone==='groin'?0.92:1.3):(Math.random()<0.7?1.6:1.3), hp=best.root.position.clone(); hp.y=hy;
    const dir=new V3(best.root.position.x-player.position.x,0,best.root.position.z-player.position.z).normalize(); hp.addScaledVector(dir,-0.12);
    bleed(hp,dir,bottle?60:(kick&&zone==='face'?48:(hook||counter?32:(kick?22:16))),zone==='groin'?0.5:1.15); best.drip=2.5; }
  adrAdd(kick?12:(hook||counter?15:9));
  if (kick){ comboUI(zone==='face'?'В ЛИЦО':(zone==='groin'?'В ПАХ':'В ГРУДИНУ')); if (zone==='groin'){ crowdOoh(1.7); playV('gasp',0.5); } }
  best.hp-=dmg; F.shake=bottle?1:(hook||counter?0.85:0.45); sfx(bottle?'glass':'punch'); if (hook||counter) sfx('heavy');
  F.chain++; F.chainT=1.6; comboUI(counter?'КОНТРУДАР':(PU?PU.tag:''));
  if (PU||counter){ F.hs=PU&&PU.dmg>=3?0.13:(hook||counter?0.09:0.055); if (F.slowT<=F.hs){ F.slowT=F.hs; F.slowTs=0.06; } impactBurst(best,F.atkKind); if (PU&&PU.dmg>=3){ flash(0.22); crowdOoh(1.3); } }   // hit-stop: the world freezes for a beat on contact
  if (counter){ best.open=0; flash(0.35); F.slowT=0.22; F.slowTs=0.35; }
  crowdOoh(hook||counter||bottle?1:0.5);
  if (bottle){ F.bottle=false; bottleInHand.visible=false; shatter(best.root.position.x,1.75,best.root.position.z); }
  // knock him back a little
  const dx=best.root.position.x-player.position.x, dz=best.root.position.z-player.position.z, d=Math.hypot(dx,dz)||1;
  const kbk=kick?(zone==='chest'?0.95:(zone==='face'?0.5:0.15)):(PU?Math.max(PU.kb,counter?0.45:0):(hook||counter?0.45:0.18)); best.root.position.x+=dx/d*kbk; best.root.position.z+=dz/d*kbk; collide(best.root.position,0.3);
  if (best.hp<=0){ best.st='down'; best.t=0; safeFall(best); setThugAnim(best,'knockout',0.1); buzz([20,30,60]); playV('bodyfall',0.9,0.7); bloodPool(best);
    const last=thugs.every(h=>h.st==='down');
    if (last && !F.ambush && F.wave<2){ F.wave=2; F.slowT=0.45; F.slowTs=0.3; flash(0.25); cineKO(best); bigText('НОКАУТ','Из коридора бегут ещё двое',1.4); crowdOoh(1.4); setTimeout(()=>spawnWave(2),1300); }
    else if (last){ finisherCam(best); if (F.ambush){ $('#bigT small')&&($('#bigT small').textContent='Люди крысы лежат'); setTimeout(endAmbush,1900); } else setTimeout(winFight,1900); }
    else { F.slowT=0.45; F.slowTs=0.3; flash(0.25); bigText('НОКАУТ'); crowdOoh(1.4); cineKO(best); } }
  else { best.st='hit';
    if (kick){ best.t=zone==='groin'?-1.5:(zone==='chest'?-0.7:-0.5); setThugAnim(best, zone==='face'?'headhit':'stomachhit',0.06); best.cd=rnd(1.0,1.6)+(zone==='groin'?1.2:0.4); best.bend=zone==='groin'?2.2:0; }
    else { best.t=hook||counter?-0.35:0; setThugAnim(best, hook||counter?'headhit':(Math.random()<0.55?'headhit':'stomachhit'),0.08); best.cd=rnd(0.9,1.6)+(hook||counter?0.6:0); } }
  hpUI();
}
// ---------- bodies ----------
// Lana 17.12: «охранники после битвы должны натурально лежать, а потом их утаскивают в туалет или они исчезают».
// 1) the knockout clip (another rig's hip height) leaves the body hovering ~10 cm: once it ends, lower the root until the lowest bone rests on the floor.
// 2) a body is carried off the moment the camera looks away (after 6 s), leaving a smeared blood trail toward the WC corridor;
//    if she keeps staring at it, it fades out after 25 s, like in other games.
const BODY_BONES=[[/mixamorigHips$/,0.13],[/mixamorigSpine2$/,0.12],[/mixamorigHead$/,0.09],[/mixamorigLeftLeg$/,0.07],[/mixamorigRightLeg$/,0.07],[/mixamorigLeftFoot$/,0.06],[/mixamorigRightFoot$/,0.06],[/mixamorigLeftHand$/,0.04],[/mixamorigRightHand$/,0.04]];
const WC_DOOR=new V3(5.75,0,-4.6), _frus=new THREE.Frustum(), _pm=new THREE.Matrix4(), _bs=new THREE.Sphere();
function bodyReset(h){ h.root.position.y=0; h.sunk=false; h.gone=false; h.fade=0; if (h.fadeMats){ h.fadeMats.forEach(([o,m])=>{ o.material=m; }); h.fadeMats=null; } }
function bodyTick(h,dt){ const m=h.m, a=m&&m.acts.knockout; if (!a) return;
  const done=a.time>=a.getClip().duration-0.02 || !a.isRunning();
  if (done && !h.sunk){   // settle: measure once, ease down over ~0.25 s
    if (!h.bb){ h.bb=BODY_BONES.map(([re,r])=>[findBone(m.sc,re),r]).filter(b=>b[0]); }
    if (h.sinkTo===undefined){ m.sc.updateMatrixWorld(true); let lift=99; for (const [b,r] of h.bb){ lift=Math.min(lift,b.getWorldPosition(tmpV).y-r); } h.sinkTo=-THREE.MathUtils.clamp(lift,0,0.3); }
    h.root.position.y=Math.max(h.sinkTo,h.root.position.y-dt*0.5); if (h.root.position.y<=h.sinkTo+1e-4){ h.sunk=true; h.sinkTo=undefined; } }
  if (h.t<6 || F.fin>0 || h.gone) return;
  const hp=h.bb&&h.bb[0]?h.bb[0][0].getWorldPosition(new V3()):h.root.position.clone();
  camera.updateMatrixWorld(); _pm.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse); _frus.setFromProjectionMatrix(_pm);
  const seen=_frus.intersectsSphere(_bs.set(hp,1.1)) && hp.distanceTo(camera.position)<26;
  if (!seen && !h.fade){ dragTrail(hp); bodyGone(h); return; }
  if (seen && h.t>25 && !h.fade) h.fade=0.0001;
  if (h.fade){ if (!h.fadeMats){ h.fadeMats=[]; m.sc.traverse(o=>{ if (o.isMesh && o.material){ const om=o.material; h.fadeMats.push([o,om]); o.material=Array.isArray(om)?om.map(x=>{ const c=x.clone(); c.transparent=true; c.depthWrite=false; return c; }):Object.assign(om.clone(),{transparent:true,depthWrite:false}); } }); }
    h.fade=Math.min(1,h.fade+dt/1.6); const op=1-h.fade; for (const [o] of h.fadeMats){ (Array.isArray(o.material)?o.material:[o.material]).forEach(x=>{ x.opacity=op; }); }
    h.root.position.y=(h.sunkY??(h.sunkY=h.root.position.y))-h.fade*0.06;
    if (h.fade>=1) bodyGone(h); } }
function bodyGone(h){ h.gone=true; h.root.visible=false; h.root.position.y=0; h.sunkY=undefined; if (h.fadeMats){ h.fadeMats.forEach(([o,m])=>{ o.material=m; }); h.fadeMats=null; } h.fade=0; }
// someone dragged him to the toilets: a smeared streak from where he lay toward the WC corridor, thinning out
function dragTrail(from){ const dx=WC_DOOR.x-from.x, dz=WC_DOOR.z-from.z, L=Math.hypot(dx,dz); if (L<0.5) return; const ang=Math.atan2(dx,dz), n=Math.min(14,Math.ceil(Math.min(L,4.5)/0.32));
  for (let i=0;i<n;i++){ const k=i/n, x=from.x+dx/L*i*0.32+rnd(-0.05,0.05), z=from.z+dz/L*i*0.32+rnd(-0.05,0.05); splat(x,z,0.06*(1-k*0.6));
    const dc=BLOOD.decals[BLOOD.decals.length-1]; dc.scale.set(0.05*(1-k*0.6)+0.02,0.17*(1-k*0.4),1); dc.rotation.z=ang+rnd(-0.12,0.12); dc.grow=0; } }
function winFight(){ F.won=true; setTimeout(saveGame,50); playS('m_win',0.8); F.gate.forEach(c=>c.off=true); $('#hp').style.opacity=0; $('#ehp').style.opacity=0; F.hp=100;
  toast('Путь к Риддику открыт','Риддик видел всё. Он поднимается.'); updObj(); setTimeout(()=>{ DON.goal=0; },600); }
// pick the facing so the backward knockout fall lands on open floor (the clip drops the body ~1.7 m behind the hips)
function blockedAt(x,z,r){ for (const c of cols){ if (c.off) continue; if (x>c.x1-r && x<c.x2+r && z>c.z1-r && z<c.z2+r) return true; } return false; }
function safeFall(h){ const p=h.root.position, ry0=h.root.rotation.y; let best=ry0, bs=-99;
  // the knockout clip throws the body back and to its left: hips end ~(−0.9,−1.15) and the head ~(−1.4,−1.5) from the feet, in the thug's own frame
  const LX=-0.68, LZ=-0.73, at=(ry,d)=>[p.x+(LX*Math.cos(ry)+LZ*Math.sin(ry))*d, p.z+(-LX*Math.sin(ry)+LZ*Math.cos(ry))*d];
  for (const o of [0,0.4,-0.4,0.8,-0.8,1.2,-1.2,1.6,-1.6,2.1,-2.1,2.6,-2.6,Math.PI]){ const ry=ry0+o; let free=0;
    for (const dd of [0.3,0.6,0.9,1.2,1.5,1.8,2.1]){ const [x,z]=at(ry,dd); if (!blockedAt(x,z,0.18)) free++; else break; }
    for (const q of thugs) if (q!==h && q.st==='down' && q.root.visible && q.fallA){ const [ax,az,bx,bz]=q.fallA;   // keep off a body already on the floor
      for (const dd of [0,0.5,1.0,1.5,2.0]){ const [x,z]=at(ry,dd); const vx=bx-ax, vz=bz-az, t=THREE.MathUtils.clamp(((x-ax)*vx+(z-az)*vz)/(vx*vx+vz*vz),0,1); if (Math.hypot(x-ax-vx*t,z-az-vz*t)<0.6){ free-=4; break; } } }
    free-=Math.abs(o)*0.15;   // prefer the natural direction of the blow
    if (free>bs){ bs=free; best=ry; } }
  h.root.rotation.y=best; const [fx,fz]=at(best,1.3), [ex,ez]=at(best,2.0); h.fallX=fx; h.fallZ=fz; h.fallA=[p.x,p.z,ex,ez]; }
function spawnWave(w){ const L=thugs.filter(h=>h.wave===w); L.forEach((h,i)=>{ bodyReset(h); h.root.visible=true; h.hp=h.maxHp; h.st='fight'; h.cd=rnd(1.0,1.6); h.open=0; h.path=null; h.pt=0;
    h.root.position.copy(h.from).add(h.from.z<-4&&h.from.x>5&&h.from.x<6.2?new V3(0,0,-0.85*i):new V3((i-(L.length-1)/2)*0.75,0,0)); collide(h.root.position,0.3); setThugAnim(h,'walk',0.1); });
  sfx('heavy'); playS('sfx_alert',0.6); hpUI(); }
function startAmbush(){ if (F.ambush || XS.amb) return; F.ambush=true; F.won=false; F.started=true; F.hp=100; F.wave=3;
  thugs.filter(h=>h.wave===3).forEach(h=>{ bodyReset(h); h.root.visible=true; h.hp=h.maxHp; h.st='guard'; h.root.position.copy(h.home); setThugAnim(h,'idle',0.1); });
  say([{who:'thug',t:'Эй, сыщица. Крыса передаёт привет.'},{who:'thug',t:'Ты слишком много раскопала. Риддик тебя не дождётся.'},{who:'me',t:'Трое на одну? Лестно.'}],()=>{
    spawnWave(3); $('#hp').style.opacity=1; hpUI(); toast('Засада у выхода',(TOUCH?'Трое людей крысы. «Ногой» пробивает блок, «Уклон» — отскок, адреналин копится от ударов.':'Трое людей крысы. Ногой — R, уклон — пробел, адреналин копится от ударов.')); toastTimer=5; updObj(); }); }
function endAmbush(){ F.ambush=false; F.won=true; F.started=false; XS.amb=true; saveXS(); F.hp=100; playS('m_win',0.8); $('#hp').style.opacity=0; $('#ehp').style.opacity=0;
  respect(1500,'ЗАСАДА'); toast('Отбилась','Крыса испугалась. Теперь — к Риддику, назови имя.'); updObj(); saveGame(); }
// ---------- blood ----------
// an irregular splat with satellite drops, so pools read as blood and not as discs
const BLOOD_TEX=(()=>{ const c=document.createElement('canvas'); c.width=c.height=256; const g=c.getContext('2d'); g.fillStyle='#fff';
  const blob=(x,y,r,n)=>{ g.beginPath(); for (let i=0;i<=n;i++){ const a=i/n*Math.PI*2, rr=r*(0.78+0.22*Math.sin(a*3+r)*Math.cos(a*5)+Math.random()*0.12); g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr); } g.fill(); };
  blob(128,128,74,48); for (let i=0;i<9;i++){ const a=Math.random()*6.3, d=78+Math.random()*34; blob(128+Math.cos(a)*d,128+Math.sin(a)*d,5+Math.random()*9,14); }
  for (let i=0;i<5;i++){ const a=Math.random()*6.3; g.save(); g.translate(128,128); g.rotate(a); g.fillRect(60,-4,40+Math.random()*25,8); g.restore(); }
  return new THREE.CanvasTexture(c); })();
const BLOOD={drops:[],decals:[],geo:new THREE.SphereGeometry(0.016,6,4),dgeo:new THREE.PlaneGeometry(2,2),
  mat:new THREE.MeshStandardMaterial({color:0x5a0008,roughness:0.25,emissive:0x160002}),
  dmat:new THREE.MeshStandardMaterial({color:0x420006,roughness:0.1,metalness:0.1,alphaMap:BLOOD_TEX,alphaTest:0.4,polygonOffset:true,polygonOffsetFactor:-2,transparent:true,opacity:0.95,depthWrite:false})};
function bleed(p,dir,n,k=1){ for (let i=0;i<n;i++){ let d=BLOOD.drops.find(x=>!x.on); if (!d){ if (BLOOD.drops.length>420) continue; d={m:new THREE.Mesh(BLOOD.geo,BLOOD.mat),v:new V3()}; scene.add(d.m); BLOOD.drops.push(d); }
    d.on=true; d.m.visible=true; d.m.position.copy(p).add(new V3(rnd(-0.06,0.06),rnd(-0.06,0.06),rnd(-0.06,0.06)));
    d.v.copy(dir).multiplyScalar(rnd(0.8,2.8)*k).add(new V3(rnd(-0.9,0.9),rnd(0.3,2.2)*k,rnd(-0.9,0.9))); d.m.scale.setScalar(rnd(0.6,1.6)); } }
function splat(x,z,r,y=0){ let dc; if (BLOOD.decals.length<220){ dc=new THREE.Mesh(BLOOD.dgeo,BLOOD.dmat); dc.rotation.x=-Math.PI/2; dc.receiveShadow=true; scene.add(dc); BLOOD.decals.push(dc); } else { dc=BLOOD.decals.shift(); BLOOD.decals.push(dc); }
  dc.position.set(x,y+0.004+Math.random()*0.002,z); dc.scale.set(r*rnd(0.7,1.3),r*rnd(0.7,1.3),1); dc.rotation.z=Math.random()*6.3; dc.grow=0; }
function bloodPool(h){ const p=h.root.position, ry=h.root.rotation.y; const hx=h.fallA?h.fallA[0]+(h.fallA[2]-h.fallA[0])*0.75:p.x-Math.sin(ry)*0.9, hz=h.fallA?h.fallA[1]+(h.fallA[3]-h.fallA[1])*0.75:p.z-Math.cos(ry)*0.9;   // under the head
  setTimeout(()=>{ splat(hx,hz,0.05); BLOOD.decals[BLOOD.decals.length-1].grow=0.42; splat(hx+rnd(-0.3,0.3),hz+rnd(-0.3,0.3),0.03); BLOOD.decals[BLOOD.decals.length-1].grow=0.18; },700); }
function updBlood(dt){ for (const d of BLOOD.drops){ if (!d.on) continue; d.v.y-=9.8*dt; d.m.position.addScaledVector(d.v,dt);
    { const q=d.m.position, ex=(q.x-PK_T.x)/1.2, ez=(q.z-PK_T.z)/0.76; if (q.y<=0.775 && q.y>0.7 && d.v.y<0 && ex*ex+ez*ez<1){ d.on=false; d.m.visible=false; splat(q.x,q.z,rnd(0.03,0.09),0.772); continue; } }   // drops land on the poker felt
    if (d.m.position.y<=0.01){ d.on=false; d.m.visible=false; if (Math.random()<0.85) splat(d.m.position.x,d.m.position.z,rnd(0.03,0.11)); } }
  for (const dc of BLOOD.decals) if (dc.grow>dc.scale.x){ const s=Math.min(dc.grow,dc.scale.x+dt*0.09); dc.scale.set(s,s*0.8,1); } }
function bloodScreen(a){ const el=$('#bloodfx'); if (!el) return; el.style.transition='none'; el.style.opacity=Math.min(1,a); el.style.backgroundPosition=`${rnd(0,30)|0}% ${rnd(0,30)|0}%`; requestAnimationFrame(()=>{ el.style.transition='opacity 1.6s ease-out'; el.style.opacity=0; }); }
// ---------- adrenaline ----------
function adrAdd(v){ if (F.adrT>0) return; F.adr=Math.min(100,F.adr+v); if (F.adr>=100) adrStart(); adrUI(); }
function adrStart(){ F.adrT=7; F.adr=100; document.body.classList.add('adr'); bigText('АДРЕНАЛИН','Удары ×2 · мир замедлился',1.4); sfx('heavy'); playS('sfx_heart',0.8); flash(0.3); buzz([30,40,30]); }
function adrTick(dt){ if (F.adrT>0){ F.adrT-=dt; F.adr=Math.max(0,100*F.adrT/7); if (F.adrT<=0){ F.adrT=0; F.adr=0; document.body.classList.remove('adr'); } adrUI(); } }
function adrUI(){ const b=$('#adrBar'); if (b) b.style.width=F.adr+'%'; $('#hp')&&$('#hp').classList.toggle('adrOn',F.adrT>0); }
function playerHurt(dmg,from){
  buzz(45); F.hp=Math.max(0,F.hp-dmg*(F.adrT>0?0.5:1)); F.hurt=0.9; F.shake=0.8; F.stun=0.32; sfx('punch'); hpUI(); adrAdd(10); bloodScreen(0.45+dmg/40);
  { const hp=player.position.clone(); hp.y=1.55; bleed(hp,new V3(player.position.x-from.x,0,player.position.z-from.z).normalize(),5,0.8); }
  if (F.hp<=0 && F.ambush){ F.stun=1.2; F.hp=60; hpUI(); bigText('ВСТАВАЙ','Ещё не всё',1.2); thugs.forEach(h=>{ if (h.st!=='down'){ h.cd=2.5; } }); return; } F.chain=0; F.combo=-1; F.queued=0; comboUI(''); crowdOoh(0.6);
  const dx=player.position.x-from.x, dz=player.position.z-from.z, d=Math.hypot(dx,dz)||1; F.kb=0.22; F.kbDir.set(dx/d,0,dz/d);
  if (F.hp<=0){ F.stun=99; setTimeout(()=>say([{who:'thug',t:'Я же сказал. Иди проспись у бара. Ещё раз сунешься — вынесем.'}],()=>{
      F.hp=100; F.stun=0; F.started=false; player.position.set(-6.5,0,1.5);
      thugs.forEach(h=>{ if(h.st!=='down'){ h.hp=Math.min(h.maxHp,h.hp+2); h.st='guard'; h.root.position.copy(h.home); setThugAnim(h,h.m&&h.m.acts.guard?'guard':'idle'); } });
      $('#hp').style.opacity=0; $('#ehp').style.opacity=0; hpUI(); toast('Тебя вышвырнули','Подлечись и вернись. Бутылка в руке решает многое.'); }),500); }
}
function updFight(dt,t){
  if (!player) return;
  updBlood(dt); adrTick(dt);
  if (S.solved && !XS.amb && !F.ambush && S.phase==='play' && !S.dlg && !S.board){ F.ambT+=dt; if (F.ambT>3 && player.position.z>-6) startAmbush(); }
  const dtReal=dt; if (F.adrT>0) dt*=0.55;
  if (F.stun>0 && F.stun<50) F.stun-=dt;
  // wind-up warning: any thug about to land a punch on her
  const tele=thugs.some(h=>h.st==='punch' && !h.dealt && h.root.position.distanceTo(player.position)<1.8);
  $('#tele').style.opacity=tele?1:0; kbUpdate(tele);
  // first approach to the VIP line: say how this fight works before it starts
  if (S.phase==='play' && !F.hint && !F.started && !F.won && !S.dlg && player.position.distanceTo(tmpV.set(8.2,0,-3.4))<5.6){ F.hint=true;
    toast('Вход в VIP держат двое', TOUCH?'Сначала возьми бутылку с красной бочки у танцпола («Действие»). «Удар» — бить, «Уклон» — увернуться.':'Сначала возьми бутылку с красной бочки у танцпола (E). Клик — удар, правая кнопка — уклон. Подсказки внизу экрана.'); toastTimer=6; }
  // trigger: walking up to the VIP rope line
  if (S.phase==='play' && !F.started && !F.won && !S.dlg && player.position.distanceTo(tmpV.set(8.2,0,-3.4))<2.6) startFight();
  for (const h of thugs){
    const m=h.m; if (!m) continue; m.mixer.update(dt); h.t+=dt;
    const p=h.root.position, dx=player.position.x-p.x, dz=player.position.z-p.z, d=Math.hypot(dx,dz);
    const face=(k)=>{ let a=Math.atan2(dx,dz)-h.root.rotation.y; a=Math.atan2(Math.sin(a),Math.cos(a)); h.root.rotation.y+=a*Math.min(1,dt*k); };
    if (h.drip>0 && h.st!=='down'){ h.drip-=dt; if (Math.random()<dt*7){ const q=p.clone(); q.y=1.5; bleed(q,new V3(0,-1,0),2,0.2); } }
    if (h.st==='down'){ if (h.root.visible) bodyTick(h,dt); continue; }
    if (h.st==='guard'){ face(1.5); guardPose(h,m); continue; }
    if (h.st==='hit'){ if (h.bend>0){ h.bend-=dt; const k=Math.min(1,h.bend*1.5); if (!h.gb) guardPose(h,m); const B=h.gb; if (B&&B.sp){ const ry=h.root.rotation.y, sd=new V3(Math.cos(ry),0,-Math.sin(ry)); rotWorld(B.sp,sd,0.55*k); rotWorld(B.sp1,sd,0.35*k); } }
      if (h.t>0.75){ h.st='fight'; h.bend=0; setThugAnim(h,'idle',0.2); } continue; }
    if (S.dlg || F.hp<=0) continue;
    face(5);
    if (h.st==='fight'){
      // keep apart from the other thug, close in on her
      const other=thugs.find(o=>o!==h&&o.st!=='down');
      if (d>1.0){ let tx=player.position.x, tz=player.position.z; const g=navGrid();
        if (!losClear(g,p,player.position)){ h.pt=(h.pt||0)-dt; if (h.pt<=0 || !h.path || !h.path.length){ h.pt=0.35; h.path=aStar(p,player.position); h.path.shift(); }
          while (h.path && h.path.length>1 && Math.hypot(h.path[0].x-p.x,h.path[0].z-p.z)<0.3) h.path.shift();
          if (h.path && h.path.length){ tx=h.path[0].x; tz=h.path[0].z; } } else h.path=null;
        const ex=tx-p.x, ez=tz-p.z, el=Math.hypot(ex,ez)||1, sp=d>1.7?2.8:1.3;
        p.x+=ex/el*sp*dt; p.z+=ez/el*sp*dt; if (h.path){ const a0=Math.atan2(ex,ez)-h.root.rotation.y; h.root.rotation.y+=Math.atan2(Math.sin(a0),Math.cos(a0))*Math.min(1,dt*8); }
        if (m.cur!=='walk') setThugAnim(h,'walk',0.2); if (m.acts.walk) m.acts.walk.timeScale=sp>2?1.9:1; }
      else if (m.cur!=='idle') setThugAnim(h,'idle',0.2);
      if (other){ const ox=p.x-other.root.position.x, oz=p.z-other.root.position.z, od=Math.hypot(ox,oz); if (od<0.9&&od>0){ p.x+=ox/od*(0.9-od)*0.5; p.z+=oz/od*(0.9-od)*0.5; } }
      collide(p,0.3);
      h.cd-=dt; if (d<1.25 && h.cd<=0){ h.st='punch'; h.t=0; h.dealt=false; setThugAnim(h,'punch',0.1); }
    } else if (h.st==='punch'){
      if (!h.dealt && h.t>0.42){ h.dealt=true;
        if (d<1.4 && F.dodge<=0) playerHurt(h.dmg,p);
        else { sfx('swing'); if (d<2.2 && !F.firstDodge){ F.firstDodge=true; toast('Уклонилась!',(TOUCH?'Теперь сразу бей в ответ: «Удар».':'Теперь сразу бей в ответ: клик или F.')); } } }
      if (h.t>1.0){ h.st='fight'; h.cd=rnd(1.3,2.4); setThugAnim(h,'idle',0.2); }
    }
  }
  dt=dtReal;
  if (F.atk>0){ if (F.hs>0) F.hs-=dt; else F.atk-=dt; const k=1-F.atk/F.atkDur, hk=F.atkKind==='bottle'?0.55:(PUNCH[F.atkKind]?PUNCH[F.atkKind].hit:(F.atkKind==='kick'?KICK.hitK:0.42));
    if (!F.hitDone && k>hk){ F.hitDone=true; resolvePlayerHit(); }
    if (F.atk<=0){ F.atk=0; F.comboWin=0.42; if (F.queued>0) startAttack(); } }
  if (F.comboWin>0){ F.comboWin-=dt; if (F.comboWin<=0 && F.atk<=0) F.combo=-1; }
  if (F.chainT>0){ F.chainT-=dt; if (F.chainT<=0){ F.chain=0; comboUI(''); } }
  for (const h of thugs) if (h.open>0){ h.open-=dt; }
  crowdReact(dt);
}
// ---------- fight juice: combo counter, flashes, finisher camera, the crowd ----------
function comboUI(tag){ const el=$('#combo'); if (F.chain<2 && !tag){ el.classList.remove('on'); return; }
  el.innerHTML=(F.chain>=2?`<b>×${F.chain}</b> серия`:'')+(tag?`<i>${tag}</i>`:''); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('on','pop');
  if (F.chain===2 && !F.comboTold){ F.comboTold=true; toast('Серия!',TOUCH?'Жми «Удар» быстро подряд: джеб, кросс, хук, апперкот и локоть на добивание.':'Кликай быстро подряд: джеб, кросс, хук, апперкот и локоть на добивание.'); toastTimer=4; } }
function flash(a){ const el=$('#flash'); el.style.transition='none'; el.style.opacity=a; requestAnimationFrame(()=>{ el.style.transition='opacity .45s'; el.style.opacity=0; }); }
function bigText(t,sub='',dur=0.9){ const el=$('#bigT'); el.innerHTML=t+(sub?`<small>${sub}</small>`:''); el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); clearTimeout(bigText.k); bigText.k=setTimeout(()=>el.classList.remove('on'),dur*1000); }
// the hall has only two shadow-casting lamps, so away from them she cast none (Lana 17.12): a dim key light rides above her and throws her shadow forward-left
let heroSh=null;
function updHeroShadow(){ if (!heroSh){ heroSh=new THREE.SpotLight(0xffe2c0,TOUCH?2.2:2.6,9,0.42,0.85,1.6); heroSh.castShadow=true; const m=TOUCH?512:1024; heroSh.shadow.mapSize.set(m,m); heroSh.shadow.bias=-0.0005; heroSh.shadow.radius=5; heroSh.shadow.camera.near=1; heroSh.shadow.camera.far=8; scene.add(heroSh,heroSh.target); }
  const p=player.position; heroSh.position.set(p.x+1.2,Math.min(4.2,p.y+4.2),p.z+1.6); heroSh.target.position.set(p.x,p.y,p.z); }
// ---------- cinematic cuts: freeze-frame on impact, then slow motion from a low side angle, letterbox bars (Lana 17.12 "как в крутых играх") ----------
const CINE={on:false,el:null,n:0};
function cineBars(on){ if (!CINE.el){ const d=document.createElement('div'); d.id='cineBars'; d.innerHTML='<i></i><i></i>';
    const st=document.createElement('style'); st.textContent='#cineBars{position:fixed;inset:0;pointer-events:none;z-index:6}#cineBars i{position:absolute;left:0;right:0;height:0;background:#000;transition:height .18s ease-out}#cineBars i:first-child{top:0}#cineBars i:last-child{bottom:0}#cineBars.on i{height:11vh}body.cine canvas{filter:contrast(1.18) saturate(.55) brightness(1.04)}';
    document.head.appendChild(st); document.body.appendChild(d); CINE.el=d; }
  CINE.el.classList.toggle('on',on); document.body.classList.toggle('cine',on); CINE.on=on; }
function cineEnd(){ cineBars(false); }
function cineInside(v){ return (Math.abs(v.x)<11.4&&Math.abs(v.z)<7.6) || (v.x>-11.5&&v.x<-4.8&&v.z>-12.0&&v.z<-8.3) || (v.x>-3.6&&v.x<2.6&&v.z>-12.0&&v.z<-8.3); }   // main hall, poker room, office
// a side angle on the line between two points, low and close; picks the side that stays inside the room
function cineAngle(a,b,dist,h,tY){ const mid=new V3((a.x+b.x)/2,0,(a.z+b.z)/2), ax=new V3(b.z-a.z,0,-(b.x-a.x)); if (ax.lengthSq()<1e-6) ax.set(1,0,0); ax.normalize();
  const fw=new V3(b.x-a.x,0,b.z-a.z).normalize(); let best=null;
  for (const sg of (CINE.n++%2?[1,-1]:[-1,1])){ for (const k of [1,0.75,0.55]){ const p=mid.clone().addScaledVector(ax,sg*dist*k).addScaledVector(fw,-0.35*k); p.y=h; if (cineInside(p)){ best=p; break; } } if (best) break; }
  if (!best){ const sd=new V3(fw.z,0,-fw.x); best=new V3(a.x,h+0.25,a.z).addScaledVector(fw,-1.25).addScaledVector(sd,0.45); }   // no room at the side: over her shoulder
  return {p:best,t:new V3(mid.x*0.5+b.x*0.5,tY,mid.z*0.5+b.z*0.5)}; }
function cineKO(h){ if (RM||!player||F.fin>0) return; const c=cineAngle(player.position,h.root.position,2.1,0.95,0.95); if (!c) return;
  F.finP.copy(c.p); F.finT.copy(c.t); F.fin=1.25; F.finCut=true; F.finK=1.2;
  F.slowT=0.16; F.slowTs=0.015; F.slow2T=0.9; F.slow2Ts=0.22; F.shake=Math.max(F.shake,0.5); cineBars(true); }
function cineGun(n){ if (RM||!n||!player) return; const prev=GUN.cine, v=n.root.position, c=cineAngle(player.position,v,1.7,1.35,1.15); if (!c) return;
  const g=GUN.cine={p:c.p,t:c.t,k:60}; F.slowT=0.12; F.slowTs=0.02; F.slow2T=0.5; F.slow2Ts=0.25; cineBars(true);
  GUN.cineT=0.75; GUN.cineG=g; GUN.cinePrev=prev; }
function finisherCam(h){ const p=h.root.position, q=player.position, mid=new V3((p.x+q.x)/2,0,(p.z+q.z)/2);
  const ax=new V3(p.z-q.z,0,-(p.x-q.x)).normalize(); F.finP.set(mid.x+ax.x*2.0,1.55,mid.z+ax.z*2.0); F.finT.set(mid.x*0.4+p.x*0.6,0.65,mid.z*0.4+p.z*0.6);
  F.fin=RM?0:1.7; F.finCut=!RM; F.finK=1.5; F.slowT=0.14; F.slowTs=0.015; F.slow2T=1.15; F.slow2Ts=0.22; F.shake=1; flash(0.5); if (!RM) cineBars(true); bigText('НОКАУТ','Путь к Риддику открыт',1.6); crowdOoh(2.2); }
function crowdOoh(v){ if (!AC||muted) return; if (playV(v>1.2?'gasp':'ooh',Math.min(0.9,0.3+v*0.25))) return; return; noise(0.5+v*0.35,700,0.05*v); noise(0.35+v*0.2,1500,0.035*v); }
// guests near the brawl stop, turn to watch and back off
const FIGHT_C=new V3(8.0,0,-3.0);
function crowdReact(dt){ const on=F.started&&!F.won;
  for (const n of npcs){ const p=n.root.position, dx=p.x-FIGHT_C.x, dz=p.z-FIGHT_C.z, d=Math.hypot(dx,dz);
    if (!on || d>6.5 || n===dj || n.o.walk){ continue; }
    let a=Math.atan2(-dx,-dz)-n.root.rotation.y; a=Math.atan2(Math.sin(a),Math.cos(a)); n.root.rotation.y+=a*Math.min(1,dt*3);
    if (d<4.2 && d>0){ p.x+=dx/d*0.9*dt; p.z+=dz/d*0.9*dt; collide(p,0.25); } } }
// Meshy skin fix: jacket side-panel vertices at the waist carried part of the left forearm's weight, so the panel followed the arm.
// Strip arm weights from vertices that also belong to the torso and lie on the body side of the arm axis (the sleeve itself is kept).
// jacket/torso vertices more than 7.5 cm from the arm bones but weighted to them get dragged into a flap when she moves her arm (Lana 16.12, again by the WC):
// below the shoulder cap, hand them to the spine/hips they sit on
// Meshy welded the hanging forearm/hand to the jacket side with a strip of triangles: when she raises the arm (gun, punches)
// that strip stretches into a black wedge from the armpit to the hip (Lana 16.12). Collapse every triangle below the armpit
// that joins an arm-dominant vertex to a body-dominant one; with the arm down those faces were hidden between arm and body.
function cutArmWebs(root){ let sm=null; root.traverse(o=>{ if (o.isSkinnedMesh && !sm) sm=o; }); if (!sm || !sm.geometry.index) return 0;
  const g=sm.geometry, R=g.attributes.position.array, sI=g.attributes.skinIndex, sW=g.attributes.skinWeight, bones=sm.skeleton.bones, ix=g.index.array, re=/Arm|Hand/;
  const aw=new Float32Array(R.length/3); for (let i=0;i<aw.length;i++){ const ws=[sW.getX(i),sW.getY(i),sW.getZ(i),sW.getW(i)], bs=[sI.getX(i),sI.getY(i),sI.getZ(i),sI.getW(i)]; for (let k=0;k<4;k++) if (re.test(bones[bs[k]].name)) aw[i]+=ws[k]; }
  let n=0; for (let t=0;t<ix.length;t+=3){ const a=ix[t],b=ix[t+1],c=ix[t+2], hi=Math.max(aw[a],aw[b],aw[c]), lo=Math.min(aw[a],aw[b],aw[c]);
    if (!(hi>0.6 && lo<0.2 && R[a*3+1]<1.22 && R[b*3+1]<1.22 && R[c*3+1]<1.22)) continue;
    // Lana 17.12: the sleeves came out torn. Only the long armpit-to-hip web strip goes; ordinary small sleeve/cuff faces stay whole.
    const e=Math.max(Math.hypot(R[a*3]-R[b*3],R[a*3+1]-R[b*3+1],R[a*3+2]-R[b*3+2]),Math.hypot(R[b*3]-R[c*3],R[b*3+1]-R[c*3+1],R[b*3+2]-R[c*3+2]),Math.hypot(R[a*3]-R[c*3],R[a*3+1]-R[c*3+1],R[a*3+2]-R[c*3+2]));
    if (e<0.09) continue; ix[t+1]=a; ix[t+2]=a; n++; }
  g.index.needsUpdate=true; return n; }
// Lana 17.12: «левая куртка прилита к телу» — the mesh has faces bridging sleeve and jacket side; they look fine at rest and open into a wing when the arm moves.
// Pose both arms through five test poses on the bind skeleton, and drop every face that stretches >2.5× and past 7 cm: only the bridge faces do.
function cutStretchWebs(sm,ratio=2.5,minLen=0.07){ if (!sm.geometry.index) return 0;
  const sk=sm.skeleton, bones=sk.bones, g=sm.geometry, Pa=g.attributes.position, ix=g.index.array, N=Pa.count, si=g.attributes.skinIndex.array, sw=g.attributes.skinWeight.array, M4=THREE.Matrix4;
  const Bw=sk.boneInverses.map(m=>new M4().copy(m).invert()), par=bones.map(b=>bones.indexOf(b.parent)), Bl=Bw.map((w,i)=>par[i]<0?w.clone():new M4().copy(Bw[par[i]]).invert().multiply(w));
  const order=[], seen=new Set(), visit=i=>{ if (seen.has(i)) return; if (par[i]>=0) visit(par[i]); seen.add(i); order.push(i); }; bones.forEach((_,i)=>visit(i));
  const skinAt=rot=>{ const W=[]; for (const i of order){ const l=Bl[i].clone(); const r=rot[bones[i].name]; if (r) l.multiply(new M4().makeRotationFromEuler(r)); W[i]=par[i]<0?l:new M4().copy(W[par[i]]).multiply(l); }
    const Sm=W.map((w,i)=>new M4().copy(w).multiply(sk.boneInverses[i])), out=new Float32Array(N*3), v=new V3(), acc=new V3(), t=new V3();
    for (let i=0;i<N;i++){ v.fromBufferAttribute(Pa,i); acc.set(0,0,0); for (let k=0;k<4;k++){ const w=sw[i*4+k]; if (!w) continue; acc.add(t.copy(v).applyMatrix4(Sm[si[i*4+k]]).multiplyScalar(w)); } out[i*3]=acc.x; out[i*3+1]=acc.y; out[i*3+2]=acc.z; } return out; };
  const E=(x,y,z)=>new THREE.Euler(x,y,z), rest=skinAt({}), poses=[[0,1.2],[1.3,0.3],[-0.9,0.5],[0.7,0.9],[1.5,1.2]].map(([rx,rz])=>skinAt({LeftArm:E(rx,0,rz),RightArm:E(rx,0,-rz),LeftForeArm:E(-0.9,0,0),RightForeArm:E(-0.9,0,0)}));
  const L=(A,a,b)=>Math.hypot(A[a*3]-A[b*3],A[a*3+1]-A[b*3+1],A[a*3+2]-A[b*3+2]); let n=0;
  for (let t=0;t<ix.length;t+=3){ const a=ix[t],b=ix[t+1],c=ix[t+2]; if (b===a&&c===a) continue; const r=Math.max(L(rest,a,b),L(rest,b,c),L(rest,a,c));
    for (const A of poses){ const m=Math.max(L(A,a,b),L(A,b,c),L(A,a,c)); if (m>minLen && m>r*ratio){ ix[t+1]=a; ix[t+2]=a; n++; break; } } }
  g.index.needsUpdate=true; return n; }
// Lana 17.12: a static cut left holes ("torn jacket") in the relaxed pose, while without it raised arms pulled a leather web to the hip.
// So the cut is live: candidate triangles are those that can stretch in test arm poses; each frame only the ones stretched right now are hidden.
function liveStretchWebs(sm,cand=1.7,cut=1.9,minLen=0.06){ if (!sm.geometry.index) return 0;
  const sk=sm.skeleton, bones=sk.bones, g=sm.geometry, Pa=g.attributes.position, ix=g.index.array, N=Pa.count, si=g.attributes.skinIndex.array, sw=g.attributes.skinWeight.array, M4=THREE.Matrix4;
  const Bw=sk.boneInverses.map(m=>new M4().copy(m).invert()), par=bones.map(b=>bones.indexOf(b.parent)), Bl=Bw.map((w,i)=>par[i]<0?w.clone():new M4().copy(Bw[par[i]]).invert().multiply(w));
  const order=[], seen=new Set(), visit=i=>{ if (seen.has(i)) return; if (par[i]>=0) visit(par[i]); seen.add(i); order.push(i); }; bones.forEach((_,i)=>visit(i));
  const skinAt=rot=>{ const W=[]; for (const i of order){ const l=Bl[i].clone(); const r=rot[bones[i].name]; if (r) l.multiply(new M4().makeRotationFromEuler(r)); W[i]=par[i]<0?l:new M4().copy(W[par[i]]).multiply(l); }
    const Sm=W.map((w,i)=>new M4().copy(w).multiply(sk.boneInverses[i])), out=new Float32Array(N*3), v=new V3(), acc=new V3(), t=new V3();
    for (let i=0;i<N;i++){ v.fromBufferAttribute(Pa,i); acc.set(0,0,0); for (let k=0;k<4;k++){ const w=sw[i*4+k]; if (!w) continue; acc.add(t.copy(v).applyMatrix4(Sm[si[i*4+k]]).multiplyScalar(w)); } out[i*3]=acc.x; out[i*3+1]=acc.y; out[i*3+2]=acc.z; } return out; };
  const E=(x,y,z)=>new THREE.Euler(x,y,z), rest=skinAt({});
  const poses=[[0,1.2],[1.3,0.3],[-0.9,0.5],[0.7,0.9],[1.5,1.2],[-1.4,0.2],[-1.2,0.8],[0.3,1.5],[-0.5,1.4],[1.0,0.6]].map(([rx,rz])=>skinAt({LeftArm:E(rx,0,rz),RightArm:E(rx,0,-rz),LeftForeArm:E(-0.9,0,0),RightForeArm:E(-0.9,0,0)}));
  const L=(A,a,b)=>Math.hypot(A[a*3]-A[b*3],A[a*3+1]-A[b*3+1],A[a*3+2]-A[b*3+2]); const C=[];
  for (let t=0;t<ix.length;t+=3){ const a=ix[t],b=ix[t+1],c=ix[t+2]; if (b===a&&c===a) continue; const r=[L(rest,a,b),L(rest,b,c),L(rest,a,c)];
    for (const A of poses){ const m=Math.max(L(A,a,b)/Math.max(r[0],1e-4),L(A,b,c)/Math.max(r[1],1e-4),L(A,a,c)/Math.max(r[2],1e-4)); if (m>cand && Math.max(L(A,a,b),L(A,b,c),L(A,a,c))>minLen){ C.push({t,a,b,c,r,off:false}); break; } } }
  const vs=[...new Set(C.flatMap(q=>[q.a,q.b,q.c]))], P=new Map(vs.map(i=>[i,new V3()])), d=(p,q)=>p.distanceTo(q);
  let k=0;   // boneTransform (r147) skins the position passed in target, into the mesh's own units (×100 here): calibrate once from the median edge ratio
  const calib=()=>{ const rs=[], u=new V3(), w=new V3(), ru=new V3(), rw=new V3(); for (let t=0;t<ix.length;t+=3*61){ const i=ix[t], j=ix[t+1]; if (i===j) continue; const r=ru.fromBufferAttribute(Pa,i).distanceTo(rw.fromBufferAttribute(Pa,j)); if (r<1e-4) continue;
      sm.boneTransform(i,u.fromBufferAttribute(Pa,i)); sm.boneTransform(j,w.fromBufferAttribute(Pa,j)); rs.push(u.distanceTo(w)/r); } rs.sort((x,y)=>x-y); return rs.length?1/rs[rs.length>>1]:1; };
  sm.onBeforeRender=function(){ if (window.__liveWeb===0) return; if (!k) k=calib(); for (const i of vs) sm.boneTransform(i,P.get(i).fromBufferAttribute(Pa,i)).multiplyScalar(k); let ch=false;
    for (const q of C){ const A=P.get(q.a),B=P.get(q.b),Cc=P.get(q.c), e=[d(A,B),d(B,Cc),d(A,Cc)], m=Math.max(e[0]/Math.max(q.r[0],1e-4),e[1]/Math.max(q.r[1],1e-4),e[2]/Math.max(q.r[2],1e-4));
      const off=Math.max(e[0],e[1],e[2])>minLen && m>(q.off?cut*0.9:cut);
      if (off!==q.off){ q.off=off; ix[q.t+1]=off?q.a:q.b; ix[q.t+2]=off?q.a:q.c; ch=true; } }
    if (ch) g.index.needsUpdate=true; window.__webOff=C.reduce((n,q)=>n+(q.off?1:0),0); };
  return C.length; }
function fixFarArmSkin(sm){ const sk=sm.skeleton, idx=n=>sk.bones.findIndex(b=>b.name===n), bp=i=>new V3().setFromMatrixPosition(new THREE.Matrix4().copy(sk.boneInverses[i]).invert());
  const g=sm.geometry, si=g.attributes.skinIndex.array, sw=g.attributes.skinWeight.array, P=g.attributes.position, v=new V3(); let n=0;
  const tor=['Hips','Spine','Spine01','Spine02'].map(idx).filter(i=>i>=0).map(i=>({i,p:bp(i)}));
  const seg=(p,a,b)=>{ const ab=b.clone().sub(a), t=THREE.MathUtils.clamp(p.clone().sub(a).dot(ab)/ab.lengthSq(),0,1); return p.distanceTo(a.clone().addScaledVector(ab,t)); };
  for (const sd of ['Left','Right']){ const F=[sd+'Arm',sd+'ForeArm',sd+'Hand'].map(idx); if (F.some(i=>i<0)) continue; const S=bp(F[0]), E=bp(F[1]), H=bp(F[2]);
    for (let i=0;i<P.count;i++){ let wa=0; for (let k=0;k<4;k++) if (F.includes(si[i*4+k])) wa+=sw[i*4+k]; if (wa<=0) continue;
      v.fromBufferAttribute(P,i); if (v.y>S.y-0.09 || v.y<H.y+0.06) continue; const d=Math.min(seg(v,S,E),seg(v,E,H)); if (d<0.075) continue; { const ax=Math.abs(S.x+(E.x-S.x)*THREE.MathUtils.clamp((S.y-v.y)/Math.max(1e-3,S.y-E.y),0,1)); if (Math.abs(v.x)>ax-0.02) continue; }   // Lana 17.12: a leather sleeve is up to ~7 cm thick, and only verts on the body side of the arm are panel   // the sleeve is under 5.5 cm thick; anything farther is the jacket's back/side panel
      for (let k=0;k<4;k++) if (F.includes(si[i*4+k])) sw[i*4+k]=0; let t=0; for (let k=0;k<4;k++) t+=sw[i*4+k];
      if (t<0.05){ const near=tor.slice().sort((a,b)=>Math.abs(a.p.y-v.y)-Math.abs(b.p.y-v.y))[0]; let slot=0; for (let k=0;k<4;k++) if (sw[i*4+k]<sw[i*4+slot]) slot=k; si[i*4+slot]=near.i; sw[i*4+slot]=1-t; t=1; }
      for (let k=0;k<4;k++) sw[i*4+k]/=t; n++; } }
  g.attributes.skinWeight.needsUpdate=true; g.attributes.skinIndex.needsUpdate=true; return n; }
function fixJacketSkin(sm){ const sk=sm.skeleton, idx=n=>sk.bones.findIndex(b=>b.name===n); const A=['LeftArm','LeftForeArm','LeftHand'].map(idx), T=['Hips','Spine','Spine01','Spine02','LeftUpLeg','RightUpLeg'].map(idx);
  if (A.some(i=>i<0)) return 0; const bp=i=>new V3().setFromMatrixPosition(new THREE.Matrix4().copy(sk.boneInverses[i]).invert()); const s=bp(A[0]), e=bp(A[1]), h=bp(A[2]);
  const ax=y=> y>e.y ? s.x+(e.x-s.x)*(s.y-y)/(s.y-e.y) : e.x+(h.x-e.x)*(e.y-y)/(e.y-h.y), sg=Math.sign(s.x)||1, lo=h.y+(e.y-h.y)*0.42, hi=e.y+(s.y-e.y)*0.42;
  const g=sm.geometry, si=g.attributes.skinIndex.array, sw=g.attributes.skinWeight.array, P=g.attributes.position; let n=0;
  for (let i=0;i<P.count;i++){ const y=P.getY(i), x=P.getX(i); if (y>hi||y<lo) continue; let wa=0, wt=0;
    for (let k=0;k<4;k++){ const b=si[i*4+k], w=sw[i*4+k]; if (A.includes(b)) wa+=w; else if (T.includes(b)) wt+=w; }
    if (wa<=0||wt<=0.02||sg*(ax(y)-x)<0.03) continue;
    for (let k=0;k<4;k++) if (A.includes(si[i*4+k])) sw[i*4+k]=0; let t=0; for (let k=0;k<4;k++) t+=sw[i*4+k]; for (let k=0;k<4;k++) sw[i*4+k]/=t; n++; }
  g.attributes.skinWeight.needsUpdate=true; return n; }

// ---------- after the tournament: the dealer flirts, she draws a pistol from under her skirt, clears the table and takes the golden coupon (Lana 16.12) ----------
const GUN={k:0,goal:0,aim:null,cine:null,mesh:null,fl:null,flL:null,flT:0};
function gunBuild(){ const g=new THREE.Group(), m=P(0x121214,0.32,0.85), gr=P(0x2a1a12,0.7,0.1);
  const add=(geo,mat,x,y,z,rx=0)=>{ const me=new THREE.Mesh(geo,mat); me.position.set(x,y,z); me.rotation.x=rx; me.castShadow=true; g.add(me); return me; };
  add(new THREE.BoxGeometry(0.03,0.034,0.19),m,0,0.012,0.05);                                   // slide
  add(new THREE.CylinderGeometry(0.009,0.009,0.03,10),m,0,0.008,0.155,Math.PI/2);                 // muzzle
  add(new THREE.BoxGeometry(0.026,0.1,0.042),gr,0,-0.045,-0.02,-0.25);                          // grip
  add(new THREE.BoxGeometry(0.006,0.02,0.04),m,0,-0.018,0.02);                                  // trigger guard
  g.scale.setScalar(1.35); g.visible=false; scene.add(g); GUN.mesh=g;
  GUN.fl=new THREE.Sprite(new THREE.SpriteMaterial({map:softTex,color:new THREE.Color(9,6,2.5),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true})); GUN.fl.scale.set(0.35,0.35,1); GUN.fl.visible=false; scene.add(GUN.fl);
  GUN.flL=new THREE.PointLight(0xffc070,0,6,2); scene.add(GUN.flL); }
function gunPose(){
  if (!GUN.mesh) gunBuild();
  GUN.k+=(GUN.goal-GUN.k)*0.2; const k=GUN.k;
  GUN.flT=Math.max(0,GUN.flT-1/60); GUN.fl.visible=GUN.flT>0; GUN.flL.intensity=GUN.flT>0?7:0;
  if (k<0.02 || !GUN.aim){ GUN.mesh.visible=false; return; }
  if (!pB.arm){ pB.arm=findBone(player,/^RightArm$/); pB.fore=findBone(player,/^RightForeArm$/); pB.hand=findBone(player,/^RightHand$/); }
  if (!pB.larm){ pB.larm=findBone(player,/^LeftArm$/); pB.lfore=findBone(player,/^LeftForeArm$/); pB.lhand=findBone(player,/^LeftHand$/); }
  if (!pB.arm||!pB.fore||!pB.hand) return;
  const T=GUN.aim; let a=Math.atan2(T.x-player.position.x,T.z-player.position.z)-player.rotation.y; a=Math.atan2(Math.sin(a),Math.cos(a)); player.rotation.y+=a*0.25;
  player.updateMatrixWorld(true);
  const sh=pB.arm.getWorldPosition(new V3()), dir=T.clone().sub(sh).normalize();
  const hand=sh.clone().addScaledVector(dir,0.5), el=sh.clone().addScaledVector(dir,0.25).add(new V3(0,-0.03,0));
  aimBone(pB.arm,pB.fore,el,k); aimBone(pB.fore,pB.hand,hand,k);
  if (pB.larm&&pB.lfore&&pB.lhand){ const ls=pB.larm.getWorldPosition(new V3()); const hp=pB.hand.getWorldPosition(new V3());
    aimBone(pB.larm,pB.lfore,ls.clone().lerp(hp,0.5).add(new V3(0,-0.1,0)),k); aimBone(pB.lfore,pB.lhand,hp.clone().addScaledVector(dir,-0.03).add(new V3(0,-0.03,0)),k); }
  player.updateMatrixWorld(true);
  const hp=pB.hand.getWorldPosition(new V3()); GUN.mesh.position.copy(hp).addScaledVector(dir,0.06).add(new V3(0,0.02,0)); GUN.mesh.lookAt(T); GUN.mesh.visible=true;
  GUN.fl.position.copy(GUN.mesh.position).addScaledVector(dir,0.22); GUN.flL.position.copy(GUN.fl.position);
}
function gunShot(){ GUN.flT=0.07; if (AC&&!muted){ noise(0.14,1400,1.1); noise(0.45,220,0.7); } sfx('heavy'); F.shake=Math.max(F.shake,0.55); flash(0.1); }
const PK_BLOOD=[];
function pkKill(n,quiet){ if (!n||n.dead) return; n.dead=true; n.deadT=0;
  const dx=PK_T.x-n.root.position.x, dz=PK_T.z-n.root.position.z, d=Math.hypot(dx,dz)||1;
  const b=new THREE.Mesh(new THREE.PlaneGeometry(0.26,0.26),new THREE.MeshStandardMaterial({color:0x3a0408,roughness:0.15,alphaMap:BLOOD_TEX,alphaTest:0.4,transparent:true,opacity:0.95,depthWrite:false}));
  b.rotation.x=-Math.PI/2; b.position.set(n.root.position.x+dx/d*0.62,0.772,n.root.position.z+dz/d*0.62); b.scale.setScalar(quiet?1.7:0.01); b.scale.z=1; b.userData.max=1.7; b.rotation.z=Math.random()*6.3; scene.add(b); PK_BLOOD.push(b);
  { const hp=n.root.position.clone(); hp.y=1.25; const gp=player?player.position:hp; const away=new V3(hp.x-gp.x,0,hp.z-gp.z).normalize(); if (!quiet) bleed(hp,away,70,1.3);
    setTimeout(()=>{ splat(n.root.position.x-dx/d*0.25,n.root.position.z-dz/d*0.25,0.08); BLOOD.decals[BLOOD.decals.length-1].grow=0.36; for (let k=0;k<5;k++){ splat(n.root.position.x+dx/d*rnd(0.3,0.7)+rnd(-0.2,0.2),n.root.position.z+dz/d*rnd(0.3,0.7)+rnd(-0.2,0.2),rnd(0.03,0.07),0.772); } if (quiet) BLOOD.decals.slice(-6).forEach(dc=>{ if (dc.grow>dc.scale.x) dc.scale.set(dc.grow,dc.grow*0.8,1); }); },quiet?0:900); } }
animators.push((t,dt)=>{ for (const b of PK_BLOOD){ const mx=b.userData.max||1; if (b.scale.x<mx){ const k=Math.min(mx,b.scale.x+dt*0.35); b.scale.set(k,k,1); } } });
const pkVictims=()=>[pkBryce,pkKate,dealer,pkAdam,pkJoe];
function pokerFinale(){
  if (XS.shot) return;
  setTimeout(()=>say([
    {who:'dealer',t:'Красиво играешь. Для новенькой — даже слишком красиво.'},
    {who:'dealer',t:'Оставайся. Ночь длинная, фишки у меня есть, а наверху номер с видом на Варшаву.'},
    {who:'bryce',t:'Не уходи, красавица. Мы только разогрелись.'},
    {who:'dealer',t:'Купон пусть полежит на столе. Заберёшь утром… если захочешь.'},
    {who:'me',t:'Утром? Мальчики, я не остаюсь.'}],()=>pokerShootout()),700); }
function pokerShootout(){
  S.dlg=MINI; const p=player.position, back=new V3(p.x-PK_T.x,0,p.z-PK_T.z).normalize(), side=new V3(-back.z,0,back.x);
  GUN.cine={p:new V3(PK_T.x+3.6,1.7,PK_T.z-1.45), t:new V3(PK_T.x+0.8,1.1,PK_T.z+0.15), k:4};   // 3/4 from the room's far corner: her, the raised pistol and the whole table   // side-on: her profile, the raised pistol and the table in one frame
  bigText('','',0.1); const vs=pkVictims().filter(Boolean).sort((a,b)=>Math.atan2(a.root.position.z-p.z,a.root.position.x-p.x)-Math.atan2(b.root.position.z-p.z,b.root.position.x-p.x));
  const head=n=>{ const h=n.mx&&n.mx.head; return h?h.getWorldPosition(new V3()).add(new V3(0,-0.12,0)):n.root.position.clone().add(new V3(0,1.1,0)); };
  let t=0; const at=(dt,fn)=>{ t+=dt; setTimeout(fn,t); };
  at(300,()=>{ GUN.aim=head(vs[0]); GUN.goal=1; playV('whoosh',0.5); });                       // the pistol comes out from under the skirt
  vs.forEach((n,i)=>{ at(i?520:700,()=>{ GUN.aim=head(n); }); at(220,()=>{ gunShot(); cineGun(n); pkKill(n); }); });
  at(900,()=>{ GUN.goal=0; });
  at(500,()=>{ COUPON.show(); GUN.cine={p:new V3(PK_T.x+0.9,1.45,PK_T.z+0.8), t:new V3(PK_T.x,0.85,PK_T.z), k:3}; });
  at(1700,()=>{ COUPON.take(); sfx('coin'); bigText('ЗОЛОТОЙ КУПОН',`−5% на Conversion Conf Warsaw 2027 · ${PROMO}`,2.4); respect(2500,'ЗОЛОТОЙ КУПОН'); XS.shot=true; XS.promo=true; saveXS(); });
  at(2300,()=>{ fadeBlack(1,()=>{ player.position.set(-5.85,0,-6.7); player.rotation.y=0; camYawT=camYaw=Math.PI; GUN.cine=null; GUN.aim=null;
    fadeBlack(0); S.dlg=null; canvas.focus(); toast('Золотой купон у тебя','Покер-рум за книжным шкафом затих. Никто не остался.'); toastTimer=5; }); });
}
const COUPON={m:null,show(){ if (!this.m){ const c=cvs(512,256,(g,w,h)=>{ const gr=g.createLinearGradient(0,0,w,h); gr.addColorStop(0,'#8a6414'); gr.addColorStop(0.5,'#ffe08a'); gr.addColorStop(1,'#a0741a'); g.fillStyle=gr; g.fillRect(0,0,w,h);
      g.strokeStyle='#5a3e08'; g.lineWidth=10; g.strokeRect(14,14,w-28,h-28); g.fillStyle='#3a2604'; g.textAlign='center'; g.font='900 64px "Big Shoulders Display", Impact'; g.fillText('GOLDEN COUPON',w/2,96); g.font='900 86px "Big Shoulders Display", Impact'; g.fillText('−5%',w/2,186); g.font='700 26px Inter'; g.fillText('CONVERSION CONF WARSAW 2027',w/2,228); });
    this.m=new THREE.Mesh(new THREE.PlaneGeometry(0.34,0.17),new THREE.MeshStandardMaterial({map:tex(c),emissive:0xffc040,emissiveIntensity:0.6,roughness:0.3,metalness:0.6,side:THREE.DoubleSide}));
    this.l=new THREE.PointLight(0xffc860,2.2,2.5,2); scene.add(this.m,this.l); }
    this.m.visible=true; this.m.position.set(PK_T.x,0.9,PK_T.z); this.l.position.set(PK_T.x,1.2,PK_T.z); this.l.intensity=2.2; this.on=true; },
  take(){ this.taking=0; }, on:false, taking:-1 };
animators.push((t,dt)=>{ const c=COUPON; if (!c.m||!c.on) return; c.m.rotation.y+=dt*2.2; if (c.taking<0){ c.m.position.y=0.92+Math.sin(t*3)*0.03; return; }
  c.taking+=dt; const k=Math.min(1,c.taking/0.6); c.m.position.lerp(tmpV.set(player.position.x,1.1,player.position.z),k*0.3); c.m.scale.setScalar(1-k*0.8); c.l.intensity=2.2*(1-k);
  if (k>=1){ c.m.visible=false; c.on=false; } });
function fadeBlack(to,done){ let el=$('#fadeB'); if (!el){ el=document.createElement('div'); el.id='fadeB'; el.style.cssText='position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;transition:opacity .6s;z-index:60'; document.body.appendChild(el); }
  el.style.opacity=to; if (done) setTimeout(done,650); }

// heroine strike: procedural arm on the Meshy rig, layered over walk/idle
const pB={};
function playerAttackPose(){
  if (!pB.arm){ pB.arm=findBone(player,/^RightArm$/); pB.fore=findBone(player,/^RightForeArm$/); pB.hand=findBone(player,/^RightHand$/); pB.chest=findBone(player,/^Spine02$/);
    if (pB.hand && bottleInHand.parent!==pB.hand){ player.updateMatrixWorld(true); const s=1/pB.hand.getWorldScale(new V3()).x; pB.hand.add(bottleInHand); bottleInHand.scale.setScalar(s); bottleInHand.rotation.set(-Math.PI/2,0,0); bottleInHand.position.set(-0.022*s,0.075*s,0.29*s); } }   // club grip: neck in the fist, cap out of the pinky side, body out of the thumb side (hand bone: +Y fingers, +Z thumb, -X palm; scale includes the armature's 0.01)
  bottleInHand.visible=F.bottle;
  if (!pB.hips){ pB.hips=findBone(player,/^Hips$/); pB.spine=findBone(player,/^Spine01$/)||findBone(player,/^Spine$/); pB.head=findBone(player,/^Head$/);
    pB.lThigh=findBone(player,/^LeftUpLeg$/); pB.rThigh=findBone(player,/^RightUpLeg$/); pB.lCalf=findBone(player,/^LeftLeg$/); pB.rCalf=findBone(player,/^RightLeg$/); }
  const ry=player.rotation.y, fwd=new V3(Math.sin(ry),0,Math.cos(ry)), side=new V3(Math.cos(ry),0,-Math.sin(ry));
  // dodge: a low crouching hop, torso leaning into the dash, knees bent
  if (F.dodge>0 && pB.hips){ const k=Math.sin(Math.PI*(1-F.dodge/0.3));
    const ax=new V3().crossVectors(UP,F.dodgeDir).normalize();                         // lean axis: tip the body toward the dash
    rotWorld(pB.spine,ax,0.2*k); rotWorld(pB.chest,ax,0.1*k);
    for (const [th,cf] of [[pB.lThigh,pB.lCalf],[pB.rThigh,pB.rCalf]]){ rotWorld(th,side,-0.5*k); rotWorld(cf,side,0.85*k); }
    if (pB.baseY===undefined) pB.baseY=player.children[0].position.y; player.children[0].position.y=pB.baseY-0.12*k; }
  else if (pB.baseY!==undefined) player.children[0].position.y=pB.baseY;
  // hit reaction: head and chest snap away from the blow
  if (F.kb>0 && pB.chest){ const k=Math.sin(Math.PI*(1-F.kb/0.22)); const ax=new V3().crossVectors(UP,F.kbDir).normalize();
    rotWorld(pB.chest,ax,0.35*k); rotWorld(pB.head,ax,0.4*k); }
  // fight guard: fists up by the chin, elbows tucked, chin down, lead shoulder forward; the bottle hand stays cocked low
  if (!pB.larm){ pB.larm=findBone(player,/^LeftArm$/); pB.lfore=findBone(player,/^LeftForeArm$/); pB.lhand=findBone(player,/^LeftHand$/); }
  const foe=thugs.some(h=>h.st!=='down'&&h.root.position.distanceTo(player.position)<5);
  const gOn=F.started&&!F.won&&foe&&F.hp>0;   // hands stay at the chin through a dodge too (a boxer's slip, not arms flung out)
  pB.g=(pB.g||0)+((gOn?1:0)-(pB.g||0))*0.14; const g=pB.g*(1-KICK.w);
  // heroine v2: her idle clip cocks the wrists back (palm out, fingers up) — in a fight, a strike or with the gun keep the wrist straight as in the bind pose
  if (HERO2 && player.userData.restQ){ const RQ=player.userData.restQ, WQ=+((location.search.match(/[?&]wq=([\d.]+)/)||[])[1]||0.85), SQ=+((location.search.match(/[?&]sq=([\d.]+)/)||[])[1]||0.5);
    const wq=Math.min(1,Math.max(WQ,g,(F.atk>0&&F.atkKind!=='kick')?1:0,GUN.k||0)); for (const hb of [pB.hand,pB.lhand]) if (hb && RQ[hb.name]) hb.quaternion.slerp(RQ[hb.name],wq);   // wrists in line with the forearm at all times
    if (!pB.sp) pB.sp=['Spine','Spine01','neck'].map(n=>findBone(player,new RegExp('^'+n+'$'))).filter(Boolean);
    if (F.dodge<=0 && F.kb<=0 && !(F.atk>0&&F.atkKind==='kick')) for (const sb of pB.sp) if (RQ[sb.name]) sb.quaternion.slerp(RQ[sb.name],SQ*(1-0.5*g));
    // relaxed arms: turn each hand about its own axis so the palm (−X of the hand bone) faces the thigh, not forward (Lana 17.12: the fist read as a claw)
    const tw=(1-g)*(1-(GUN.k||0))*(F.atk>0?0:1)*(F.dodge>0?0:1);
    if (tw>0.02 && pB.hips){ const hipW=pB.hips.getWorldPosition(new V3()); for (const hb of [pB.hand,pB.lhand]){ if (!hb) continue; hb.updateWorldMatrix(true,false);
        const wq=hb.getWorldQuaternion(new THREE.Quaternion()), ay=new V3(0,1,0).applyQuaternion(wq), palm=new V3(-1,0,0).applyQuaternion(wq), hp=hb.getWorldPosition(new V3());
        const d=hipW.sub(hp); d.y=0; d.addScaledVector(ay,-d.dot(ay)); if (d.lengthSq()<1e-6){ hipW.copy(pB.hips.getWorldPosition(new V3())); continue; } d.normalize();
        const a=Math.atan2(new V3().crossVectors(palm,d).dot(ay),palm.dot(d)); hb.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(new V3(0,1,0),a*tw*0.9)); hipW.copy(pB.hips.getWorldPosition(new V3())); } } }   // back a little straighter: the clips slouch her
  if (HERO2){ const st=(F.atk>0&&F.atkKind!=='kick')?1:0, gk=GUN.k||0; setFists(Math.max(g,st,gk), Math.max(g,st,gk,F.bottle?1:0)); }
  // the idle clip swings her hips/shoulders ±40–80° around the vertical; square the torso to her facing (fully in a fight, mostly at rest)
  if (!pB.lsh){ pB.lsh=findBone(player,/^LeftArm$/); pB.rsh=findBone(player,/^RightArm$/); pB.low=findBone(player,/^Spine02$/); }
  { const iw=anim.p&&anim.p.idle?anim.p.idle.getEffectiveWeight():0, kq=Math.max(g,0.75*iw);
    if (kq>0.01 && pB.lsh && pB.rsh && pB.low && F.dodge<=0){ player.updateMatrixWorld(true);
      const L=player.worldToLocal(pB.lsh.getWorldPosition(new V3())), R=player.worldToLocal(pB.rsh.getWorldPosition(new V3()));
      const yaw=Math.atan2(L.z-R.z, L.x-R.x); rotWorld(pB.low,UP,yaw*kq); player.updateMatrixWorld(true); } }
  // bottle grip: carried by the neck with the body hanging down; in a fight flipped into a club (body out of the thumb side)
  if (F.bottle && pB.hand){ const sc=bottleInHand.scale.x, c=Math.max(g,F.atk>0?1:0), th=Math.PI/2-Math.PI*7/6*c;   // +90° carry → −120° club (body up, a little forward)
    bottleInHand.rotation.set(th,0,0); bottleInHand.position.set(-0.022*sc,(0.075-Math.cos(th)*0.29)*sc,-Math.sin(th)*0.29*sc); }
  // Lana 17.12: relaxed idle — the clip held her arms ~40° out (A-pose), which stretched the jacket's side panels into a wing.
  // Out of a fight the arms are steered back to the pose the jacket was modelled in (hands ~26 cm off the body axis, soft elbows),
  // chest up and shoulders open, with a slow breath sway.
  { const iw=anim.p&&anim.p.idle?anim.p.idle.getEffectiveWeight():0;
    const free=(1-g)*(1-KICK.w)*(GUN.k>0.05?0:1)*(F.dodge>0?0:1)*(F.atk>0?0:1)*(window.__relax===undefined?1:window.__relax);
    const w=free*iw, T=performance.now()/1000;
    if (w>0.01 && pB.larm && pB.arm && pB.spine && pB.chest){
      rotWorld(pB.chest,side,-0.05*w); rotWorld(pB.spine,side,-0.1*w); if (pB.neck===undefined) pB.neck=findBone(player,/^neck$/); if (pB.neck) rotWorld(pB.neck,side,-0.06*w); if (pB.head) rotWorld(pB.head,side,0.1*w);   // chest up, chin level
      player.updateMatrixWorld(true); const cp=pB.chest.getWorldPosition(new V3());
      for (const [arm,fore,hand,ph] of [[pB.larm,pB.lfore,pB.lhand,0],[pB.arm,pB.fore,pB.hand,1.7]]){ if (!arm||!fore||!hand) continue;
        const S0=arm.getWorldPosition(new V3()), Lo=new V3(S0.x-cp.x,0,S0.z-cp.z).normalize(), br=Math.sin(T*1.1+ph)*0.008;
        const bt=(F.bottle&&arm===pB.arm)?1:0;   // the bottle hand hangs a little wider and forward, so the bottle clears the thigh
        const el=S0.clone().addScaledVector(UP,-0.255+0.02*bt).addScaledVector(Lo,0.05+0.05*bt+br).addScaledVector(fwd,-0.015+0.03*bt);
        const wr=el.clone().addScaledVector(UP,-0.232+0.03*bt).addScaledVector(Lo,0.045+0.1*bt).addScaledVector(fwd,0.075+0.1*bt+br);
        aimBone(arm,fore,el,0.92*w); aimBone(fore,hand,wr,0.92*w); } } }
  if (g>0.01 && pB.larm && pB.chest){
    rotWorld(pB.chest,UP,0.16*g); rotWorld(pB.head,side,0.1*g); rotWorld(pB.head,UP,-0.12*g);
    player.updateMatrixWorld(true);
    const chp=pB.chest.getWorldPosition(new V3());
    for (const [arm,fore,hand,bot] of [[pB.arm,pB.fore,pB.hand,F.bottle],[pB.larm,pB.lfore,pB.lhand,false]]){ if(!arm||!fore||!hand) continue;
      const S0=arm.getWorldPosition(new V3()), L=new V3(S0.x-chp.x,0,S0.z-chp.z).normalize();
      let el, fi;
      if (bot){ el=S0.clone().addScaledVector(UP,-0.27).addScaledVector(fwd,0.02).addScaledVector(L,0.12); fi=S0.clone().addScaledVector(UP,-0.12).addScaledVector(fwd,0.3).addScaledVector(L,0.1); }
      else { el=S0.clone().addScaledVector(UP,-0.25).addScaledVector(fwd,0.1).addScaledVector(L,-0.03); fi=S0.clone().addScaledVector(UP,0.07).addScaledVector(fwd,0.25).addScaledVector(L,-0.11); }
      aimBone(arm,fore,el,g); aimBone(fore,hand,fi,g);
    }
  }
  if (F.atk>0 && F.atkKind==='kick' && !KICK.cur && !KICK.acts.chest && pB.rThigh && pB.rCalf){
    const k=1-F.atk/F.atkDur, ss=(a,b,x)=>{ const t=THREE.MathUtils.clamp((x-a)/(b-a),0,1); return t*t*(3-2*t); };
    const A={chest:1.75,face:2.3,groin:1.05}[F.kickZone]||1.75;
    const lift=k<0.45?ss(0,0.4,k):1-ss(0.62,1,k), ext=k<0.28?0:(k<0.5?ss(0.28,0.5,k):1-ss(0.62,0.92,k));
    rotWorld(pB.spine,side,-(F.kickZone==='face'?0.42:0.26)*lift); rotWorld(pB.rThigh,side,-A*lift); rotWorld(pB.rCalf,side,1.7*lift*(1-ext));
    if (pB.lCalf){ rotWorld(pB.lThigh,side,-0.12*lift); rotWorld(pB.lCalf,side,0.22*lift); }
    return; }
  if (F.atk<=0 || !pB.arm) return;
  const k=1-F.atk/F.atkDur, up=UP;
  player.updateMatrixWorld(true);
  const sh=pB.arm.getWorldPosition(new V3()), ch=pB.chest.getWorldPosition(new V3());
  const lat=new V3(sh.x-ch.x,0,sh.z-ch.z);                                   // shoulder's sideways offset from the spine
  const ss=(a,b,x)=>{ const t=THREE.MathUtils.clamp((x-a)/(b-a),0,1); return t*t*(3-2*t); };
  let w, tgt;
  if (PUNCH[F.atkKind]){ punchPose(F.atkKind,k,fwd,side); return; }
  if (false){
  } else {
    // bottle: wind up over the head, then smash down and forward onto the head in front
    w=k<0.15? ss(0,0.15,k) : 1-ss(0.75,1,k);
    const raise=sh.clone().addScaledVector(up,0.5).addScaledVector(fwd,-0.05).addScaledVector(lat,-0.2);
    const hit=sh.clone().addScaledVector(fwd,0.55).addScaledVector(up,0.22).addScaledVector(lat,-0.45);   // a tall man's head, not his chest
    tgt=raise.lerp(hit,ss(0.42,0.6,k));
    rotWorld(pB.chest,side,0.28*ss(0.42,0.6,k)*w);                             // body follows the smash
    player.updateMatrixWorld(true);
  }
  aimBone(pB.arm,pB.fore,tgt,w); aimBone(pB.fore,pB.hand,tgt,w*0.95);
}
// Lana 17.12: punches with the whole body behind them — chamber, hips and shoulders turn through, a step in, the fist snaps out and back to the chin
function punchPose(kind,k,fwd,side){
  const P=PUNCH[kind], hk=P.hit, up=UP, ss=(a,b,x)=>{ const t=THREE.MathUtils.clamp((x-a)/(b-a),0,1); return t*t*(3-2*t); };
  const lead=kind==='jab'||kind==='hook';                                     // lead hand = left, rear hand = right
  const arm=lead?pB.larm:pB.arm, fore=lead?pB.lfore:pB.fore, hand=lead?pB.lhand:pB.hand; if (!arm||!fore||!hand||!pB.chest) return;
  const sg=lead?1:-1;                                                         // twist sign: a left punch turns the torso to the right
  const t0=Math.max(0.05,hk-(kind==='jab'?0.26:0.34));                        // end of the chamber
  const ch=ss(0,t0,k), st=Math.pow(ss(t0,hk,k),1.6), rc=ss(Math.min(0.92,hk+0.18),1,k);   // chamber, strike (accelerating), recovery
  const w=Math.min(ss(0,Math.max(0.06,t0*0.7),k)+0.0001,1-rc);
  // body: wind the torso away, then drive it through; lean in; dip for the uppercut; spin for the elbow
  const twistMax={jab:0.22,cross:0.62,hook:0.78,upper:0.42,elbow:1.05}[kind], wind={jab:0.05,cross:0.18,hook:0.24,upper:0.12,elbow:0.35}[kind];
  const tw=(wind*ch*(1-st)-twistMax*st)*sg*(1-rc);
  rotWorld(pB.spine,up,tw*0.45); rotWorld(pB.chest,up,tw*0.55);
  const lean={jab:0.08,cross:0.16,hook:0.1,upper:-0.06,elbow:0.12}[kind]*st*(1-rc);
  rotWorld(pB.spine,side,lean);
  let dip=0; if (kind==='upper') dip=0.09*ch*(1-st)+(-0.02)*st; else if (kind==='hook'||kind==='elbow') dip=0.035*Math.sin(Math.PI*Math.min(1,k/hk));
  dip*=1-rc;
  if (kind==='upper') rotWorld(pB.spine,fwd.clone().multiplyScalar(sg),0.14*ch*(1-st)*(1-rc));   // drop to the punching side before rising
  if (pB.lThigh&&pB.rThigh&&dip>0.002){ const kb=dip/0.09; for (const [th,cf] of [[pB.lThigh,pB.lCalf],[pB.rThigh,pB.rCalf]]){ rotWorld(th,side,-0.42*kb); if (cf) rotWorld(cf,side,0.7*kb); } }
  if (pB.baseY===undefined) pB.baseY=player.children[0].position.y; player.children[0].position.y=pB.baseY-Math.max(0,dip);
  // step in: the whole body travels with the strike (once per punch)
  const lungeM={jab:0.1,cross:0.16,hook:0.12,upper:0.1,elbow:0.2}[kind], s2=st*(1-rc*0)||0; const dl=(s2-(F.lungeS||0))*lungeM; F.lungeS=s2;
  if (dl>0){ player.position.addScaledVector(fwd,dl); collide(player.position,0.3); }
  player.updateMatrixWorld(true);
  const sh=arm.getWorldPosition(new V3()), cp=pB.chest.getWorldPosition(new V3()), L=new V3(sh.x-cp.x,0,sh.z-cp.z).normalize();
  const at=(f,l,u)=>sh.clone().addScaledVector(fwd,f).addScaledVector(L,l).addScaledVector(up,u);
  let eC,fC,eI,fI;                                                            // elbow / fist at chamber and at impact
  if (kind==='jab'||kind==='cross'){ eC=at(0.06,0.02,-0.26); fC=at(0.18,-0.1,0.02); fI=at(kind==='jab'?0.62:0.66,kind==='jab'?-0.1:-0.17,0.05); eI=sh.clone().lerp(fI,0.5).addScaledVector(up,-0.015); }
  else if (kind==='hook'){ eC=at(0.0,0.16,-0.2); fC=at(0.12,0.2,0.04); eI=at(0.26,0.2,0.0); fI=at(0.5,-0.22,0.08); }
  else if (kind==='upper'){ eC=at(-0.03,0.04,-0.3); fC=at(0.12,0.0,-0.36); eI=at(0.24,-0.02,-0.12); fI=at(0.42,-0.12,0.14); }
  else { eC=at(-0.1,0.24,-0.04); fC=at(0.1,0.12,0.06); eI=at(0.44,-0.04,0.02); fI=at(0.4,-0.2,0.05); }   // elbow: cocked back, then whipped across the jaw
  const guardE=at(0.06,0.0,-0.25), guardF=at(0.24,-0.11,0.07);
  const e=guardE.clone().lerp(eC,ch).lerp(eI,st), f=guardF.clone().lerp(fC,ch).lerp(fI,st);
  if (kind==='hook'){ const mid=at(0.32,0.34,0.08); f.lerp(mid,Math.sin(Math.PI*st)*0.35); }   // the fist travels round, not straight
  // keep the elbow and fist outside the torso (Lana 17.12: the elbow strike sank the hand into her chest)
  { const ax=pB.chest.getWorldPosition(new V3()); for (const [pt,r] of [[f,0.28],[e,0.22]]){ const d=new V3(pt.x-ax.x,0,pt.z-ax.z), l=d.length();
      if (l<r){ if (l<1e-3) d.copy(fwd); else d.normalize(); pt.x=ax.x+d.x*r; pt.z=ax.z+d.z*r; } } }
  aimBone(arm,fore,e,w); aimBone(fore,hand,f,w);
  F.fist=f; }
// a punch lands: a hot flash and a dust ring at the jaw, the camera kicks
const IMPACT=[];
function impactBurst(h,kind){ const p=h.root.position.clone(); p.y=kind==='upper'?1.62:(kind==='elbow'?1.6:1.55); const dir=new V3(p.x-player.position.x,0,p.z-player.position.z).normalize(); p.addScaledVector(dir,-0.16);
  const big=kind==='elbow'||kind==='upper'||kind==='hook';
  const fl=new THREE.Sprite(new THREE.SpriteMaterial({map:softTex,color:new THREE.Color(3.2,2.6,1.9),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true})); fl.position.copy(p); fl.scale.setScalar(0.05); scene.add(fl);
  const ring=new THREE.Sprite(new THREE.SpriteMaterial({map:softTex,color:new THREE.Color(0.55,0.5,0.45),depthWrite:false,transparent:true,opacity:0.5})); ring.position.copy(p); ring.scale.setScalar(0.1); scene.add(ring);
  IMPACT.push({fl,ring,t:0,big}); F.shake=Math.max(F.shake,big?0.95:0.5); if (typeof buzz==='function') buzz(big?[30]:[14]); }
animators.push((t,dt)=>{ for (let i=IMPACT.length-1;i>=0;i--){ const o=IMPACT[i]; o.t+=dt; const k=o.t/(o.big?0.28:0.2);
  o.fl.scale.setScalar((o.big?0.55:0.35)*Math.sin(Math.min(1,k)*Math.PI*0.5)); o.fl.material.opacity=Math.max(0,1-k*1.3);
  o.ring.scale.setScalar(0.1+(o.big?0.9:0.55)*k); o.ring.material.opacity=Math.max(0,0.45*(1-k));
  if (k>=1){ scene.remove(o.fl); scene.remove(o.ring); o.fl.material.dispose(); o.ring.material.dispose(); IMPACT.splice(i,1); } } });
// turn a bone (in world space, by weight w) so the segment to its child points at a world target
function aimBone(bone,child,tgt,w){ if(!bone||!child||w<=0.001) return;
  const a=bone.getWorldPosition(new V3()), c=child.getWorldPosition(new V3());
  const cur=c.sub(a).normalize(), des=tgt.clone().sub(a).normalize();
  const q=new THREE.Quaternion().setFromUnitVectors(cur,des); const qw=new THREE.Quaternion().slerp(q,w);
  bone.parent.getWorldQuaternion(qTmp2); bone.quaternion.premultiply(qTmp2.clone().invert().multiply(qw).multiply(qTmp2)); bone.updateMatrixWorld(true); }
// bottles: one in hand, pick-ups in the room
const bottleMat=new THREE.MeshPhysicalMaterial({color:0x0f3313,roughness:0.06,metalness:0.1,transparent:true,opacity:0.9,clearcoat:1,clearcoatRoughness:0.05,envMapIntensity:1.6});
const BOTTLE_PROF=[[0,0],[0.034,0],[0.037,0.006],[0.037,0.19],[0.034,0.215],[0.022,0.245],[0.0135,0.27],[0.0125,0.34],[0.0145,0.345],[0.0145,0.355],[0,0.355]].map(([x,y])=>new THREE.Vector2(x,y));
const bottleGeo=new THREE.LatheGeometry(BOTTLE_PROF,20);
const labelMat=new THREE.MeshStandardMaterial({color:0xe9dfc6,roughness:0.85}), foilMat=new THREE.MeshStandardMaterial({color:0x7a1414,roughness:0.35,metalness:0.6});
function bottleMesh(){ const g=new THREE.Group(); g.add(new THREE.Mesh(bottleGeo,bottleMat));
  const lb=new THREE.Mesh(new THREE.CylinderGeometry(0.0378,0.0378,0.085,20,1,true),labelMat); lb.position.y=0.11; g.add(lb);
  const fl=new THREE.Mesh(new THREE.CylinderGeometry(0.0152,0.0142,0.05,14),foilMat); fl.position.y=0.332; g.add(fl);
  g.traverse(o=>{ if(o.isMesh) o.castShadow=true; }); return g; }
const bottleInHand=bottleMesh(); bottleInHand.rotation.x=Math.PI; bottleInHand.visible=false; scene.add(bottleInHand);
const pickups=[];
function bottleSpot(x,y,z){ const b=bottleMesh(); b.position.set(x,y,z); scene.add(b); const pk={b,taken:false,pos:new V3(x,0,z)}; pickups.push(pk);
  addInt({pos:pk.pos,r:1.1,label:()=>'Взять бутылку',on:()=>!pk.taken&&!F.bottle,act:()=>{ pk.taken=true; b.visible=false; F.bottle=true; sfx('clue'); toast('Бутылка в руке',TOUCH?'Подойди вплотную и жми «Удар» — один удар, и он лежит.':'Подойди к громиле вплотную и кликни мышью (или F). Один удар — и он лежит.'); toastTimer=5;
    setTimeout(()=>{ pk.taken=false; b.visible=true; },45000); }}); }
// glass shards
const shards=[]; const shardGeo=new THREE.TetrahedronGeometry(0.025);
function shatter(x,y,z){ for (let i=0;i<26;i++){ const m=new THREE.Mesh(shardGeo,bottleMat); m.position.set(x,y,z); scene.add(m); shards.push({m,v:new V3(rnd(-1.6,1.6),rnd(0.4,2.4),rnd(-1.6,1.6)),r:new V3(rnd(-9,9),rnd(-9,9),rnd(-9,9)),life:rnd(1.2,2.2)}); } }
animators.push((t,dt)=>{ for (let i=shards.length-1;i>=0;i--){ const s=shards[i]; s.life-=dt; s.v.y-=9.8*dt; s.m.position.addScaledVector(s.v,dt); if (s.m.position.y<0.01){ s.m.position.y=0.01; s.v.multiplyScalar(0.3); s.v.y=0; }
  s.m.rotation.x+=s.r.x*dt*(s.v.lengthSq()>0.01?1:0); s.m.rotation.y+=s.r.y*dt*(s.v.lengthSq()>0.01?1:0); if (s.life<=0){ scene.remove(s.m); shards.splice(i,1); } } });

// ---------- Poly Haven furniture + PBR surfaces ----------
const texL=new THREE.TextureLoader();
function pbr(name,rep,o={}){ const ld=(k,srgb)=>{ const t=texL.load(`assets/tex/${name}_${k}.jpg`); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rep[0],rep[1]); t.anisotropy=8; if(srgb) t.encoding=THREE.sRGBEncoding; return t; };
  return new THREE.MeshStandardMaterial({map:ld('diff',true),normalMap:ld('nor'),roughnessMap:ld('rough'),roughness:o.r??1,color:o.c??0xffffff,envMapIntensity:o.env??0.2,normalScale:new THREE.Vector2(o.n??1,o.n??1)}); }
function upgradeSurfaces(){
  const floor=pbr('old_wooden_floor_02',[7,5],{r:0.62,c:0x9a8476,env:0.45});
  const brick=pbr('dark_brick_wall',[1,1],{r:1,c:0xb59a8e,env:0.12,n:1.2});
  scene.traverse(o=>{ if(!o.isMesh||!o.material) return;
    if (o.material===M.floor){ o.material=floor; }
    else if (o.material.map && o.material.bumpMap && o.geometry.type==='PlaneGeometry'){ const g=o.geometry.parameters, m=brick.clone();
      for (const k of ['map','normalMap','roughnessMap']){ m[k]=brick[k].clone(); m[k].repeat.set(g.width/3.2,g.height/3.2); m[k].needsUpdate=true; } o.material=m; } });
  const lth=texL.load('assets/tex/brown_leather_nor.jpg'); lth.wrapS=lth.wrapT=THREE.RepeatWrapping; lth.repeat.set(3,3);
  for (const m of [M.leather,M.leatherBk]){ m.normalMap=lth; m.normalScale=new THREE.Vector2(0.6,0.6); m.needsUpdate=true; }
  const dw=texL.load('assets/tex/dark_wooden_planks_nor.jpg'); dw.wrapS=dw.wrapT=THREE.RepeatWrapping; dw.repeat.set(2,2); M.darkWood.normalMap=dw; M.darkWood.normalScale=new THREE.Vector2(0.5,0.5); M.darkWood.needsUpdate=true;
}
const PROPS=[ // [model, x, y, z, rotY, scale, collider half-size]
  ...[-5,-3.75,-2.5,-1.25,0,1.25,2.5].map(z=>['bar_chair_round_01',-8.05,0,z,Math.PI/2,1.05,0]),
  ['Barrel_01',5.0,0,-2.3,0,1,0.3], ['Barrel_01',11.2,0,7.3,0.4,1,0.3], ['Barrel_01',-11.3,0,7.2,1.1,1,0.3], ['Barrel_01',-11.35,0,6.45,0.2,0.9,0.28],
  ['Sofa_01',-8.2,0,7.45,Math.PI,1.15,0], ['ArmChair_01',-9.9,0,5.9,Math.PI*0.6,1.05,0.4], ['ArmChair_01',-6.5,0,5.9,-Math.PI*0.6,1.05,0.4], ['CoffeeTable_01',-8.2,0,6.15,0,0.75,0],
  ['dartboard',-4.6,1.73,-7.97,0,1.1,0], ['fancy_picture_frame_01',11.97,2.25,-1.2,-Math.PI/2,1.6,0], ['fancy_picture_frame_01',11.97,2.25,2.4,-Math.PI/2,1.6,0], ['fancy_picture_frame_01',11.97,2.25,6.0,-Math.PI/2,1.6,0],
  ['Shelf_01',-11.8,0,4.6,Math.PI/2,1,0.2],
  ['hanging_industrial_lamp',-8.9,H-1.25,-4.2,0,0.9,0], ['hanging_industrial_lamp',-8.9,H-1.25,-1.5,0,0.9,0], ['hanging_industrial_lamp',-8.9,H-1.25,1.2,0,0.9,0],
  ['Chandelier_02',8.6,H-0.95,-5.6,0,1.2,0], ['industrial_wall_lamp',-11.97,2.4,5.9,Math.PI/2,1,0], ['painted_wooden_bench',6,0,7.55,Math.PI,1.1,0],
];
async function loadProps(){
  const names=[...new Set(PROPS.map(p=>p[0]))]; const G2={};
  await Promise.all(names.map(n=>new Promise(r=>loader.load(U(`assets/ph/${n}.glb`),g=>{ G2[n]=g.scene; r(); },undefined,()=>r()))));
  for (const [n,x,y,z,ry,s,c] of PROPS){ const src=G2[n]; if(!src) continue; const o=src.clone(true); o.position.set(x,y,z); o.rotation.y=ry; o.scale.setScalar(s);
    o.traverse(m=>{ if(m.isMesh){ m.castShadow=true; m.receiveShadow=true; if(m.material) m.material.envMapIntensity=0.35; } }); scene.add(o); if (c) col(x-c,z-c,x+c,z+c); }
  col(-9.2,6.9,-7.2,8); col(-8.9,5.8,-7.5,6.5); // sofa + coffee table
  // wine rack: bottles on their side on the five middle boards, short bottles and jars on top (boards at y .38/.66/.94/1.22/1.51/1.79)
  { const bG=new THREE.CylinderGeometry(0.036,0.036,0.21,12), nG=new THREE.CylinderGeometry(0.013,0.03,0.09,10), cG=new THREE.CylinderGeometry(0.015,0.015,0.03,8);
    const gl=[0x2a1206,0x123018,0x3a0a12,0x1a1a10,0x4a2a08].map(c=>new THREE.MeshPhysicalMaterial({color:c,roughness:0.22,clearcoat:0.5,envMapIntensity:0.35})), cap=P(0x6a0a14,0.5,0.3), lab=P(0xe8dcc0,0.8);
    for (const y of [0.38,0.66,0.94,1.22,1.51]) for (let i=0;i<10;i++){ const z=4.19+i*0.081, m=gl[(i*7+((y*10)|0))%gl.length];
      const g=new THREE.Group(); g.position.set(-11.68,y+0.038,z); g.rotation.z=-Math.PI/2; scene.add(g);   // neck points into the room
      const b=new THREE.Mesh(bG,m); g.add(b); const n=new THREE.Mesh(nG,m); n.position.y=0.15; g.add(n); const c=new THREE.Mesh(cG,cap); c.position.y=0.205; g.add(c);
      if (i%2===0){ const l=new THREE.Mesh(new THREE.CylinderGeometry(0.0365,0.0365,0.07,12,1,true),lab); l.position.y=-0.02; g.add(l); } }
    const sG=new THREE.CylinderGeometry(0.035,0.038,0.18,12), snG=new THREE.CylinderGeometry(0.012,0.02,0.06,8);
    for (let i=0;i<7;i++){ const z=4.22+i*0.11, m=gl[(i*3)%gl.length]; const b=new THREE.Mesh(sG,m); b.position.set(-11.67,1.79+0.09,z); scene.add(b); const n=new THREE.Mesh(snG,m); n.position.set(-11.67,1.79+0.21,z); scene.add(n); }
  }
}
async function loadWorld(){
  const all=[...Object.entries(MX.chars),...Object.entries(MX.clips)]; let n=0;
  await Promise.all(all.map(([k,u])=>new Promise(r=>loader.load(U(u),g=>{ mxNorm(g); const hp=hipsOf(g.scene); g.animations.forEach(a=>{ a.userData={hips:hp?hp.position.clone():null}; }); if (MX.chars[k]===u) mxG[k]=g; else mxClip[k]=g.animations[0];
      if (k==='punch'){ const h=hipsOf(g.scene); if(h) mxHipsRest=h.position.clone(); }
      n++; $('#loadtxt').textContent=`Загружаю людей и анимации… ${n}/${all.length}`; r(); },undefined,(e)=>{ console.warn('load fail',u,e); n++; r(); }))));
  // stand-in clips taken from other characters' own animation
  for (const [a,k] of [['sittalk','eve'],['sitlaugh','kate2'],['idleM','megan'],['bartend','lewis'],['lean','adam'],['talkM','alex'],['idleJ','james'],['phone','leonard'],['text','louise'],['laugh','elizabeth'],['drinkM','martha'],['djroth','roth']]) if (mxG[k]&&mxG[k].animations[0]&&!mxClip[a]) mxClip[a]=mxG[k].animations[0];
  
  for (const nn of npcs){ if (!mxG[nn.o.m]) continue; const m=mxInstance(nn.o.m,nn.o.h||1.76,nn.o.travel,nn.o.tint); nn.root.add(m.wrap); nn.mx=m;
    if (nn.o.clip && mxClip[nn.o.clip]){ if (m.acts.own) m.acts.own.stop(); const a=m.mixer.clipAction(mxBind(mxClip[nn.o.clip],m.sc,true)); a.play(); a.time=rnd(0,mxClip[nn.o.clip].duration); m.acts.own=a; }
    m.base=m.acts.own;
    if (nn.o.recol) m.sc.traverse(o=>{ if (o.isMesh && o.material && o.material.map) recolTex(o.material,...nn.o.recol); });
    if (nn.o.pk){ m.wrap.scale.x*=1.1; m.wrap.scale.z*=1.06; }   // card players: broader, heavier build
    if (nn.o.walk) addAct(m,'walk',true,false); }
  for (const h of thugs){ if (!mxG[h.key]) continue; const m=mxInstance(h.key,h.key==='joe'?1.9:1.87,false,h.key==='joe'?{Suit:0x121215,Pants:0x111114,Shirt:0x1e1e22,Tie:0x0e0e10,Shoes:0x0c0c0c}:{Hoody:0x131316,Pants:0x111114,Sneakers:0x151515}); h.root.add(m.wrap); h.m=m;   // Riddick's guards: all black
    m.acts.idle=m.acts.own; delete m.acts.own; addAct(m,'walk',true,false); m.acts.walk.stop();
    for (const k of ['punch','headhit','stomachhit']) addAct(m,k,true,true); addAct(m,'knockout',false,true); m.cur='idle';
    if (mxClip.idleJ){ const g=m.mixer.clipAction(mxBind(mxClip.idleJ,m.sc,true)); m.acts.guard=g; g.time=rnd(0,mxClip.idleJ.duration); setThugAnim(h,'guard',0); }   // calm standing guard; fightidle only in a fight
    // thugs wear dark suits: keep their own textures, just matte them
  }
  thugs.forEach(h=>{ if (h.wave>1){ h.st='down'; h.hp=0; h.root.visible=false; } });
  await loadProps(); upgradeSurfaces();
  await loadHostess(); await loadMadam();
  bottleSpot(5.0,0.9,-2.3); bottleSpot(4.4,1.1,3.6); bottleSpot(-8.85,1.12,-2.6);
}

// ======================================================================
// AffLand+ : richer pub, secret poker room (fortune teller + poker), badges, respect,
// detective sense, GPS floor path, minimap, GTA-style tips
// ======================================================================
const XS=Object.assign({badges:{},warsaw:false,cyprus:false,door:false,tarot:false,poker:false,arcade:false,juke:false},(()=>{ try{ return JSON.parse(localStorage.getItem('affland.extra')||'{}'); }catch(e){ return {}; } })());
function saveXS(){ try{ localStorage.setItem('affland.extra',JSON.stringify(XS)); }catch(e){} if (XS.promo && !XS.code && typeof claimPromo==='function') claimPromo(); }
const MINI={lines:[{}],i:0,k:0,full:'',opts:[1],mini:true};   // a stand-in dialog: freezes movement and the clock while a mini-game is open
const BADGE_N=7;
WHO.madam={n:'Мадам Ро · гадалка',img:''}; WHO.lola={n:'Лола · афф-менеджер',img:''}; WHO.dealer={n:'Крупье',img:''}; WHO.kate={n:'Лаки Кейт',img:''}; WHO.bryce={n:'Брайс · игрок',img:''};
const P=(c,r=0.6,mt=0,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r,metalness:mt},o));
const NEON_K=k=>Math.min(1.5,k*0.54);   // Lana 17.12: tubes were clipping to a pale cream blob — keep the colour, let bloom do the glow
//   // tubes glow but the letters stay readable under the bloom (Lana 16.12: signs 9/10)
const glowMat=(canvas,k=2.6)=>{ k=NEON_K(k); return new THREE.MeshBasicMaterial({map:tex(canvas),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,color:new THREE.Color(k,k,k)}); };

// ---------------- neon / print helpers ----------------
function neonLines(lines,w=2048,h=420){ return cvs(w,h,(g)=>{ g.textAlign='center'; g.textBaseline='middle';
  for (let [txt,font,color,y,blur] of lines){ g.font=font; { const W=g.measureText(txt).width; if (W>w*0.92){ const px=parseInt(font.match(/(\d+)px/)[1]); font=font.replace(/\d+px/,Math.floor(px*w*0.92/W)+'px'); g.font=font; } }   // fit the line to the tube board
    g.shadowColor=color; g.shadowBlur=blur||26; g.fillStyle=color; for (let i=0;i<2;i++) g.fillText(txt,w/2,h*y); g.shadowBlur=0; g.fillText(txt,w/2,h*y);
    g.globalAlpha=.45; g.strokeStyle='#fff'; g.lineWidth=Math.max(2,parseInt(font.match(/(\d+)px/)[1])*0.025); g.strokeText(txt,w/2,h*y); g.globalAlpha=1; } }); }
function chromePoster(city,date,venue,accent){ return cvs(600,860,(g,w,h)=>{
  g.fillStyle='#050505'; g.fillRect(0,0,w,h);
  for (let i=0;i<500;i++){ g.fillStyle=`rgba(255,255,255,${rnd(0,.035)})`; g.fillRect(rnd(0,w),rnd(0,h),rnd(1,3),rnd(20,90)); }   // crumpled black paper
  // chrome chain across the poster
  for (let i=0;i<9;i++){ const x=-40+i*90, y=330+Math.sin(i*0.9)*40; g.save(); g.translate(x,y); g.rotate(i%2?0.5:-0.2);
    const gr=g.createLinearGradient(-50,-30,50,30); gr.addColorStop(0,'#3a3a3a'); gr.addColorStop(.35,'#f5f5f5'); gr.addColorStop(.5,'#8a8a8a'); gr.addColorStop(.7,'#ffffff'); gr.addColorStop(1,'#2a2a2a');
    g.strokeStyle=gr; g.lineWidth=16; g.beginPath(); g.ellipse(0,0,56,i%2?18:30,0,0,Math.PI*2); g.stroke(); g.restore(); }
  // silver ribbon
  g.save(); g.translate(0,560); g.rotate(-0.08); const rb=g.createLinearGradient(0,-30,0,30); rb.addColorStop(0,'#8c8c8c'); rb.addColorStop(.5,'#f2f2f2'); rb.addColorStop(1,'#6a6a6a'); g.fillStyle=rb; g.fillRect(-20,-28,w+40,56);
  g.fillStyle='#111'; g.font='900 30px "Big Shoulders Display", Impact'; g.textAlign='left'; g.fillText('CONVERSION CONF  CONVERSION CONF  CONVERSION CONF',-10,11); g.restore();
  g.textAlign='center'; g.fillStyle='#f3efe6'; g.font='900 92px "Big Shoulders Display", Impact'; g.fillText('CONVERSION',w/2,120); g.fillText('CONF',w/2,205);
  g.fillStyle=accent; g.font='900 74px "Big Shoulders Display", Impact'; g.fillText(city,w/2,700);
  g.fillStyle='#e8e2d6'; g.font='600 30px Inter'; g.fillText(date,w/2,752); g.font='500 24px Inter'; g.fillStyle='#a49e92'; g.fillText(venue,w/2,795);
  g.strokeStyle=accent; g.lineWidth=5; g.strokeRect(14,14,w-28,h-28); }); }
function lightbox(canvas,wd,ht,x,y,z,ry){ const g=new THREE.Group(); g.position.set(x,y,z); g.rotation.y=ry; scene.add(g);
  const fr=new THREE.Mesh(new THREE.BoxGeometry(wd+0.08,ht+0.08,0.06),P(0x111111,0.35,0.6)); g.add(fr);
  const face=new THREE.Mesh(new THREE.PlaneGeometry(wd,ht),new THREE.MeshBasicMaterial({map:tex(canvas),color:new THREE.Color(1.15,1.15,1.15)})); face.position.z=0.032; g.add(face);
  const wsh=new THREE.Mesh(new THREE.PlaneGeometry(wd*2.2,ht*1.8),new THREE.MeshBasicMaterial({map:softTex,color:new THREE.Color(0.25,0.25,0.25),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false})); wsh.position.z=-0.02; g.add(wsh); return g; }

// ---------------- conference neon & ad surfaces ----------------
{ // right wall: Warsaw
  const c=neonLines([['CONVERSION CONF','900 210px "Big Shoulders Display", Impact','#c9f714',.36,34],['WARSAW · 24–25 MARCH 2027 · EXPO XXI','700 92px "Big Shoulders Display", Impact','#ff2a8a',.78,22]]);
  const m=glowMat(c,2.8); plane(6.2,1.27,m,11.96,3.5,2.4,-Math.PI/2); flick.push({m,base:2.8});
  // front wall over the door: Cyprus
  const c2=neonLines([['CYPRUS · LIMASSOL','900 190px "Big Shoulders Display", Impact','#2af5ff',.38,30],['6–7 SEPTEMBER 2027 · PARKLANE','700 96px "Big Shoulders Display", Impact','#ffd36a',.8,20]]);
  const m2=glowMat(c2,2.6); plane(4.6,0.94,m2,0,3.6,7.96,Math.PI); flick.push({m:m2,base:2.6});
  // posters by the door
  lightbox(chromePoster('WARSAW','24–25 MARCH 2027','EXPO XXI · POLAND','#c9f714'),0.74,1.06,-2.15,2.5,7.93,Math.PI);
  lightbox(chromePoster('CYPRUS','6–7 SEPTEMBER 2027','PARKLANE · LIMASSOL','#2af5ff'),0.74,1.06,2.15,2.75,7.93,Math.PI);
  // small neons
  const nr=glowMat(neonLines([['NO ROI — NO PARTY','900 150px "Big Shoulders Display", Impact','#ff3a3a',.5,26]],1400,260),2.4); plane(2.5,0.46,nr,-10.3,2.85,-7.96,0); flick.push({m:nr,base:2.4});
  const lips=cvs(512,400,(g)=>{ g.shadowColor='#ff2a8a'; g.shadowBlur=24; g.strokeStyle='#ff6ab0'; g.lineWidth=14; g.lineCap='round';
    for (let i=0;i<3;i++){ g.beginPath(); g.moveTo(80,200); g.bezierCurveTo(150,90,220,120,256,160); g.bezierCurveTo(292,120,362,90,432,200); g.bezierCurveTo(360,310,152,310,80,200); g.stroke(); g.beginPath(); g.moveTo(80,200); g.bezierCurveTo(200,230,312,230,432,200); g.stroke(); } });
  plane(0.9,0.7,glowMat(lips,2.4),11.96,2.75,-3.35,-Math.PI/2);
}
// LED video wall behind the DJ: Warsaw / Cyprus / AffLand slides with a pixel grid
// a clean video slide: flat colour type fitted to the panel, a thin rule, a dark gradient — no neon glow (it bloomed into white bars, Lana 16.12)
function ledSlide(top,bot,c1,c2,tag){ return cvs(1024,512,(g,w,h)=>{ const bg=g.createLinearGradient(0,0,w,h); bg.addColorStop(0,'#07060c'); bg.addColorStop(1,'#14081a'); g.fillStyle=bg; g.fillRect(0,0,w,h);
    g.textAlign='center'; g.textBaseline='middle'; const fit=(t,f,max)=>{ g.font=f; const W=g.measureText(t).width; if (W>max){ g.font=f.replace(/\d+px/,Math.floor(parseInt(f.match(/(\d+)px/)[1])*max/W)+'px'); } };
    g.fillStyle='rgba(255,255,255,.55)'; g.font='600 30px Inter'; g.fillText(tag,w/2,62);
    fit(top,'900 230px "Big Shoulders Display", Impact',w*0.88); g.fillStyle=c1; g.fillText(top,w/2,h*0.44);
    g.fillStyle=c1; g.fillRect(w*0.3,h*0.63,w*0.4,5);
    fit(bot,'800 92px "Big Shoulders Display", Impact',w*0.86); g.fillStyle=c2; g.fillText(bot,w/2,h*0.78); }); }
const ledWall=(()=>{ const slides=[
    ledSlide('CONVERSION CONF','WARSAW · 24–25.03.2027','#c9f714','#ffffff','AFFILIATE CONFERENCE'),
    ledSlide('CYPRUS','LIMASSOL · 6–7.09.2027','#2af5ff','#ffd36a','CONVERSION CONF'),
    ledSlide('AFTERPARTY','ONLY FOR FAMIGLIA','#ff2a8a','#ffffff','TONIGHT')].map(c=>tex(c));
  // Lana 17.12: the shader screen (pixel grid + wobble) read as striped garbage from the hall. Two plain textured layers, crossfaded: sharp, correct colour.
  box(3.05,1.62,0.08,P(0x0a0a0a,0.4,0.5),3.72,2.75,-7.95,{cast:false});
  const ma=new THREE.MeshBasicMaterial({map:slides[0],color:new THREE.Color(1.15,1.15,1.15),toneMapped:false}), mb=new THREE.MeshBasicMaterial({map:slides[1],color:new THREE.Color(1.15,1.15,1.15),transparent:true,opacity:0,toneMapped:false,depthWrite:false});
  plane(2.92,1.48,ma,3.72,2.75,-7.9,0); const pb=plane(2.92,1.48,mb,3.72,2.75,-7.895,0); pb.renderOrder=1;
  const m={uniforms:{a:{value:slides[0]},b:{value:slides[1]},k:{value:0},t:{value:0}}};
  let i=0, tt=0; animators.push((t,dt)=>{ tt+=dt; if (tt>6){ tt=0; i=(i+1)%slides.length; ma.map=mb.map; mb.map=slides[(i+1)%slides.length]; ma.needsUpdate=mb.needsUpdate=true; }
    const k=Math.min(1,Math.max(0,(tt-5.2)/0.8)); mb.opacity=k; const beat=RM?1:0.95+0.05*Math.pow(0.5+0.5*Math.sin(t*13),4); ma.color.setScalar(1.15*beat); mb.color.setScalar(1.15*beat); });
  return m; })();
// the TV over the bar end cuts to conference promo every few seconds
{ const promo=cvs(512,288,(g,w,h)=>{ g.fillStyle='#070707'; g.fillRect(0,0,w,h); g.fillStyle='#c9f714'; g.font='900 64px "Big Shoulders Display", Impact'; g.textAlign='center'; g.fillText('CONVERSION CONF',w/2,110);
    g.fillStyle='#fff'; g.font='700 34px "Big Shoulders Display", Impact'; g.fillText('WARSAW 24–25.03 · CYPRUS 6–7.09',w/2,170); g.fillStyle='#ff2a8a'; g.font='600 22px Inter'; g.fillText('2027 · TICKETS ON CONVERSION-CONF.COM',w/2,220); });
  const pm=plane(1.22,0.68,new THREE.MeshBasicMaterial({map:tex(promo),color:new THREE.Color(1.05,1.05,1.05)}),-7.2,3.3,-7.89,0); pm.visible=false;
  animators.push(t=>{ pm.visible=(t%14)>9; }); }

// ---------------- string lights over the hall ----------------
{ const strands=[[-6.2,-4.6],[-1.0,-1.0],[2.2,2.2],[5.2,5.4]]; const pts=[];
  for (const [z1,z2] of strands){ const a=new V3(-11.85,3.78,z1), b=new V3(11.85,3.78,z2); const N=56;
    const line=[]; for (let i=0;i<=N;i++){ const k=i/N; const p=new V3().lerpVectors(a,b,k); p.y-=Math.sin(k*Math.PI)*0.42; line.push(p); if (i%1===0 && i>0 && i<N) pts.push(p.clone().add(new V3(0,-0.05,0))); }
    const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints(line),new THREE.LineBasicMaterial({color:0x050505})); scene.add(l); }
  const bulbs=new THREE.InstancedMesh(new THREE.SphereGeometry(0.035,10,8),new THREE.MeshBasicMaterial({color:0xffffff}),pts.length);
  const mtx=new THREE.Matrix4(), col3=new THREE.Color();
  pts.forEach((p,i)=>{ mtx.makeTranslation(p.x,p.y,p.z); bulbs.setMatrixAt(i,mtx); bulbs.setColorAt(i,col3.setRGB(4.2,2.5,1.1)); });
  scene.add(bulbs); bulbs.userData.pts=pts;
  animators.push(t=>{ if (RM) return; for (let i=0;i<pts.length;i+=7){ const k=0.75+0.25*Math.sin(t*1.3+i); bulbs.setColorAt(i,col3.setRGB(4.2*k,2.5*k,1.1*k)); } bulbs.instanceColor.needsUpdate=true; }); }

// ---------------- disco ball + sparkles on every surface ----------------
{ const BP=new V3(4.0,3.5,-4.6);
  const ball=new THREE.Mesh(new THREE.IcosahedronGeometry(0.24,2),new THREE.MeshStandardMaterial({color:0xdddddd,metalness:1,roughness:0.08,flatShading:true,envMapIntensity:2.4,emissive:0x222222}));
  ball.position.copy(BP); scene.add(ball); cyl(0.005,0.005,0.45,M.black,BP.x,BP.y+0.45,BP.z,{cast:false});
  const SN=150, dirs=[], pos=new Float32Array(SN*3); for (let i=0;i<SN;i++){ const y=rnd(-0.95,0.35), a=rnd(0,Math.PI*2), r=Math.sqrt(1-y*y); dirs.push(new V3(Math.cos(a)*r,y,Math.sin(a)*r)); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const sp=new THREE.Points(g,new THREE.PointsMaterial({map:softTex,size:0.16,color:new THREE.Color(1.8,1.7,2.2),transparent:true,opacity:0.55,depthWrite:false,blending:THREE.AdditiveBlending})); scene.add(sp);
  const BX=[-11.9,11.9], BY=[0.02,4.16], BZ=[-7.9,7.9];
  animators.push((t,dt)=>{ const a=t*(RM?0.05:0.35); ball.rotation.y=a; const c=Math.cos(a), s=Math.sin(a);
    for (let i=0;i<SN;i++){ const d=dirs[i], dx=d.x*c-d.z*s, dz=d.x*s+d.z*c, dy=d.y;
      let k=1e9; if (dx) k=Math.min(k,((dx>0?BX[1]:BX[0])-BP.x)/dx); if (dy) k=Math.min(k,((dy>0?BY[1]:BY[0])-BP.y)/dy); if (dz) k=Math.min(k,((dz>0?BZ[1]:BZ[0])-BP.z)/dz);
      pos[i*3]=BP.x+dx*k; pos[i*3+1]=BP.y+dy*k; pos[i*3+2]=BP.z+dz*k; }
    g.attributes.position.needsUpdate=true; sp.material.opacity=0.38+0.2*Math.pow(0.5+0.5*Math.sin(t*13),3); }); }

// ---------------- LED dance floor ----------------
{ const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:{value:0}},
    vertexShader:`varying vec2 vUv; varying vec3 vW; void main(){ vUv=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader:`uniform float t; varying vec2 vUv; float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); }
      vec3 hsv(float h,float s,float v){ vec3 k=clamp(abs(mod(h*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.); return v*mix(vec3(1.),k,s); }
      void main(){ vec2 g=vUv*vec2(11.,8.); vec2 id=floor(g), f=fract(g); float r=h(id);
        float beat=floor(t*2.07); float on=step(0.55,fract(r*7.+beat*0.37)); float wave=0.5+0.5*sin(length(id-vec2(5.,4.))*0.9-t*3.);
        vec3 c=hsv(fract(r*0.3+beat*0.11+id.x*0.02),0.85,1.)*(on*0.65+wave*0.25);
        float edge=smoothstep(0.,0.07,f.x)*smoothstep(0.,0.07,f.y)*smoothstep(1.,0.93,f.x)*smoothstep(1.,0.93,f.y);
        gl_FragColor=vec4(c*edge*0.42,1.); }`});
  const fl=plane(4.4,3.2,m,4.0,0.009,-4.6,0,-Math.PI/2); fl.receiveShadow=false;
  animators.push(t=>{ m.uniforms.t.value=RM?0:t; }); }

// ---------------- AffLand look: low smoke over the floor + dust that lives in the light beams (matched to the HappyWan cutscenes) ----------------
{ const LOWQ=TOUCH||SET.quality==='low', fl=[];
  for (let i=0;i<(LOWQ?26:62);i++){ const x=rnd(-11,11), z=rnd(-7.2,7.2), hi=i%3===2;   // every third layer drifts at head height: the room is filled, not just the floor
    const s=new THREE.Sprite(new THREE.SpriteMaterial({map:smokeTex,color:hi?new THREE.Color(0.5,0.47,0.42):new THREE.Color(0.4,0.5,0.53),transparent:true,opacity:hi?rnd(0.08,0.14):rnd(0.15,0.25),depthWrite:false}));
    s.position.set(x,hi?rnd(1.5,2.4):rnd(0.25,0.9),z); s.scale.set(rnd(3.5,6),rnd(1.1,1.8),1); s.renderOrder=2; scene.add(s); fl.push({s,x,z,ph:rnd(0,9),o:s.material.opacity}); }
  animators.push(t=>{ if (RM) return; for (const f of fl){ f.s.position.x=f.x+Math.sin(t*0.06+f.ph)*1.4; f.s.position.z=f.z+Math.cos(t*0.05+f.ph)*0.9; f.s.material.rotation=t*0.015+f.ph; f.s.material.opacity=f.o*(0.75+0.25*Math.sin(t*0.3+f.ph)); } });
  let bd=null, bdV=null, bdS=null;
  const build=()=>{ const src=beams.filter(b=>b.material.uniforms&&b.material.uniforms.op.value<0.2&&b.parent===scene); if (!src.length) return;
    for (const b of src) b.material.uniforms.op.value*=1.45;   // denser air → the lamp cones read as real volumetric light
    const N=LOWQ?520:1800, pos=new Float32Array(N*3); bdV=new Float32Array(N); bdS=[]; const v=new THREE.Vector3();
    for (let i=0;i<N;i++){ const b=src[i%src.length], P=b.geometry.parameters, u=Math.sqrt(Math.random())*0.92+0.04, a=Math.random()*6.283, r=u*P.radius*Math.sqrt(Math.random())*0.85;
      b.updateMatrixWorld(); v.set(Math.cos(a)*r,-u*P.height,Math.sin(a)*r).applyMatrix4(b.matrixWorld); pos.set([v.x,v.y,v.z],i*3); bdV[i]=rnd(0.4,1); bdS.push([v.x,v.y,v.z]); }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3));
    bd=new THREE.Points(g,new THREE.PointsMaterial({map:softTex,size:0.014,color:new THREE.Color(2.8,2.4,1.8),transparent:true,opacity:0.9,depthWrite:false,blending:THREE.AdditiveBlending})); scene.add(bd); };
  animators.push((t,dt)=>{ if (!bd){ if (t>2.5) build(); return; } if (RM) return; const pa=bd.geometry.attributes.position;
    for (let i=0;i<bdS.length;i++){ const o=bdS[i], k=bdV[i]; pa.setXYZ(i,o[0]+Math.sin(t*0.21*k+i)*0.09,o[1]+Math.sin(t*0.13*k+i*1.7)*0.12,o[2]+Math.cos(t*0.17*k+i)*0.09); }
    pa.needsUpdate=true; bd.material.opacity=0.78+0.14*Math.sin(t*0.7); }); }

// Lana 17.12: more smoke — a fog machine on the dance floor puffs every ~14 s, and cigarette wisps rise from the booths
{ const LOWQ=TOUCH||SET.quality==='low', fog=[], wisp=[];
  for (let i=0;i<(LOWQ?10:22);i++){ const s=new THREE.Sprite(new THREE.SpriteMaterial({map:smokeTex,color:new THREE.Color(0.62,0.6,0.66),transparent:true,opacity:0,depthWrite:false})); s.renderOrder=2; scene.add(s); fog.push({s,t:99,l:1,vx:0,vz:0}); }
  let fogT=4, fi=0;
  for (const [x,z] of [[-8.6,-5.2],[-8.4,3.6],[7.6,3.4],[-1.2,-6.6]]) for (let k=0;k<(LOWQ?3:5);k++){ const s=new THREE.Sprite(new THREE.SpriteMaterial({map:smokeTex,color:new THREE.Color(0.7,0.66,0.6),transparent:true,opacity:0,depthWrite:false})); scene.add(s); wisp.push({s,x,z,ph:k/5}); }
  animators.push((t,dt)=>{ if (RM) return; fogT-=dt; if (fogT<0){ fogT=13+Math.random()*4; for (let k=0;k<(LOWQ?5:9);k++){ const f=fog[fi++%fog.length]; f.t=-k*0.12; f.l=5+Math.random()*3; f.vx=(Math.random()-0.5)*0.5; f.vz=0.6+Math.random()*0.6; f.s.position.set(4+(Math.random()-0.5)*1.2,0.25,-6.6); } }
    for (const f of fog){ f.t+=dt; if (f.t<0||f.t>f.l){ f.s.material.opacity=0; continue; } const k=f.t/f.l; f.s.position.x+=f.vx*dt; f.s.position.z+=f.vz*dt*(1-k); f.s.position.y=0.25+k*0.8; const sc=1.2+k*4.5; f.s.scale.set(sc*1.5,sc*0.7,1); f.s.material.rotation=f.t*0.1; f.s.material.opacity=0.3*Math.min(1,f.t*3)*(1-k); }
    for (const w of wisp){ const k=(t*0.12+w.ph)%1; w.s.position.set(w.x+Math.sin(t*0.7+w.ph*9)*0.12*k,1.05+k*1.9,w.z+Math.cos(t*0.5+w.ph*7)*0.1*k); const sc=0.15+k*0.9; w.s.scale.set(sc,sc*1.8,1); w.s.material.rotation=k*2+w.ph; w.s.material.opacity=0.16*Math.sin(Math.PI*k); } }); }

// ---------------- lit haze under the ceiling ----------------
{ const hz=[]; for (let i=0;i<24;i++){ const x=rnd(-10,10), z=rnd(-7,7); const pink=x>1&&z<-1;
    const s=new THREE.Sprite(new THREE.SpriteMaterial({map:smokeTex,color:pink?new THREE.Color(0.9,0.25,0.6):new THREE.Color(0.75,0.5,0.28),transparent:true,opacity:rnd(0.08,0.13),depthWrite:false,blending:THREE.AdditiveBlending}));
    s.position.set(x,rnd(2.6,3.7),z); s.scale.set(rnd(4,7),rnd(2,3.2),1); scene.add(s); hz.push({s,ph:rnd(0,9),x,z}); }
  animators.push(t=>{ if (RM) return; for (const h of hz){ h.s.position.x=h.x+Math.sin(t*0.05+h.ph)*1.2; h.s.position.z=h.z+Math.cos(t*0.04+h.ph)*0.8; h.s.material.rotation=t*0.02+h.ph; } }); }

// ---------------- more furniture & life in the pub ----------------
function pottedPlant(x,z,s=1,potCol=0x151515){ const g=new THREE.Group(); g.position.set(x,0,z); g.scale.setScalar(s); scene.add(g);
  const pot=new THREE.Mesh(new THREE.CylinderGeometry(0.22,0.16,0.42,20),P(potCol,0.35,0.2)); pot.position.y=0.21; pot.castShadow=true; g.add(pot);
  const soil=new THREE.Mesh(new THREE.CylinderGeometry(0.2,0.2,0.02,16),P(0x1a120c,1)); soil.position.y=0.41; g.add(soil);
  const leaf=P(0x1f4a22,0.55,0,{side:THREE.DoubleSide}), leaf2=P(0x2d6a2e,0.5,0,{side:THREE.DoubleSide});
  const lg=new THREE.SphereGeometry(0.16,10,8); lg.scale(1,0.08,0.42); lg.translate(0.16,0,0);
  for (let i=0;i<13;i++){ const a=i/13*Math.PI*2+rnd(-0.2,0.2); const st=new THREE.Group(); st.position.y=0.42; st.rotation.y=a; g.add(st);
    const stem=new THREE.Mesh(new THREE.CylinderGeometry(0.008,0.01,0.5+rnd(0,0.5),6),leaf); const L=stem.geometry.parameters.height; stem.position.set(0,L/2,0); stem.rotation.z=-rnd(0.15,0.6); st.add(stem);
    const lf=new THREE.Mesh(lg,i%2?leaf:leaf2); const tip=new V3(0,L,0).applyEuler(stem.rotation); lf.position.copy(tip); lf.rotation.z=-rnd(0.2,0.9); lf.scale.setScalar(rnd(1,1.6)); lf.castShadow=true; st.add(lf); }
  col(x-0.24*s,z-0.24*s,x+0.24*s,z+0.24*s); return g; }
pottedPlant(-3.35,7.5); pottedPlant(3.35,7.5,1.05,0x3a2414); pottedPlant(11.45,-3.35,1.1); pottedPlant(-11.4,-7.45,1.15,0x3a2414);

// jukebox by the door
const juke=(()=>{ const g=new THREE.Group(); g.position.set(-2.3,0,7.55); g.rotation.y=Math.PI; scene.add(g);
  const wood=P(0x3a1a0c,0.35,0.1,{envMapIntensity:0.6}), chrome=P(0xdddddd,0.12,1,{envMapIntensity:1.4});
  const body=new THREE.Mesh(new THREE.BoxGeometry(0.82,1.05,0.55),wood); body.position.y=0.52; body.castShadow=true; g.add(body);
  const top=new THREE.Mesh(new THREE.CylinderGeometry(0.41,0.41,0.55,28,1,false,-Math.PI/2,Math.PI),wood); top.rotation.x=Math.PI/2; top.rotation.z=Math.PI/2; top.position.set(0,1.05,0); g.add(top);
  const arch=new THREE.Mesh(new THREE.TorusGeometry(0.36,0.035,10,30,Math.PI),emis(0xff8a2a,3)); arch.position.set(0,1.05,0.28); g.add(arch);
  const arch2=new THREE.Mesh(new THREE.TorusGeometry(0.29,0.025,10,30,Math.PI),emis(0xff2a8a,3)); arch2.position.set(0,1.05,0.28); g.add(arch2);
  for (const sx of [-0.36,0.36]){ const tube=new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.03,0.95,12),emis(0x2af5ff,3)); tube.position.set(sx,0.55,0.27); g.add(tube); }
  const win=new THREE.Mesh(new THREE.PlaneGeometry(0.5,0.3),new THREE.MeshBasicMaterial({map:tex(cvs(256,160,(c,w,h)=>{ c.fillStyle='#1a0e06'; c.fillRect(0,0,w,h); for (let i=0;i<6;i++){ c.fillStyle=i%2?'#e8c070':'#f3efe6'; c.fillRect(20+i*38,30,26,100); c.fillStyle='#7a1a10'; c.font='700 12px Inter'; c.fillText('A'+(i+1),24+i*38,145);} })),color:new THREE.Color(1.6,1.4,1.1)}));
  win.position.set(0,0.82,0.28); g.add(win);
  const grill=new THREE.Mesh(new THREE.PlaneGeometry(0.56,0.36),P(0x2a1408,0.5,0.3)); grill.position.set(0,0.35,0.28); g.add(grill);
  for (let i=0;i<7;i++){ const b=new THREE.Mesh(new THREE.BoxGeometry(0.58,0.012,0.012),chrome); b.position.set(0,0.2+i*0.05,0.285); g.add(b); }
  const glow=new THREE.Mesh(new THREE.PlaneGeometry(1.6,1.4),new THREE.MeshBasicMaterial({map:softTex,color:new THREE.Color(0.7,0.3,0.1),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false})); glow.rotation.x=-Math.PI/2; glow.position.set(0,0.012,0.6); g.add(glow);
  col(-2.75,7.25,-1.85,7.9); return {arch,arch2,glow,party:0}; })();
// arcade cabinet
const arcade=(()=>{ const g=new THREE.Group(); g.position.set(2.3,0,7.5); g.rotation.y=Math.PI; scene.add(g);
  const cab=P(0x0d0d14,0.4,0.2);
  const side=(sx)=>{ const s=new THREE.Mesh(new THREE.BoxGeometry(0.04,1.85,0.7),cab); s.position.set(sx,0.92,0); g.add(s); const st=new THREE.Mesh(new THREE.BoxGeometry(0.045,1.8,0.02),emis(0xff2a8a,3)); st.position.set(sx,0.92,0.34); g.add(st); };
  side(-0.32); side(0.32);
  const back=new THREE.Mesh(new THREE.BoxGeometry(0.62,1.85,0.04),cab); back.position.set(0,0.92,-0.33); g.add(back);
  const base=new THREE.Mesh(new THREE.BoxGeometry(0.62,0.95,0.55),cab); base.position.set(0,0.48,0.05); g.add(base);
  const panel=new THREE.Mesh(new THREE.BoxGeometry(0.62,0.05,0.28),P(0x1a1a24,0.5)); panel.position.set(0,1.0,0.26); panel.rotation.x=0.25; g.add(panel);
  const stick=new THREE.Mesh(new THREE.SphereGeometry(0.03,10,8),emis(0xff2020,2)); stick.position.set(-0.12,1.07,0.28); g.add(stick);
  for (let i=0;i<4;i++){ const b=new THREE.Mesh(new THREE.CylinderGeometry(0.02,0.02,0.02,12),emis([0xc9f714,0x2af5ff,0xff2a8a,0xffd36a][i],2.5)); b.position.set(0.05+(i%2)*0.07,1.06,0.24+(i>1?0.06:0)); g.add(b); }
  const scC=document.createElement('canvas'); scC.width=256; scC.height=200; const scT=new THREE.CanvasTexture(scC); scT.encoding=THREE.sRGBEncoding;
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(0.5,0.4),new THREE.MeshBasicMaterial({map:scT,color:new THREE.Color(1.8,1.8,1.8)})); scr.position.set(0,1.35,0.12); scr.rotation.x=-0.18; g.add(scr);
  const mq=new THREE.Mesh(new THREE.PlaneGeometry(0.58,0.16),glowMat(glowText('AFF FIGHTER','900 150px "Big Shoulders Display", Impact','#c9f714',1024,260,20),2.6)); mq.position.set(0,1.75,0.2); g.add(mq);
  let ft=0; animators.push((t,dt)=>{ ft+=dt; if (ft<0.12) return; ft=0; const c=scC.getContext('2d'); c.fillStyle='#08060e'; c.fillRect(0,0,256,200);
    c.fillStyle='#ff2a8a'; c.fillRect(0,150,256,4); for (let i=0;i<16;i++){ c.fillStyle='rgba(255,255,255,.4)'; c.fillRect((i*37+t*40)%256,(i*53)%140,2,2); }
    const k=Math.sin(t*4); c.fillStyle='#c9f714'; c.fillRect(70+k*10,108,22,42); c.fillRect(66+k*10,96,30,14); c.fillStyle='#ff4a4a'; c.fillRect(160-k*10,104,26,46); c.fillRect(156-k*10,92,34,14);
    c.fillStyle='#fff'; c.font='700 16px monospace'; c.fillText('1UP 31400  HI 999999',12,22); if ((t*2|0)%2){ c.fillStyle='#ffd36a'; c.fillText('INSERT COIN',70,70); } scT.needsUpdate=true; });
  col(1.95,7.15,2.65,7.9); return g; })();
// coat rack with hats + umbrella stand
{ const g=new THREE.Group(); g.position.set(-1.45,0,7.6); scene.add(g); const w=P(0x2a170c,0.45);
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.025,0.03,1.85,10),w); pole.position.y=0.93; g.add(pole);
  for (let i=0;i<4;i++){ const f=new THREE.Mesh(new THREE.CylinderGeometry(0.015,0.015,0.34,6),w); f.position.set(Math.cos(i*1.57)*0.12,0.05,Math.sin(i*1.57)*0.12); f.rotation.z=Math.PI/2; f.rotation.y=-i*1.57; g.add(f);
    const h=new THREE.Mesh(new THREE.CylinderGeometry(0.01,0.01,0.2,6),w); h.position.set(Math.cos(i*1.57+0.6)*0.09,1.72,Math.sin(i*1.57+0.6)*0.09); h.rotation.z=0.9; h.rotation.y=-(i*1.57+0.6); g.add(h); }
  const coat=new THREE.Mesh(new THREE.CylinderGeometry(0.12,0.24,1.0,14,1,true),P(0x2b2620,0.9,0,{side:THREE.DoubleSide})); coat.position.set(0.08,1.22,0.08); g.add(coat); coat.castShadow=true;
  const hat=(y,c)=>{ const brim=new THREE.Mesh(new THREE.CylinderGeometry(0.17,0.17,0.012,20),P(c,0.7)); brim.position.set(-0.05,y,-0.08); brim.rotation.x=0.2; g.add(brim); const crown=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.1,0.1,20),P(c,0.7)); crown.position.set(-0.05,y+0.055,-0.07); crown.rotation.x=0.2; g.add(crown); const band=new THREE.Mesh(new THREE.CylinderGeometry(0.101,0.101,0.025,20),P(0x0a0a0a,0.5)); band.position.copy(crown.position).y-=0.03; band.rotation.x=0.2; g.add(band); };
  hat(1.86,0x1a1a1a); hat(1.68,0x4a3a2a);
  const us=cyl(0.12,0.11,0.5,P(0x1d2024,0.3,0.8),1.45,0.25,7.62); for (let i=0;i<3;i++){ const u=cyl(0.012,0.012,0.85,P([0x0a0a0a,0x5a0a14,0x0a1a3a][i],0.5),1.45+(i-1)*0.05,0.6,7.62+((i%2)-0.5)*0.05); u.rotation.z=(i-1)*0.12; }
  col(-1.65,7.4,-1.25,7.9); col(1.3,7.45,1.6,7.85); }
// kegs and crates at the bar end
{ const st=P(0xb8bcc2,0.25,0.9,{envMapIntensity:1}), rb=P(0x2a2b2f,0.4,0.8);
  for (const [x,z,ry] of [[-10.95,3.9,0],[-10.38,3.9,0.5]]){ cyl(0.23,0.23,0.6,st,x,0.3,z,{seg:24}); for (const y of [0.06,0.54]) cyl(0.235,0.235,0.04,rb,x,y,z,{seg:24}); cyl(0.04,0.04,0.06,rb,x,0.63,z); }
  cyl(0.23,0.23,0.6,st,-10.66,0.9,3.9,{seg:24}).rotation.z=Math.PI/2;
  const crate=P(0x5a3a1c,0.8); for (const [x,y,z] of [[-9.85,0.17,3.95],[-9.85,0.5,3.95]]){ box(0.45,0.32,0.36,crate,x,y,z); for (let i=0;i<4;i++) cyl(0.035,0.035,0.26,P(0x1d4a22,0.15),x-0.15+i*0.1,y+0.29,z,{cast:false}); }
  col(-11.25,3.6,-9.6,4.2); }
// a wine-glass rack hanging over the bar, a cash register, lemons, a shaker
{ const glass=new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:0.04,transparent:true,opacity:0.32,clearcoat:1,envMapIntensity:1.6});
  const prof=[[0,0],[0.035,0.002],[0.035,0.008],[0.004,0.015],[0.004,0.09],[0.03,0.11],[0.04,0.16],[0.036,0.2],[0.034,0.2]].map(([x,y])=>new THREE.Vector2(x,y)); const gg=new THREE.LatheGeometry(prof,14);
  for (const [z1,z2] of [[-3.7,-2.25],[-0.95,0.75]]){ box(0.5,0.04,z2-z1+0.2,M.darkWood,-9.0,2.55,(z1+z2)/2,{cast:false}); for (const zz of [z1-0.05,z2+0.05]) cyl(0.006,0.006,H-2.55,M.black,-9.0,(H+2.55)/2,zz,{cast:false});
    for (let z=z1; z<=z2; z+=0.13) for (const x of [-9.12,-8.88]){ const m=new THREE.Mesh(gg,glass); m.position.set(x,2.53,z); m.rotation.x=Math.PI; scene.add(m); } }
  const reg=new THREE.Group(); reg.position.set(-9.05,1.12,2.6); reg.rotation.y=Math.PI/2; scene.add(reg);
  const rb=new THREE.Mesh(new THREE.BoxGeometry(0.36,0.16,0.3),P(0x8a6a2a,0.3,0.9)); rb.position.y=0.08; reg.add(rb);
  const rd=new THREE.Mesh(new THREE.BoxGeometry(0.28,0.12,0.05),P(0x1a1a1a,0.4)); rd.position.set(0,0.24,-0.1); rd.rotation.x=-0.4; reg.add(rd);
  const rn=new THREE.Mesh(new THREE.PlaneGeometry(0.22,0.07),new THREE.MeshBasicMaterial({map:tex(glowText('$ 1 300','700 120px monospace','#c9f714',512,160,8)),transparent:true,color:new THREE.Color(1.8,1.8,1.8)})); rn.position.set(0,0.245,-0.072); rn.rotation.x=-0.4; reg.add(rn);
  cyl(0.11,0.08,0.06,P(0xd8d8d8,0.15,1),-8.95,1.15,-0.55,{cast:false}); for (let i=0;i<6;i++){ const l=new THREE.Mesh(new THREE.SphereGeometry(0.03,10,8),P(i%2?0xe8d020:0x6ab82a,0.5)); l.position.set(-8.95+rnd(-0.05,0.05),1.2,-0.55+rnd(-0.05,0.05)); l.scale.set(1,0.85,1.2); scene.add(l); }
  cyl(0.035,0.04,0.2,P(0xe0e0e0,0.1,1),-8.9,1.22,1.25,{cast:false}); cyl(0.02,0.035,0.06,P(0xe0e0e0,0.1,1),-8.9,1.35,1.25,{cast:false}); }
// persian rug in the lounge
const rugCanvas=(base,accent,gold)=>cvs(512,384,(g,w,h)=>{ g.fillStyle=base; g.fillRect(0,0,w,h); g.strokeStyle=gold; g.lineWidth=10; g.strokeRect(14,14,w-28,h-28); g.lineWidth=3; g.strokeRect(34,34,w-68,h-68);
  for (let i=0;i<40;i++){ g.fillStyle=i%2?gold:accent; g.fillRect(40+i*11.2,22,5,5); g.fillRect(40+i*11.2,h-27,5,5); }
  g.save(); g.translate(w/2,h/2); for (let r=0;r<6;r++){ g.rotate(Math.PI/3); g.fillStyle=accent; g.beginPath(); g.ellipse(48,0,52,16,0,0,7); g.fill(); g.fillStyle=gold; g.beginPath(); g.ellipse(70,0,14,6,0,0,7); g.fill(); }
  g.fillStyle=gold; g.beginPath(); g.arc(0,0,26,0,7); g.fill(); g.restore();
  for (let i=0;i<3000;i++){ g.fillStyle=`rgba(0,0,0,${rnd(0,.12)})`; g.fillRect(rnd(0,w),rnd(0,h),1,2); } });
{ const r=plane(3.4,2.3,new THREE.MeshStandardMaterial({map:tex(rugCanvas('#4a0c12','#0f2a3a','#c89a40')),roughness:0.95}),-8.2,0.005,6.45,0,-Math.PI/2); r.receiveShadow=true; }
// ashtrays with cigarette smoke in two booths
for (const z of [2.4+0.25,6.0-0.25]){ cyl(0.06,0.05,0.025,P(0x9aa0a8,0.15,0.2,{transparent:true,opacity:0.8}),10.75,0.79,z,{cast:false}); const cg=cyl(0.005,0.005,0.08,P(0xf0ece0,0.8),10.78,0.81,z,{cast:false}); cg.rotation.z=1.4;
  const tip=new THREE.Sprite(new THREE.SpriteMaterial({map:softTex,color:new THREE.Color(5,1.2,0.3),blending:THREE.AdditiveBlending,depthWrite:false})); tip.scale.set(0.03,0.03,1); tip.position.set(10.82,0.81,z); scene.add(tip);
  emitters.push(emitter(10.82,0.83,z,0xcfc8c0,1.1,0.25,0.2,3.0)); }
// wall clock showing the game time
const wallClock=(()=>{ const g=new THREE.Group(); g.position.set(-11.95,3.0,6.6); g.rotation.y=Math.PI/2; scene.add(g);
  const face=new THREE.Mesh(new THREE.CylinderGeometry(0.32,0.32,0.04,32),P(0xe8e0cc,0.7)); face.rotation.x=Math.PI/2; g.add(face);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(0.32,0.025,10,32),M.brass); g.add(rim);
  for (let i=0;i<12;i++){ const tk=new THREE.Mesh(new THREE.BoxGeometry(0.015,0.05,0.01),M.black); tk.position.set(Math.sin(i/12*Math.PI*2)*0.26,Math.cos(i/12*Math.PI*2)*0.26,0.025); tk.rotation.z=-i/12*Math.PI*2; g.add(tk); }
  const hand=(l,w)=>{ const p=new THREE.Group(); p.position.z=0.03; const m=new THREE.Mesh(new THREE.BoxGeometry(w,l,0.008),M.black); m.position.y=l/2; p.add(m); g.add(p); return p; };
  const hh=hand(0.15,0.02), mh=hand(0.23,0.012);
  animators.push(()=>{ const mn=S.gameMin; mh.rotation.z=-(mn%60)/60*Math.PI*2; hh.rotation.z=-((mn/60)%12)/12*Math.PI*2; }); return g; })();

// poker seats: five men all around the table as in the film (poker_reveal); the side by the door stays free for the heroine (Lana 16.12)
const PK_SEAT_H=0.44, PK_T={x:-9.2,z:-10.25}, PK_SEATS=[60,120,180,240,300].map(d=>{ const a=d*Math.PI/180, dx=Math.cos(a), dz=Math.sin(a), r=1/Math.hypot(dx/1.15,dz/0.7)+0.56;
  const x=PK_T.x+dx*r, z=PK_T.z+dz*r; return [x,z,Math.atan2(PK_T.x-x,PK_T.z-z)]; });
// ---------------- secret poker room behind the bookcase ----------------
const PK={x1:-11.85,x2:-4.5,z1:-12.35,z2:-8.0,h:3.1};
const damask=cvs(512,512,(g,w,h)=>{ g.fillStyle='#12301f'; g.fillRect(0,0,w,h);
  for (let y=0;y<4;y++) for (let x=0;x<4;x++){ g.save(); g.translate(x*128+(y%2?64:0)+64,y*128+64); g.strokeStyle='rgba(200,154,64,.55)'; g.lineWidth=3;
    g.beginPath(); g.moveTo(0,-48); g.bezierCurveTo(34,-30,34,10,0,48); g.bezierCurveTo(-34,10,-34,-30,0,-48); g.stroke(); g.beginPath(); g.arc(0,0,10,0,7); g.stroke(); g.beginPath(); g.moveTo(-20,-6); g.quadraticCurveTo(0,-26,20,-6); g.stroke(); g.restore(); } });
const pokerOpen={k:XS.door?1:0, target:XS.door?1:0};
let pokerDoorCol, pokerDoorOpenCol, bookcase;
// a new game hides the poker room again (the tournament itself and its promo code stay one per player)
function resetSecretDoor(){ XS.door=false; saveXS(); pokerOpen.k=pokerOpen.target=0; if (pokerDoorCol){ pokerDoorCol.off=false; pokerDoorOpenCol.off=true; } }
{ const wallM=(w,h)=>{ const m=new THREE.MeshStandardMaterial({map:tex(damask,[w/1.6,h/1.6]),roughness:0.95,envMapIntensity:0.04}); return m; };
  const cx=(PK.x1+PK.x2)/2, cz=(PK.z1+PK.z2)/2, W=PK.x2-PK.x1+0.3, D=PK.z2-PK.z1+0.3;
  // floor carpet + ceiling
  const carpet=cvs(512,512,(g,w,h)=>{ g.fillStyle='#3a0a10'; g.fillRect(0,0,w,h); g.strokeStyle='rgba(200,154,64,.35)'; g.lineWidth=2; for (let i=0;i<8;i++) for (let j=0;j<8;j++){ g.save(); g.translate(i*64+32,j*64+32); g.rotate(Math.PI/4); g.strokeRect(-14,-14,28,28); g.restore(); }
    for (let i=0;i<4000;i++){ g.fillStyle=`rgba(0,0,0,${rnd(0,.15)})`; g.fillRect(rnd(0,w),rnd(0,h),1,1); } });
  plane(W,D,new THREE.MeshStandardMaterial({map:tex(carpet,[W/1.4,D/1.4]),roughness:0.95,envMapIntensity:0.05}),cx,0.002,cz,0,-Math.PI/2);
  plane(W,D,M.ceil,cx,PK.h,cz,0,Math.PI/2);
  // walls (facing inward)
  plane(PK.x2-PK.x1+0.2,PK.h,wallM(7.5,3.1),cx,PK.h/2,-12.48,0);                       // back
  plane(D,PK.h,wallM(4.6,3.1),-11.99,PK.h/2,cz,Math.PI/2);                               // left
  plane(D,PK.h,wallM(4.6,3.1),-4.03,PK.h/2,cz,-Math.PI/2);                               // right (office wall's back)
  plane(5.65,PK.h,wallM(5.6,3.1),-9.175,PK.h/2,-8.02,Math.PI);                           // front, left of door
  plane(1.15,PK.h,wallM(1.2,3.1),-4.775,PK.h/2,-8.02,Math.PI);                           // front, right of door
  plane(1.0,PK.h-2.3,wallM(1,0.8),-5.85,2.3+(PK.h-2.3)/2,-8.02,Math.PI);                 // lintel
  plane(1.0,H-PK.h,M.ceil,-5.85,PK.h+(H-PK.h)/2,-8.03,Math.PI);
  // wainscot
  const wn=P(0x1a0d07,0.45);
  box(PK.x2-PK.x1,1.0,0.04,wn,cx,0.5,-12.46,{cast:false}); box(0.04,1.0,D-0.3,wn,-11.97,0.5,cz,{cast:false}); box(0.04,1.0,D-0.3,wn,-4.05,0.5,cz,{cast:false});
  box(5.6,1.0,0.04,wn,-9.2,0.5,-8.04,{cast:false}); box(1.1,1.0,0.04,wn,-4.8,0.5,-8.04,{cast:false});
  for (const [x1,z1,x2,z2] of [[-11.95,-12.44,-4.07,-12.44],[-11.95,-12.44,-11.95,-8.06],[-4.07,-12.44,-4.07,-8.06]]){ const L=Math.hypot(x2-x1,z2-z1); const b=box(L,0.05,0.07,M.brass,(x1+x2)/2,1.02,(z1+z2)/2,{cast:false}); b.rotation.y=Math.atan2(-(z2-z1),x2-x1); }
  // colliders: room shell
  col(-12.5,-13,-11.85,-8); col(-12.5,-13,-4.4,-12.35);
  // bookcase door (hall side) on a hinge at x=-6.35
  bookcase=new THREE.Group(); bookcase.position.set(-6.35,0,-8.0); scene.add(bookcase);
  const bc=new THREE.Group(); bookcase.add(bc); const dw=M.darkWood;
  const bx2=(w,h,d,m,x,y,z)=>{ const me=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m); me.position.set(x,y,z); me.castShadow=true; me.receiveShadow=true; bc.add(me); return me; };
  bx2(1.0,2.3,0.04,dw,0.5,1.15,-0.12); bx2(0.05,2.3,0.3,dw,0.025,1.15,0); bx2(0.05,2.3,0.3,dw,0.975,1.15,0); bx2(1.0,0.06,0.3,dw,0.5,2.27,0); bx2(1.0,0.08,0.3,dw,0.5,0.04,0);
  const bookCols=[0x5a0a14,0x0f2a3a,0x1d3a1a,0x3a2a14,0x1a1a1a,0x6a4a1a,0x2a0a2a,0x7a6a50];
  const bookG=new THREE.BoxGeometry(1,1,1); let bi=0; const bookM=new THREE.InstancedMesh(bookG,new THREE.MeshStandardMaterial({roughness:0.7}),120); const mtx=new THREE.Matrix4(), q=new THREE.Quaternion(), sc=new V3(), ps=new V3(), c3=new THREE.Color();
  for (const y of [0.1,0.55,1.0,1.45,1.9]){ bx2(0.92,0.03,0.27,dw,0.5,y-0.015+(y===0.1?0:0),0); let x=0.07; while (x<0.92 && bi<120){ const tw=rnd(0.03,0.06), th=rnd(0.26,0.38); const tilt=(rnd()<0.08)?0.2:0;
      q.setFromEuler(new THREE.Euler(0,0,tilt)); ps.set(x+tw/2,y+th/2+0.003,rnd(-0.02,0.03)); sc.set(tw,th,0.2); mtx.compose(ps,q,sc); bookM.setMatrixAt(bi,mtx); bookM.setColorAt(bi,c3.setHex(bookCols[(Math.random()*bookCols.length)|0]).multiplyScalar(rnd(0.6,1.1))); bi++; x+=tw+0.004+(tilt?0.03:0); } }
  bookM.count=bi; bookM.castShadow=true; bc.add(bookM);
  const lever=bx2(0.045,0.34,0.22,P(0xb8121c,0.5),0.62,1.62,0.07); lever.rotation.z=-0.12; lever.material=P(0xb8121c,0.4,0,{emissive:0x400008});
  bc.position.z=0; // body straddles the wall line
  pokerDoorCol=(col(-6.45,-8.4,-5.25,-7.8),cols[cols.length-1]); pokerDoorOpenCol=(col(-6.6,-9.1,-6.2,-8.05),cols[cols.length-1]);
  pokerDoorCol.off=!!XS.door; pokerDoorOpenCol.off=!XS.door;
  animators.push((t,dt)=>{ pokerOpen.k+=(pokerOpen.target-pokerOpen.k)*Math.min(1,dt*2.2); bookcase.rotation.y=pokerOpen.k*1.5; });
  // poker table
  const T={x:-9.2,z:-10.25};
  const tg=new THREE.Group(); tg.position.set(T.x,-0.07,T.z); scene.add(tg);   // table top at 0.76, so seated players show above it
  const felt=new THREE.Mesh(new THREE.CylinderGeometry(1,1,0.05,40),P(0x0d4a2c,0.95)); felt.scale.set(1.15,1,0.7); felt.position.y=0.8; felt.receiveShadow=true; tg.add(felt);
  const rail=new THREE.Mesh(new THREE.TorusGeometry(1,0.07,10,48),P(0x2a1408,0.3,0.1,{envMapIntensity:0.6})); rail.scale.set(1.15,0.7,1); rail.rotation.x=Math.PI/2; rail.position.y=0.83; tg.add(rail);
  const ped=new THREE.Mesh(new THREE.CylinderGeometry(0.25,0.45,0.78,20),P(0x1a0d07,0.4)); ped.position.y=0.39; tg.add(ped);
  const feltLine=new THREE.Mesh(new THREE.TorusGeometry(0.62,0.006,6,48),emis(0xc89a40,1.3)); feltLine.scale.set(1.2,0.6,1); feltLine.rotation.x=Math.PI/2; feltLine.position.y=0.83; tg.add(feltLine);
  // chips, cards on the felt
  const chipCols=[0xb8121c,0x10305a,0x111111,0xe8e2d2,0xc9a040];
  for (const [cxp,czp,n] of [[0.55,0.35,9],[-0.1,0.42,6],[0.25,-0.35,12],[-0.6,-0.25,7],[0.0,0.0,14]]){ for (let i=0;i<n;i++){ const c=new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.03,0.008,16),P(chipCols[(i+n)%5],0.4)); c.position.set(cxp+rnd(-0.004,0.004),0.83+i*0.0085,czp+rnd(-0.004,0.004)); tg.add(c); } }
  const cardM=P(0xf3efe6,0.6), backM=P(0x7a1018,0.5);
  for (let i=0;i<5;i++){ const c=new THREE.Mesh(new THREE.BoxGeometry(0.07,0.002,0.1),i<3?cardM:backM); c.position.set(-0.24+i*0.09,0.828,-0.02); tg.add(c); }
  col(T.x-1.2,T.z-0.78,T.x+1.2,T.z+0.78);
  // chairs
  const chair=(x,z,ry,sh=0.5)=>{ const g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=ry; scene.add(g);
    const s=new THREE.Mesh(new THREE.BoxGeometry(0.46,0.08,0.44),M.leather); s.position.y=sh-0.04; g.add(s); const bk=new THREE.Mesh(new THREE.BoxGeometry(0.46,0.5,0.07),M.leather); bk.position.set(0,sh+0.25,-0.225); g.add(bk);
    for (const [lx,lz] of [[-0.2,-0.18],[0.2,-0.18],[-0.2,0.18],[0.2,0.18]]){ const l=new THREE.Mesh(new THREE.CylinderGeometry(0.02,0.018,sh-0.06,8),M.darkWood); l.position.set(lx,(sh-0.06)/2,lz); g.add(l); }
    g.traverse(o=>{ if(o.isMesh){ o.castShadow=true; o.receiveShadow=true; } }); return g; };
  for (const st of PK_SEATS) chair(st[0],st[1],st[2],PK_SEAT_H);
  // green-shade lamp over the table
  const ly=2.25; box(1.6,0.14,0.42,P(0x0a5a2a,0.35,0,{emissive:0x0a3a14,emissiveIntensity:0.4}),T.x,ly,T.z,{cast:false}); box(1.62,0.02,0.44,M.brass,T.x,ly+0.07,T.z,{cast:false});
  for (const x of [-0.5,0,0.5]){ const b=new THREE.Mesh(new THREE.SphereGeometry(0.045,12,8),emis(0xfff0d0,8)); b.position.set(T.x+x,ly-0.07,T.z); scene.add(b); }
  for (const x of [-0.6,0.6]) cyl(0.004,0.004,PK.h-ly,M.black,T.x+x,(PK.h+ly)/2,T.z,{cast:false});
  const pl=new THREE.SpotLight(0xffe6c0,16,5,0.8,0.55,1.6); pl.position.set(T.x,ly-0.1,T.z); pl.target.position.set(T.x,0,T.z); scene.add(pl,pl.target);
  const bm=beam(T.x,ly-0.08,T.z,ly-0.1,1.3,0xfff0d4,0.08); bm.scale.z=0.55;
  // ---------- WC corridor + Madam Ro's room behind purple curtains (Lana 16.12) ----------
  // corridor x 5.3..6.2 from the hall door (z -8) to the WC door (z -12.35); her room x 6.2..11.85 opens off it at z -10.75..-9.75
  const RH=3.1, plum=cvs(512,512,(g,w,h)=>{ g.fillStyle='#1c0822'; g.fillRect(0,0,w,h);
    for (let y=0;y<4;y++) for (let x=0;x<4;x++){ g.save(); g.translate(x*128+(y%2?64:0)+64,y*128+64); g.strokeStyle='rgba(200,154,64,.42)'; g.lineWidth=3;
      g.beginPath(); g.moveTo(0,-46); g.bezierCurveTo(32,-28,32,10,0,46); g.bezierCurveTo(-32,10,-32,-28,0,-46); g.stroke(); g.beginPath(); g.arc(0,-6,9,0,7); g.stroke(); g.restore(); } });
  const plumM=(w,h)=>new THREE.MeshStandardMaterial({map:tex(plum,[w/1.5,h/1.5]),roughness:0.95,envMapIntensity:0.04});
  const tileC=cvs(256,256,(g,w,h)=>{ for (let i=0;i<4;i++) for (let j=0;j<4;j++){ g.fillStyle=(i+j)%2?'#141416':'#2a2a2e'; g.fillRect(i*64,j*64,64,64); } });
  const corrW=new THREE.MeshStandardMaterial({color:0x1c1618,roughness:0.9});
  // corridor: tiled floor, ceiling, walls both sides, WC door at the end
  plane(0.9,4.4,new THREE.MeshStandardMaterial({map:tex(tileC,[1,5]),roughness:0.5,envMapIntensity:0.2}),5.75,0.002,-10.2,0,-Math.PI/2);
  plane(0.9,4.4,M.ceil,5.75,RH,-10.2,0,Math.PI/2);
  plane(4.4,RH,corrW,5.3,RH/2,-10.2,Math.PI/2);                                  // west wall
  plane(1.65,RH,corrW,6.2,RH/2,-11.55,-Math.PI/2); plane(1.75,RH,corrW,6.2,RH/2,-8.88,-Math.PI/2); plane(1.0,RH-2.3,corrW,6.2,2.3+(RH-2.3)/2,-10.25,-Math.PI/2);
  plane(0.9,RH-2.3,corrW,5.75,2.3+(RH-2.3)/2,-8.02,Math.PI); plane(0.9,H-RH,M.ceil,5.75,RH+(H-RH)/2,-8.03,Math.PI);
  box(0.9,0.12,0.3,M.darkWood,5.75,2.36,-8,{cast:false});
  { const d=box(0.8,2.1,0.05,P(0x3a2a20,0.5),5.75,1.05,-12.36); const plate=cvs(256,256,(g,w,h)=>{ g.fillStyle='#d8d2c4'; g.fillRect(0,0,w,h); g.fillStyle='#111'; g.font='900 120px Inter, Arial'; g.textAlign='center'; g.fillText('WC',w/2,170); });
    plane(0.22,0.22,new THREE.MeshStandardMaterial({map:tex(plate),roughness:0.5}),5.75,1.6,-12.33,0); cyl(0.025,0.025,0.12,M.brass,5.45,1.0,-12.3).rotation.x=Math.PI/2; }
  const cBulb=new THREE.Mesh(new THREE.SphereGeometry(0.06,12,8),emis(0xffe2b0,6)); cBulb.position.set(5.75,RH-0.15,-10.2); scene.add(cBulb);
  const cL=new THREE.PointLight(0xffd4a0,2.2,5,2); cL.position.set(5.75,RH-0.3,-10.2); scene.add(cL);
  // WC neon over the hall doorway
  { const wn=glowMat(neonLines([['WC · МАДАМ РО','900 170px "Big Shoulders Display", Impact','#a646ff',.36,18],['туалет и гадалка — сюда ↓','italic 600 84px Georgia, serif','#ffc040',.8,10]],1400,400),2.0);
    plane(1.9,0.54,wn,5.95,3.0,-7.84,0); flick.push({m:wn,base:2.0}); }
  // purple LED portal round the doorway + velvet drapes tied back on the hall side
  for (const px of [5.27,6.23]) box(0.04,2.3,0.04,emis(0xb050ff,3.5),px,1.15,-7.9,{cast:false});
  box(1.0,0.04,0.04,emis(0xb050ff,3.5),5.75,2.32,-7.9,{cast:false});
  { const vel=new THREE.MeshStandardMaterial({color:0x5a0c74,roughness:0.75,sheen:1,side:THREE.DoubleSide,envMapIntensity:0.25});
    for (const sx of [-1,1]){ const g=new THREE.PlaneGeometry(0.34,2.32,8,14), pa=g.attributes.position;
      for (let i=0;i<pa.count;i++){ const u=pa.getX(i)/0.34+0.5, v=pa.getY(i)/2.32+0.5, pinch=1-Math.exp(-Math.pow((v-0.45)/0.12,2))*0.5; pa.setX(i,(u-0.5)*0.34*(0.55+0.45*pinch)); pa.setZ(i,Math.sin(u*Math.PI*4)*0.03); }
      g.computeVertexNormals(); const c=new THREE.Mesh(g,vel); c.position.set(5.75+sx*0.36,1.16,-7.84); c.castShadow=true; scene.add(c);
      const tie=new THREE.Mesh(new THREE.TorusGeometry(0.06,0.011,6,14),M.brass); tie.position.set(5.75+sx*0.38,1.2,-7.82); scene.add(tie); } }
  const dGlow=new THREE.PointLight(0xc060ff,2.4,4.5,2); dGlow.position.set(5.75,1.9,-8.6); scene.add(dGlow);   // purple light spills out of the corridor
  // her room: plum damask walls, deep red carpet, low ceiling
  const RX1=6.2, RX2=11.85, RZ1=-12.4, RZ2=-8.0, rcx=(RX1+RX2)/2, rcz=(RZ1+RZ2)/2;
  const rug=cvs(512,512,(g,w,h)=>{ g.fillStyle='#2a0618'; g.fillRect(0,0,w,h); g.strokeStyle='rgba(200,154,64,.3)'; g.lineWidth=3; for (let r=40;r<260;r+=44){ g.beginPath(); g.arc(w/2,h/2,r,0,7); g.stroke(); } });
  plane(RX2-RX1,RZ2-RZ1,new THREE.MeshStandardMaterial({map:tex(rug,[1,1]),roughness:0.95,envMapIntensity:0.05}),rcx,0.002,rcz,0,-Math.PI/2);
  plane(RX2-RX1,RZ2-RZ1,M.ceil,rcx,RH,rcz,0,Math.PI/2);
  plane(RX2-RX1,RH,plumM(5.65,RH),rcx,RH/2,RZ1+0.02,0);                          // back
  plane(RX2-RX1,RH,plumM(5.65,RH),rcx,RH/2,RZ2-0.02,Math.PI);                    // front (hall wall's back)
  plane(RZ2-RZ1,RH,plumM(4.4,RH),RX2-0.02,RH/2,rcz,-Math.PI/2);                  // east, behind her
  plane(1.65,RH,plumM(1.65,RH),RX1+0.01,RH/2,-11.55,Math.PI/2); plane(1.75,RH,plumM(1.75,RH),RX1+0.01,RH/2,-8.88,Math.PI/2); plane(1.0,RH-2.3,plumM(1,0.8),RX1+0.01,2.3+(RH-2.3)/2,-10.25,Math.PI/2);
  col(4.9,-12.9,5.3,-8.4); col(4.9,-12.9,12.5,-12.35); col(11.85,-12.9,12.5,-8); col(6.2,-12.4,6.4,-10.75); col(6.2,-9.75,6.4,-8.4);
  // purple velvet curtains in the opening: two heavy drapes pulled aside with gold tie-backs + valance, you walk into them on the way to the WC
  const velvet=new THREE.MeshStandardMaterial({color:0x4a0a5e,roughness:0.78,sheen:1,side:THREE.DoubleSide,envMapIntensity:0.2});
  for (const sz of [-1,1]){ const g=new THREE.PlaneGeometry(0.42,2.3,10,16), pa=g.attributes.position;
    for (let i=0;i<pa.count;i++){ const u=pa.getX(i)/0.42+0.5, v=pa.getY(i)/2.3+0.5; const pinch=1-Math.exp(-Math.pow((v-0.42)/0.12,2))*0.55;
      pa.setX(i,(u-0.5)*0.42*(0.55+0.45*pinch)*(v<0.42?1.25:1)); pa.setZ(i,Math.sin(u*Math.PI*5)*0.035); }
    g.computeVertexNormals(); const c=new THREE.Mesh(g,velvet); c.position.set(6.3,1.15,-10.25+sz*0.33); c.rotation.y=Math.PI/2; c.castShadow=true; scene.add(c);
    const tie=new THREE.Mesh(new THREE.TorusGeometry(0.07,0.012,6,16),M.brass); tie.position.set(6.3,1.12,-10.25+sz*0.36); tie.rotation.y=Math.PI/2; scene.add(tie); }
  const val=new THREE.PlaneGeometry(1.1,0.3,24,2), vp=val.attributes.position; for (let i=0;i<vp.count;i++){ const x=vp.getX(i); vp.setY(i,vp.getY(i)-(Math.cos(x*Math.PI*4)*0.5+0.5)*0.06*(vp.getY(i)<0?1:0)); vp.setZ(i,Math.sin(x*28)*0.02); }
  val.computeVertexNormals(); const vm2=new THREE.Mesh(val,velvet); vm2.position.set(6.32,2.2,-10.25); vm2.rotation.y=Math.PI/2; scene.add(vm2);
  for (let i=0;i<9;i++){ const ts=new THREE.Mesh(new THREE.ConeGeometry(0.015,0.07,6),M.brass); ts.position.set(6.34,2.02,-10.25-0.48+i*0.12); ts.rotation.x=Math.PI; scene.add(ts); }
  // her table, crystal ball, tarot spread, candles, incense — she sits on the far side facing the curtains
  const F2={x:9.6,z:-10.25}; const L=(dx,dz)=>[F2.x-dz,F2.z+dx];   // nook-local (dx across, dz towards her = -) -> world: she looks down -x at the curtains
  cyl(0.5,0.5,0.04,P(0x2a0a2a,0.8),F2.x,0.74,F2.z); cyl(0.52,0.52,0.6,P(0x3a0a3a,0.9,0,{side:THREE.DoubleSide}),F2.x,0.44,F2.z,{seg:28}).material.side=THREE.DoubleSide;
  for (let i=0;i<14;i++){ const a=i/14*Math.PI*2; const tas=new THREE.Mesh(new THREE.ConeGeometry(0.02,0.08,6),P(0xc89a40,0.4,0.8)); tas.position.set(F2.x+Math.cos(a)*0.52,0.11,F2.z+Math.sin(a)*0.52); tas.rotation.x=Math.PI; scene.add(tas); }
  const orb=new THREE.Mesh(new THREE.SphereGeometry(0.13,32,24),new THREE.MeshPhysicalMaterial({color:0xd8b0ff,roughness:0.02,transmission:0.6,transparent:true,opacity:0.75,clearcoat:1,emissive:0x6a2aff,emissiveIntensity:0.9}));
  { const [ox,oz]=L(0,0.05); orb.position.set(ox,0.92,oz); scene.add(orb); cyl(0.09,0.11,0.06,M.brass,ox,0.79,oz); }
  const orbCore=new THREE.Sprite(new THREE.SpriteMaterial({map:softTex,color:new THREE.Color(2.2,0.9,4.5),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true})); orbCore.position.copy(orb.position); orbCore.scale.set(0.42,0.42,1); scene.add(orbCore);
  const orbL=new THREE.PointLight(0x9a5aff,2.4,3.6,2); { const [lx,lz]=L(0,0.1); orbL.position.set(lx,1.1,lz); } scene.add(orbL);
  for (let i=0;i<3;i++){ const [cx2,cz2]=L(-0.14+i*0.14,0.3); const c=new THREE.Mesh(new THREE.BoxGeometry(0.11,0.003,0.07),P(0x2a1a4a,0.6)); c.position.set(cx2,0.765,cz2); c.rotation.y=(i-1)*0.15; scene.add(c); }
  const candleSp=[]; for (const [dx,dz,hh] of [[-0.35,-0.15,0.14],[0.36,-0.1,0.1],[0.3,0.25,0.18]]){ const [cx2,cz2]=L(dx,dz); cyl(0.02,0.02,hh,P(0xf0e6d0,0.7),cx2,0.76+hh/2,cz2,{cast:false});
    const fl=new THREE.Sprite(new THREE.SpriteMaterial({map:softTex,color:new THREE.Color(6,3.4,1.2),blending:THREE.AdditiveBlending,depthWrite:false})); fl.scale.set(0.05,0.08,1); fl.position.set(cx2,0.76+hh+0.035,cz2); scene.add(fl); candleSp.push(fl); }
  { const [ix,iz]=L(0.36,-0.1); emitters.push(emitter(ix,0.95,iz,0xc8b8ff,1.2,0.3,0.22,3.2)); }   // incense
  cyl(0.24,0.27,0.42,P(0x5a0a6a,0.8),8.85,0.21,-10.25);                                   // pouf for the guest
  // drape, beaded curtain and her neon on the wall behind her
  plane(2.2,RH,P(0x2a0630,0.85,0,{side:THREE.DoubleSide}),RX2-0.06,RH/2,F2.z,-Math.PI/2);
  const beadG=new THREE.SphereGeometry(0.012,6,4); const beads=new THREE.InstancedMesh(beadG,P(0xc89a40,0.25,0.9),26*22); let k=0;
  for (let i=0;i<26;i++) for (let j=0;j<22;j++){ mtx.makeTranslation(RX2-0.18,0.3+j*0.1+(i%2)*0.05,F2.z-1.0+i*0.08); beads.setMatrixAt(k++,mtx); } scene.add(beads);
  const nm=glowMat(neonLines([['МАДАМ РО','italic 700 170px Georgia, serif','#b06aff',.42,30],['гадаю на конверсию','italic 500 84px Georgia, serif','#ffd36a',.8,16]],1400,340),2.4);
  plane(1.9,0.46,nm,RX2-0.08,2.55,F2.z,-Math.PI/2); flick.push({m:nm,base:2.4});
  // a little life in the room: shelf of jars, two candelabra glows, warm purple fill
  { const sh=box(0.3,1.6,1.4,M.darkWood,RX2-0.2,0.8,-11.6); for (let i=0;i<10;i++){ const j=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.05,0.14,10),new THREE.MeshPhysicalMaterial({color:[0x6a2a8a,0x2a6a4a,0xb5651d,0x8a1a2a][i%4],roughness:0.1,transparent:true,opacity:0.8,clearcoat:1,emissive:[0x3a0a4a,0x0a2a1a,0x3a1a04,0x3a040a][i%4],emissiveIntensity:0.5}));
      j.position.set(RX2-0.22,0.4+((i/5)|0)*0.6+0.08,-12.15+(i%5)*0.27); scene.add(j); } }
  const rFill=new THREE.PointLight(0xc070ff,3.2,8,2); rFill.position.set(8.4,2.6,-10.0); scene.add(rFill);
  const rWarm=new THREE.PointLight(0xffa860,2.4,6,2); rWarm.position.set(10.8,2.2,-9.0); scene.add(rWarm);
  col(F2.x-0.55,F2.z-0.55,F2.x+0.55,F2.z+0.55);
  // bar cart, portraits, sconce washes
  const cart=new THREE.Group(); cart.position.set(-11.35,0,-8.7); scene.add(cart);
  for (const y of [0.3,0.75]){ const s=new THREE.Mesh(new THREE.BoxGeometry(0.8,0.02,0.45),P(0xc9a040,0.25,1)); s.position.y=y; cart.add(s); }
  for (const [x,z] of [[-0.38,-0.2],[0.38,-0.2],[-0.38,0.2],[0.38,0.2]]){ const l=new THREE.Mesh(new THREE.CylinderGeometry(0.012,0.012,0.85,8),P(0xc9a040,0.25,1)); l.position.set(x,0.42,z); cart.add(l); }
  for (let i=0;i<5;i++){ const b=new THREE.Mesh(new THREE.CylinderGeometry(0.04,0.045,0.26,12),new THREE.MeshPhysicalMaterial({color:[0xb5651d,0x1d4a22,0xeef6ff,0x7a1a10,0xd8a030][i],roughness:0.05,transparent:true,opacity:0.8,clearcoat:1})); b.position.set(-0.3+i*0.15,0.89,rnd(-0.08,0.08)); cart.add(b); }
  col(-11.8,-9.0,-10.9,-8.4);
  const portrait=(x,z,ry,seed)=>{ const c=cvs(300,380,(g,w,h)=>{ const gr=g.createRadialGradient(w/2,h*0.4,10,w/2,h/2,w); gr.addColorStop(0,'#5a3a22'); gr.addColorStop(1,'#120a06'); g.fillStyle=gr; g.fillRect(0,0,w,h);
      g.fillStyle='#0a0806'; g.beginPath(); g.ellipse(w/2,h*0.42,62,78,0,0,7); g.fill(); g.beginPath(); g.ellipse(w/2,h*0.95,130,120,0,0,7); g.fill(); g.fillStyle='#e8d0b0'; g.globalAlpha=.25; g.beginPath(); g.ellipse(w/2+10,h*0.42,40,60,0,0,7); g.fill(); g.globalAlpha=1;
      g.fillStyle='#c89a40'; g.font='italic 22px Georgia'; g.textAlign='center'; g.fillText(['Старик Ф.','Синьора Л.','Капо Т.'][seed],w/2,h-24); });
    const gg=new THREE.Group(); gg.position.set(x,1.85,z); gg.rotation.y=ry; scene.add(gg); const fr=new THREE.Mesh(new THREE.BoxGeometry(0.66,0.82,0.05),P(0xc89a40,0.3,1)); gg.add(fr);
    const pc=new THREE.Mesh(new THREE.PlaneGeometry(0.56,0.72),new THREE.MeshStandardMaterial({map:tex(c),roughness:0.6})); pc.position.z=0.027; gg.add(pc); };
  portrait(-10.9,-12.44,0,0); portrait(-8.7,-12.44,0,1); portrait(-11.97,-10.3,Math.PI/2,2);
  for (const [x,z,ry] of [[-11.97,-9.0,Math.PI/2],[-7.6,-12.46,0]]){ const g=new THREE.Group(); g.position.set(x,2.2,z); g.rotation.y=ry; scene.add(g);
    const gl=new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.045,0.16,14,1,true),emis(0xffb070,3)); gl.position.set(0,0,0.1); g.add(gl);
    const wsh=new THREE.Mesh(new THREE.PlaneGeometry(0.9,1.5),new THREE.MeshBasicMaterial({map:softTex,color:new THREE.Color(0.32,0.17,0.06),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false})); wsh.position.z=0.01; g.add(wsh); }
  pottedPlant(-4.95,-8.5,0.95,0x3a2414);
  const pkFill=new THREE.PointLight(0xffa860,1.7,7.5,2); pkFill.position.set(-9.5,2.6,-9.0); scene.add(pkFill);
  animators.push((t)=>{ const f=0.88+Math.sin(t*9)*0.07+Math.sin(t*23)*0.05; candleSp.forEach((s,i)=>s.scale.set(0.05,0.08*(f+i*0.02),1)); orbL.intensity=2.3+Math.sin(t*1.7)*0.4; orbCore.material.rotation=t*0.4; orb.rotation.y=t*0.3; });
}
PROPS.push(['ArmChair_01',-11.1,0,-11.65,Math.PI*0.25,1.0,0.4]);
// back-bar on the left wall: dark wood shelves, warm LED under each board, a full row of bottles (whisky, cognac, gin, wine, champagne)
{ const X=-11.9, Z=-10.2, W=1.7; const g=new THREE.Group(); g.position.set(X,0,Z); scene.add(g);
  const wood=M.darkWood, back=new THREE.Mesh(new THREE.BoxGeometry(0.04,1.5,W),P(0x140a06,0.5)); back.position.set(0,1.55,0); g.add(back);
  for (const sx of [-1,1]){ const side=new THREE.Mesh(new THREE.BoxGeometry(0.3,1.6,0.05),wood); side.position.set(0.13,1.55,sx*W/2); g.add(side); }
  const prof=(k)=>[[0,0],[0.034,0],[0.036,0.005],[0.036,0.17*k],[0.03,0.2*k],[0.014,0.24*k],[0.012,0.3*k],[0.014,0.31*k],[0,0.31*k]].map(([x,y])=>new THREE.Vector2(x,y));
  const glassC=[0x5a2a08,0x7a3a0c,0x1d4a22,0x2a0a12,0xc8d4c0,0x3a1a04,0x0e2a3a,0x8a5a10];
  [1.0,1.42,1.84].forEach((y,row)=>{
    const sh=new THREE.Mesh(new THREE.BoxGeometry(0.3,0.035,W),wood); sh.position.set(0.13,y,0); g.add(sh);
    const led=new THREE.Mesh(new THREE.BoxGeometry(0.012,0.008,W-0.08),emis(0xffb060,5)); led.position.set(0.26,y-0.022,0); g.add(led);
    const n=10; for (let i=0;i<n;i++){ const k=0.8+((i*7+row*3)%5)*0.09, c=glassC[(i*3+row)%glassC.length];
      const m=new THREE.MeshPhysicalMaterial({color:c,roughness:0.08,transparent:true,opacity:0.88,clearcoat:1,envMapIntensity:1.4,emissive:c,emissiveIntensity:0.18});
      const b=new THREE.Mesh(new THREE.LatheGeometry(prof(k),14),m); b.position.set(0.12+((i%2)?0.04:-0.02),y+0.018,-W/2+0.1+i*(W-0.2)/(n-1)); g.add(b);
      const lab=new THREE.Mesh(new THREE.CylinderGeometry(0.0365,0.0365,0.07,14,1,true),P([0xe9dfc4,0x111111,0xc89a40,0xf3efe6][(i+row)%4],0.6)); lab.position.set(b.position.x,y+0.018+0.09*k,b.position.z); g.add(lab);
      const cap=new THREE.Mesh(new THREE.CylinderGeometry(0.014,0.014,0.025,10),P((i+row)%3?0x111111:0xb08a2a,0.3,0.8)); cap.position.set(b.position.x,y+0.018+0.315*k,b.position.z); g.add(cap); } });
  const glow=new THREE.PointLight(0xffa860,0.9,2.6,2); glow.position.set(-11.55,1.5,Z); scene.add(glow); }
// Lola: sits at the bar on a stool (used to sit on the poker table) in a black satin top and a pleated mini skirt, keeps the players laughing.
// Meshy 7 model from a generated reference (src/hostess_ref.png), rigged with its own Chair_Sit_Idle_F clip.
const LOLA={x:-8.05,z:-1.25,ry:-Math.PI/2+0.55,top:0.79,root:null,mixer:null,hips:null,head:null,ph:0};
async function loadHostess(){ await new Promise(res=>loader.load(U('assets/hostess.glb'),gltf=>{
    const w=prepModel(gltf,1.68); w.position.set(LOLA.x,0,LOLA.z); w.rotation.y=LOLA.ry; scene.add(w); LOLA.root=w;
    gltf.scene.traverse(o=>{ if(o.isMesh && o.material){ const ms=[].concat(o.material); ms.forEach(m=>{ m.metalness=0; m.roughness=Math.min(0.7,m.roughness||0.7); }); } });
    LOLA.hips=findBone(gltf.scene,/hips/i); LOLA.head=findBone(gltf.scene,/^head$/i); if (LOLA.head) LOLA.headQ=LOLA.head.quaternion.clone();
    if (gltf.animations[0]){ LOLA.mixer=new THREE.AnimationMixer(gltf.scene); const c=cleanClip(gltf.animations[0],false); LOLA.mixer.clipAction(c).play(); LOLA.mixer.update(0.01); }
    // sit her on the table: hips just above the felt, a little in from the rail
    w.updateMatrixWorld(true); if (LOLA.hips){ const hp=LOLA.hips.getWorldPosition(new V3()); w.position.x+=LOLA.x-hp.x; w.position.z+=LOLA.z-hp.z; w.position.y+=LOLA.top+0.08-hp.y; }   // the sit clip moves the hips back: centre them on the stool
    res(); },undefined,()=>res())); }
animators.push((t,dt)=>{ if (!LOLA.mixer) return; if (LOLA.headQ) LOLA.head.quaternion.copy(LOLA.headQ); LOLA.mixer.update(dt);
  // she laughs and turns to whoever is talking: a slow head turn between the players, a laugh bob now and then
  if (LOLA.head){ const look=Math.sin(t*0.35)*0.45+Math.sin(t*0.9)*0.1, laugh=Math.max(0,Math.sin(t*1.3))**8*0.12;
    LOLA.head.rotateOnWorldAxis(UP,look); LOLA.head.rotateX(-laugh); } });
// ---------------- Conversion Conf links: every mention of the conference opens its page ----------------
const CC_URL={main:'https://www.conversion-conf.com/', warsaw:'https://www.conversion-conf.com/warsaw-2027-affiliate-conference', cyprus:'https://www.conversion-conf.com/conf-cyprus-2027'};
const CC_RE=/(Conversion Conf Warsaw(?: 2027)?|Conversion Conf Cyprus(?: 2027)?|Warsaw(?: 2027)?|WARSAW(?: 2027)?|Варшав[а-яё]*|Cyprus(?: 2027)?|CYPRUS|Кипр[а-яё]*|Лимассол[а-яё]*|Limassol|LIMASSOL|Conversion Conf|CONVERSION CONF)/g;
const ccKind=t=>/warsaw|варшав/i.test(t)?'warsaw':/cyprus|кипр|лимассол|limassol/i.test(t)?'cyprus':'main';
function ccOpen(k){ try{ window.open(CC_URL[k]||CC_URL.main,'_blank','noopener'); }catch(e){} }
function linkifyCC(root){
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>{ const p=n.parentElement; if (!p) return 2;
    if (p.closest('a,button,select,option,input,textarea,script,style,.langsw,#loadtxt')) return 2; if (window.LANG==='en' && /[а-яё]/i.test(n.data)) return 2; /* let i18n translate it first, the observer comes back */ CC_RE.lastIndex=0; return CC_RE.test(n.data)?1:2; }});
  const list=[]; let n; while (n=w.nextNode()) list.push(n);
  for (const t of list){ const f=document.createDocumentFragment(); let last=0, m; CC_RE.lastIndex=0;
    while (m=CC_RE.exec(t.data)){ if (m.index>last) f.appendChild(document.createTextNode(t.data.slice(last,m.index)));
      const a=document.createElement('a'); a.className='cclink'; a.href=CC_URL[ccKind(m[0])]; a.target='_blank'; a.rel='noopener'; a.textContent=m[0]; f.appendChild(a); last=m.index+m[0].length; }
    if (last<t.data.length) f.appendChild(document.createTextNode(t.data.slice(last))); t.parentNode.replaceChild(f,t); } }
{ let q=0; const run=()=>{ q=0; const typing=S.dlg && S.dlg.k<S.dlg.full.length;
    for (const el of document.querySelectorAll('#title, #howto, #dlg, #toast, #bigT, #tipbox, #poker, #tarot, #end, #help, #obj, #board')) if (!(typing && el.id==='dlg')) linkifyCC(el); };
  new MutationObserver(()=>{ if (!q) q=requestAnimationFrame(run); }).observe(document.body,{subtree:true,childList:true,characterData:true});
  // a link must not advance the dialog or throw a punch
  document.addEventListener('click',e=>{ if (e.target.closest && e.target.closest('a.cclink')) e.stopPropagation(); },true);
  document.addEventListener('pointerdown',e=>{ if (e.target.closest && e.target.closest('a.cclink')) e.stopPropagation(); },true);
  run(); }
// the conference signs in the pub: walk up and press E to open the page
addInt({pos:new V3(0,0,7.35), r:0.6, label:()=>'Открыть сайт Conversion Conf Cyprus 2027 ↗', on:()=>S.playT>6, act:()=>ccOpen('cyprus')});   // under the Cyprus neon over the door
addInt({pos:new V3(8.75,0,2.4), r:0.9, label:()=>'Открыть сайт Conversion Conf Warsaw 2027 ↗', on:()=>true, act:()=>ccOpen('warsaw')});
addInt({pos:new V3(4.0,0,-6.9), r:1.3, label:()=>'Открыть сайт Conversion Conf ↗', on:()=>true, act:()=>ccOpen('main')});
// people in the poker room
// Madam Ro: her own Meshy 7 model made from her HappyWan film (cam_madam) — burgundy paisley headscarf, embroidered shawl, velvet blouse, long skirt
const madam={root:new THREE.Group(),o:{h:1.66,seat:true},mixer:null,head:null}; madam.root.position.set(10.5,0,-10.25); madam.root.rotation.y=-Math.PI/2; scene.add(madam.root); col(10.25,-10.5,10.75,-10.0);
async function loadMadam(){ await new Promise(res=>loader.load(U('assets/madam.glb'),gltf=>{
    const w=prepModel(gltf,1.64); madam.root.add(w);
    gltf.scene.traverse(o=>{ if(o.isMesh && o.material){ [].concat(o.material).forEach(m=>{ m.metalness=0; m.roughness=Math.max(0.55,Math.min(0.85,m.roughness||0.8)); }); } });
    madam.head=findBone(gltf.scene,/^head$/i); madam.sp=[findBone(gltf.scene,/^spine02$/i),findBone(gltf.scene,/^spine01$/i),findBone(gltf.scene,/^spine$/i)]; const hips=findBone(gltf.scene,/hips/i);
    if (gltf.animations[0]){ madam.mixer=new THREE.AnimationMixer(gltf.scene); madam.mixer.clipAction(cleanClip(gltf.animations[0],false)).play(); madam.mixer.update(0.01); }
    madam.rest=[...madam.sp,madam.head].filter(Boolean).map(b=>[b,b.quaternion.clone()]);   // bones without tracks would keep the added turns and fold her up
    // sit her on the pouf: hips a hand above the cushion
    madam.root.updateMatrixWorld(true); if (hips){ const hp=madam.root.worldToLocal(hips.getWorldPosition(new V3())); w.position.x-=hp.x; w.position.z-=hp.z-0.04; w.position.y+=0.42+0.1-hp.y; }   // the sit clip moves the hips back onto a chair: pull them over the pouf
    res(); },undefined,()=>res())); }
animators.push((t,dt)=>{ if (!madam.mixer) return; if (madam.rest) for (const [b,q] of madam.rest) b.quaternion.copy(q); madam.mixer.update(dt);
  if (madam.sp){ const ax=new V3(0,0,1); madam.sp.forEach((b,i)=>rotWorld(b,ax,[-0.2,-0.13,-0.04][i])); }   // the Meshy chair clip slumps over the table: sit her up, hands over the orb
  if (madam.head){ madam.head.rotateOnWorldAxis(UP,Math.sin(t*0.27)*0.25); madam.head.rotateX(Math.sin(t*0.6)*0.04); } });
// the table: five men in suits, frozen sit pose + hands-on-the-table life (pkLive); the dealer sits at the head of the table
const PK_SIT_Y=0.0, PKS=PK_SEATS;
const pkBryce=npc(PKS[0][0],PKS[0][1],PKS[0][2],{m:'joe',h:1.93,solid:false,clip:'sittalk',tint:{Suit:0x2e2e36,Pants:0x2a2a30,Tie:0x5a0a18},seat:true,pk:1,ft:0.6});
const pkKate=npc(PKS[1][0],PKS[1][1],PKS[1][2],{m:'david',h:1.94,solid:false,clip:'sittalk',seat:true,pk:2,ft:2.1});
const dealer=npc(PKS[2][0],PKS[2][1],PKS[2][2],{m:'joe',h:1.92,solid:false,clip:'sittalk',tint:{Suit:0x6a6a74,Tie:0xb0202a},seat:true,pk:3,ft:1.3});
const pkAdam=npc(PKS[3][0],PKS[3][1],PKS[3][2],{m:'david',h:1.95,solid:false,clip:'sittalk',tint:{Hoody:0x1c2230,Pants:0x1a1c22},seat:true,pk:4,ft:3.0});
const pkJoe=npc(PKS[4][0],PKS[4][1],PKS[4][2],{m:'joe',h:1.94,solid:false,clip:'sittalk',tint:{Suit:0x8a7a68,Tie:0x1a2a5a},seat:true,pk:5,ft:0.2});
for (const st of PKS) col(st[0]-0.26,st[1]-0.26,st[0]+0.26,st[1]+0.26);
// sit each player on the cushion: hips ~0.1 m above the seat top, measured once the model is in
animators.push(()=>{ for (const n of [pkBryce,pkKate,dealer,pkAdam,pkJoe]){ if (n.seated || !n.mx || !n.mx.wrap || !n.pkRest) continue; n.root.position.y=0; n.root.updateMatrixWorld(true);
  const h=hipsOf(n.mx.wrap); if (!h) continue; const y=h.getWorldPosition(new V3()).y; if (!(y>0.2)) continue; n.root.position.y=PK_SEAT_H+0.1-y; n.seated=true; } });
// a pouf under the fortune teller
cyl(0.28,0.3,0.42,P(0x5a0a6a,0.8),10.5,0.21,-10.25);
// ---------------- collectibles: 7 Conversion Conf badges ----------------
const badgeTex=tex(cvs(256,360,(g,w,h)=>{ g.fillStyle='#0b0b0b'; g.fillRect(0,0,w,h); g.fillStyle='#c9f714'; g.fillRect(0,0,w,70); g.fillStyle='#000'; g.font='900 44px "Big Shoulders Display", Impact'; g.textAlign='center'; g.fillText('CONVERSION',w/2,48);
  g.fillStyle='#f3efe6'; g.font='900 64px "Big Shoulders Display", Impact'; g.fillText('CONF',w/2,140); g.fillStyle='#ff2a8a'; g.font='800 36px "Big Shoulders Display", Impact'; g.fillText('VIP · 2027',w/2,200);
  g.strokeStyle='#c9f714'; g.lineWidth=4; g.strokeRect(40,230,w-80,90); g.fillStyle='#c9f714'; g.font='700 26px Inter'; g.fillText('AFFLAND',w/2,285); }));
const BADGES=[[-10.55,0.35,7.5],[-8.2,0.48,6.15],[6.0,0.6,7.55],[-6.95,0.32,-7.55],[2.4,0.95,-11.98],[-11.35,0.95,-8.65],[-10.55,0.6,-11.4]].map((p,i)=>{
  const g=new THREE.Group(); g.position.set(p[0],p[1],p[2]); scene.add(g);
  const card=new THREE.Mesh(new THREE.PlaneGeometry(0.16,0.225),new THREE.MeshBasicMaterial({map:badgeTex,side:THREE.DoubleSide,color:new THREE.Color(1.5,1.5,1.5)})); card.position.y=0.12; g.add(card);
  const strap=new THREE.Mesh(new THREE.TorusGeometry(0.09,0.008,6,24,Math.PI*1.4),emis(0xc9f714,2.4)); strap.position.y=0.26; strap.rotation.z=Math.PI*1.3; g.add(strap);
  const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:softTex,color:new THREE.Color(1.4,2.0,0.3),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:0.8})); halo.position.y=0.14; halo.scale.set(0.6,0.6,1); g.add(halo);
  const xr=new THREE.Sprite(new THREE.SpriteMaterial({map:softTex,color:new THREE.Color(2.6,3.4,0.5),blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false,transparent:true,opacity:0})); xr.position.y=0.14; xr.scale.set(0.9,0.9,1); xr.renderOrder=97; g.add(xr);
  const b={i,g,p:new V3(p[0],0,p[2]),y:p[1],xr,got:!!XS.badges[i]}; g.visible=!b.got; return b; });
function badgeCount(){ return BADGES.filter(b=>b.got).length; }

// ---------------- respect (NFSU-style score) ----------------
const R={v:0,init:false,prev:null,teleN:0,prevTele:false};
function respect(n,label){ R.v+=n; const el=$('#resp'); if (el) el.textContent='РЕСПЕКТ '+R.v.toLocaleString('ru-RU');
  const p=document.createElement('div'); p.className='rpop'; p.innerHTML=`<b>+${n}</b>${label?' '+label:''}`; $('#hud').appendChild(p); setTimeout(()=>p.remove(),1600); }
let hudK=''; function hudXtra(){ const k=badgeCount()+'|'+R.v; if (k===hudK) return; hudK=k; const b=$('#bdg'); if (b) b.textContent=`БЕЙДЖИ ${badgeCount()}/${BADGE_N}`; const r=$('#resp'); if (r) r.textContent='РЕСПЕКТ '+R.v.toLocaleString('ru-RU'); }

// ---------------- GTA-style one-time tips ----------------
const TIPS=(()=>{ try{ return JSON.parse(localStorage.getItem('affland.tips')||'{}'); }catch(e){ return {}; } })();
const tipQ=[]; let tipT=0;
function tip(id,html,force){ if (TIPS[id] && !force) return; TIPS[id]=1; try{ localStorage.setItem('affland.tips',JSON.stringify(TIPS)); }catch(e){} tipQ.push(html); }
function msgBusy(){ return toastTimer>0 || $('#bigT').classList.contains('on'); }
function updTips(dt){ const el=$('#tipbox'); if (!el) return; const busy=msgBusy();
  if (tipT>0){ if (busy){ el.classList.remove('on'); return; } el.classList.add('on'); tipT-=dt; if (tipT<=0) el.classList.remove('on'); return; }   // a tip steps aside while a toast/headline is up, then comes back
  if (tipQ.length && !S.dlg && !S.board && !busy){ el.innerHTML=tipQ.shift(); el.classList.add('on'); tipT=7.5; } }
const K=(k)=>TOUCH?`<b>${k[1]||k[0]}</b>`:`<kbd>${k[0]}</kbd>`;

// ---------------- detective sense ----------------
const SENSE={t:0,cd:0,k:0};
function sense(){ if (S.phase!=='play' || S.dlg || S.board || !player) return; if (SENSE.cd>0){ toast('Чутьё восстанавливается',Math.ceil(SENSE.cd)+' сек.'); toastTimer=1.4; return; }
  SENSE.t=5; SENSE.cd=11; sfx('heart'); flash(0.12); if (!TIPS.sense_used){ TIPS.sense_used=1; } }
// Timur's view cone on the floor (shown with the sense, and while you sneak inside the restricted zone)
const coneMat=new THREE.MeshBasicMaterial({color:new THREE.Color(1.6,0.15,0.15),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
const cone=(()=>{ const pts=[0,0,0]; const N=20; for (let i=0;i<=N;i++){ const a=-0.66+i/N*1.32; pts.push(Math.sin(a),0,Math.cos(a)); } const idx=[]; for (let i=1;i<=N;i++) idx.push(0,i,i+1);
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3)); g.setIndex(idx); const m=new THREE.Mesh(g,coneMat); m.position.y=0.03; m.renderOrder=5; bouncer.root.add(m); return m; })();
const xrPool=[]; for (let i=0;i<14;i++){ const s=new THREE.Sprite(new THREE.SpriteMaterial({map:softTex,color:new THREE.Color(2.4,3.2,0.5),blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false,transparent:true,opacity:0})); s.renderOrder=97; s.scale.set(0.55,0.55,1); scene.add(s); xrPool.push(s); }

// ---------------- GPS path on the floor (A* over the colliders) ----------------
const NAV={X0:-12.5,Z0:-13.1,CS:0.25,NX:100,NZ:87,grid:null,sig:'',path:[],tgt:new V3(),t:0,has:false};
function navGrid(){ const sig=cols.map(c=>c.off?1:0).join(''); if (NAV.grid && sig===NAV.sig) return NAV.grid; NAV.sig=sig;
  const g=new Uint8Array(NAV.NX*NAV.NZ), R2=0.2;
  for (let j=0;j<NAV.NZ;j++) for (let i=0;i<NAV.NX;i++){ const x=NAV.X0+(i+0.5)*NAV.CS, z=NAV.Z0+(j+0.5)*NAV.CS; let b=0;
    if (z<-8 && !((x>-3.85&&x<2.85)||(x>-11.85&&x<-4.4)||(x>5.3&&x<11.85))) b=1;
    if (!b) for (const c of cols){ if (c.off) continue; if (x>c.x1-R2 && x<c.x2+R2 && z>c.z1-R2 && z<c.z2+R2){ b=1; break; } }
    g[j*NAV.NX+i]=b; }
  NAV.grid=g; return g; }
const nIdx=(x,z)=>{ const i=Math.floor((x-NAV.X0)/NAV.CS), j=Math.floor((z-NAV.Z0)/NAV.CS); return (i<0||j<0||i>=NAV.NX||j>=NAV.NZ)?-1:j*NAV.NX+i; };
function nearestFree(g,id){ if (id<0) return -1; if (!g[id]) return id; const seen=new Set([id]); let q=[id];
  for (let r=0;r<30 && q.length;r++){ const nq=[]; for (const c of q){ const i=c%NAV.NX, j=(c/NAV.NX)|0; for (const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){ const ni=i+di,nj=j+dj; if (ni<0||nj<0||ni>=NAV.NX||nj>=NAV.NZ) continue; const n=nj*NAV.NX+ni; if (seen.has(n)) continue; seen.add(n); if (!g[n]) return n; nq.push(n); } } q=nq; } return -1; }
function losClear(g,a,b){ const dx=b.x-a.x, dz=b.z-a.z, L=Math.hypot(dx,dz), n=Math.ceil(L/0.12); for (let k=1;k<n;k++){ const id=nIdx(a.x+dx*k/n,a.z+dz*k/n); if (id<0||g[id]) return false; } return true; }
function aStar(from,to){ const g=navGrid(); const s=nearestFree(g,nIdx(from.x,from.z)), e=nearestFree(g,nIdx(to.x,to.z)); if (s<0||e<0) return [];
  const N=NAV.NX*NAV.NZ, gs=new Float32Array(N).fill(1e9), par=new Int32Array(N).fill(-1), closed=new Uint8Array(N); const ex=e%NAV.NX, ez=(e/NAV.NX)|0;
  const heap=[]; const push=(n,f)=>{ heap.push([f,n]); let i=heap.length-1; while(i>0){ const p=(i-1)>>1; if (heap[p][0]<=heap[i][0]) break; [heap[p],heap[i]]=[heap[i],heap[p]]; i=p; } };
  const pop=()=>{ const top=heap[0], last=heap.pop(); if (heap.length){ heap[0]=last; let i=0; for(;;){ const l=i*2+1, r=l+1; let m=i; if (l<heap.length&&heap[l][0]<heap[m][0]) m=l; if (r<heap.length&&heap[r][0]<heap[m][0]) m=r; if (m===i) break; [heap[m],heap[i]]=[heap[i],heap[m]]; i=m; } } return top; };
  gs[s]=0; push(s,0); let it=0;
  while (heap.length && it++<12000){ const [,c]=pop(); if (c===e) break; if (closed[c]) continue; closed[c]=1; const ci=c%NAV.NX, cj=(c/NAV.NX)|0;
    for (let dj=-1;dj<=1;dj++) for (let di=-1;di<=1;di++){ if (!di&&!dj) continue; const ni=ci+di, nj=cj+dj; if (ni<0||nj<0||ni>=NAV.NX||nj>=NAV.NZ) continue; const n=nj*NAV.NX+ni; if (g[n]||closed[n]) continue;
      if (di&&dj && (g[cj*NAV.NX+ni]||g[nj*NAV.NX+ci])) continue; const ng=gs[c]+(di&&dj?1.414:1); if (ng<gs[n]){ gs[n]=ng; par[n]=c; push(n,ng+Math.hypot(ni-ex,nj-ez)); } } }
  if (par[e]<0 && e!==s) return []; const raw=[]; for (let c=e;c>=0;c=par[c]){ raw.push(new V3(NAV.X0+(c%NAV.NX+0.5)*NAV.CS,0,NAV.Z0+(((c/NAV.NX)|0)+0.5)*NAV.CS)); if (c===s) break; } raw.reverse();
  raw[0]=new V3(from.x,0,from.z); const out=[raw[0]]; let i=0; while (i<raw.length-1){ let j=raw.length-1; while (j>i+1 && !losClear(g,raw[i],raw[j])) j--; out.push(raw[j]); i=j; } return out; }
const chevG=(()=>{ const s=new THREE.Shape(); s.moveTo(-0.13,-0.06); s.lineTo(0,0.07); s.lineTo(0.13,-0.06); s.lineTo(0.13,-0.0); s.lineTo(0,0.13); s.lineTo(-0.13,0.0); s.closePath(); const g=new THREE.ShapeGeometry(s); g.rotateX(-Math.PI/2); return g; })();
const CHN=70; const chev=new THREE.InstancedMesh(chevG,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}),CHN); chev.renderOrder=6; chev.frustumCulled=false; scene.add(chev);
const chevC=new THREE.Color(); { for (let i=0;i<CHN;i++) chev.setColorAt(i,chevC.setRGB(0,0,0)); }
function updGPS(t,dt){ const tg=(SET.marker&&S.phase==='play'&&player&&!(F.started&&!F.won))?wpTarget():null;
  if (!tg){ chev.count=0; NAV.has=false; return; }
  NAV.t-=dt; if ((NAV.t<=0 && (!NAV.from || player.position.distanceTo(NAV.from)>0.35)) || tg.distanceTo(NAV.tgt)>0.5 || NAV.sig2!==NAV.sig){ NAV.t=0.5; NAV.tgt.copy(tg); NAV.from=player.position.clone(); NAV.path=aStar(player.position,tg); NAV.sig2=NAV.sig; }
  const P0=NAV.path; if (P0.length<2){ chev.count=0; return; } P0[0].set(player.position.x,0,player.position.z);
  let total=0; const segL=[]; for (let i=0;i<P0.length-1;i++){ const l=P0[i].distanceTo(P0[i+1]); segL.push(l); total+=l; }
  if (total<1.4){ chev.count=0; return; }
  const sp=0.5, off=(t*1.3)%sp; let n=0; const mtx=new THREE.Matrix4(), q=new THREE.Quaternion();
  for (let d=0.7+off; d<total-0.35 && n<CHN; d+=sp){ let acc=0, k=0; while (k<segL.length-1 && acc+segL[k]<d){ acc+=segL[k]; k++; } const f=(d-acc)/segL[k]; const a=P0[k], b=P0[k+1];
    const x=a.x+(b.x-a.x)*f, z=a.z+(b.z-a.z)*f; q.setFromAxisAngle(UP,Math.atan2(b.x-a.x,b.z-a.z)+Math.PI); mtx.compose(new V3(x,0.025,z),q,new V3(1,1,1)); chev.setMatrixAt(n,mtx);
    const fade=Math.min(1,(d-0.7)/1.2)*Math.min(1,(total-d)/1.0)*Math.max(0.25,1-d/22); chevC.setRGB(0.79*2.2*fade,0.97*2.2*fade,0.08*2.2*fade); chev.setColorAt(n,chevC); n++; }
  chev.count=n; chev.instanceMatrix.needsUpdate=true; if (chev.instanceColor) chev.instanceColor.needsUpdate=true; NAV.has=true; }

// ---------------- minimap (desktop) ----------------
const MM={el:null,ctx:null,bg:null,t:0,sig:''};
function mmBg(){ const s=10, w=Math.round(25*s), h=Math.round(21.6*s); const c=document.createElement('canvas'); c.width=w; c.height=h; const g=c.getContext('2d');
  const X=(x)=>(x-NAV.X0)*s, Z=(z)=>(z-NAV.Z0)*s;
  g.fillStyle='rgba(40,34,30,.92)'; g.fillRect(X(-12),Z(-8),24*s,16*s); g.fillRect(X(-4),Z(-12.5),7*s,4.5*s); if (pokerOpen.target>0) { g.fillStyle='rgba(70,20,30,.92)'; g.fillRect(X(-12),Z(-12.5),7.6*s,4.5*s); }
  g.fillStyle='rgba(60,20,70,.92)'; g.fillRect(X(5.3),Z(-12.4),6.55*s,4.4*s);   // WC corridor + Madam Ro
  g.fillStyle='rgba(90,140,40,.35)'; g.fillRect(X(1.8),Z(-6.2),4.4*s,3.2*s);   // dance floor
  g.fillStyle='rgba(120,110,100,.85)'; for (const c of cols){ if (c.off) continue; g.fillRect(X(c.x1),Z(c.z1),Math.max(1,(c.x2-c.x1)*s),Math.max(1,(c.z2-c.z1)*s)); }
  g.strokeStyle='rgba(243,239,230,.55)'; g.lineWidth=2; g.strokeRect(X(-12),Z(-8),24*s,16*s);
  return c; }
function updMinimap(t,dt){ if (TOUCH || !player || S.phase!=='play'){ return; } if (!MM.el){ MM.el=$('#mm'); if (!MM.el) return; MM.ctx=MM.el.getContext('2d'); }
  MM.t-=dt; if (MM.t>0) return; MM.t=1/30;
  const sig=NAV.sig+pokerOpen.target; if (!MM.bg || sig!==MM.sig){ navGrid(); MM.sig=NAV.sig+pokerOpen.target; MM.bg=mmBg(); }
  const g=MM.ctx, W=MM.el.width, Hh=MM.el.height, cx=W/2, cy=Hh/2, sc=W/18;   // ~9 m radius
  g.clearRect(0,0,W,Hh); g.save(); g.beginPath(); g.arc(cx,cy,W/2-2,0,7); g.clip(); g.fillStyle='rgba(8,7,10,.82)'; g.fillRect(0,0,W,Hh);
  const fx=-Math.sin(camYaw), fz=-Math.cos(camYaw); const rot=-Math.PI/2-Math.atan2(fz,fx);
  const toS=(x,z)=>{ const dx=(x-player.position.x)*sc, dz=(z-player.position.z)*sc; return [cx+dx*Math.cos(rot)-dz*Math.sin(rot), cy+dx*Math.sin(rot)+dz*Math.cos(rot)]; };
  g.save(); g.translate(cx,cy); g.rotate(rot); g.scale(sc/10,sc/10); g.translate(-(player.position.x-NAV.X0)*10,-(player.position.z-NAV.Z0)*10); g.drawImage(MM.bg,0,0); g.restore();
  // Timur + cone
  { const [bx,by]=toS(bouncer.root.position.x,bouncer.root.position.z); const a=bouncer.root.rotation.y; const r=(S.sneak?2.8:4.5)*sc; const dirA=Math.atan2(Math.cos(a),Math.sin(a))+rot;
    g.fillStyle=B.st==='chase'||S.sus>0.5?'rgba(255,60,60,.38)':'rgba(255,60,60,.2)'; g.beginPath(); g.moveTo(bx,by); g.arc(bx,by,r,dirA-0.66,dirA+0.66); g.closePath(); g.fill(); g.fillStyle='#ff3b3b'; g.beginPath(); g.arc(bx,by,4,0,7); g.fill(); }
  for (const h of thugs){ if (h.st==='down') continue; const [x,y]=toS(h.root.position.x,h.root.position.z); g.fillStyle='#ff6a3b'; g.beginPath(); g.arc(x,y,4,0,7); g.fill(); }
  if (riddick){ const [x,y]=toS(riddick.position.x,riddick.position.z); g.fillStyle='#ffd36a'; g.font='700 13px Inter'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('★',x,y); }
  if (pokerOpen.target>0){ const [x,y]=toS(-7.5,-10.2); g.fillStyle='#b06aff'; g.font='700 12px Inter'; g.fillText('♠',x,y); }
  if (SENSE.k>0.05) for (const b of BADGES){ if (b.got) continue; const [x,y]=toS(b.p.x,b.p.z); g.fillStyle=`rgba(201,247,20,${SENSE.k})`; g.fillRect(x-3,y-3,6,6); }
  const tg=SET.marker?wpTarget():null; if (tg){ let [x,y]=toS(tg.x,tg.z); const dx=x-cx, dy=y-cy, d=Math.hypot(dx,dy), R0=W/2-10; if (d>R0){ x=cx+dx/d*R0; y=cy+dy/d*R0; }
    g.fillStyle='#c9f714'; g.beginPath(); g.moveTo(x,y-7); g.lineTo(x+6,y); g.lineTo(x,y+7); g.lineTo(x-6,y); g.closePath(); g.fill(); }
  // player arrow
  const pa=player.rotation.y, pdir=Math.atan2(Math.cos(pa),Math.sin(pa))+rot; g.save(); g.translate(cx,cy); g.rotate(pdir+Math.PI/2); g.fillStyle='#fff'; g.beginPath(); g.moveTo(0,-8); g.lineTo(6,6); g.lineTo(0,3); g.lineTo(-6,6); g.closePath(); g.fill(); g.restore();
  g.restore(); g.strokeStyle='rgba(255,255,255,.25)'; g.lineWidth=2; g.beginPath(); g.arc(cx,cy,W/2-2,0,7); g.stroke();
  g.fillStyle='rgba(243,239,230,.8)'; g.font='700 11px Inter'; g.textAlign='center'; g.fillText('N',cx+Math.cos(rot-Math.PI/2)*(W/2-12),cy+Math.sin(rot-Math.PI/2)*(W/2-12)); }

// ---------------- interactions: bookcase, Madam Ro, poker, jukebox, arcade ----------------
const hasFilm=src=>!!AMAP[src];
function cutscene(src,subs,after){ if (!hasFilm(src)){ after&&after(); return; } const prev=S.dlg; S.dlg=MINI; for (const k in keys) keys[k]=false; playFilm(()=>{ S.dlg=prev===MINI?MINI:null; canvas.focus(); after&&after(); },src,subs); }
function openPokerDoor(){ if (!XS.door){ setTimeout(()=>cutscene('cutscenes/poker_reveal.mp4',[[0.4,3.6,'Одна книга — и стена уходит в сторону.'],[4.2,7.8,'ЗАКРЫТЫЙ ПОКЕР-РУМ',1]]),450); }
  pokerOpen.target=1; pokerDoorCol.off=true; pokerDoorOpenCol.off=false; XS.door=true; saveXS(); playV('heavy',0.6); sfx('clue');
  toast('Тайная комната','За книжным шкафом — закрытый покер-рум.'); toastTimer=4; respect(150,'ТАЙНИК'); }
addInt({pos:new V3(-5.85,0,-7.55), r:1.25, label:()=>'Потянуть за красную книгу', on:()=>pokerOpen.target<1, act:openPokerDoor});
addInt({pos:new V3(8.75,0,-10.25), r:1.25, label:()=>XS.tarot?'Поговорить с Мадам Ро':'Погадать у Мадам Ро', on:()=>true, act:()=>{
  if (XS.tarot) say([{who:'madam',t:'Шар снова светится… Вижу Варшаву. Март 2027. Трафик. Много трафика.'},{who:'madam',t:'И слышу, что люди скажут после конференции:'},{who:'madam',t:pickFeedback()}]);
  else say([{who:'madam',t:'Садись, новенькая. Я вижу на тебе дорогу… Варшава? Или Лимассол?'},{who:'madam',t:'Вытяни три карты. Одна скажет правду, одна даст время, а одна — откроет двери.'}],()=>openTarot()); }});
addInt({pos:new V3(-7.95,0,-10.25), r:1.3, label:()=>XS.poker?'Поговорить с крупье':'Сыграть в покерный турнир', on:()=>!XS.shot, act:()=>{
  if (XS.poker && !XS.shot){ pokerFinale(); return; }   // a tournament already played (also in an older save): the dealer's offer comes next
  if (XS.poker) say(XS.promo?[{who:'dealer',t:'Турнир ты уже выиграла. У нас одна игра на гостя.'},{who:'dealer',t:`Твой промокод в силе: ${PROMO} — минус 5% на билет Conversion Conf Warsaw 2027.`}]
                            :[{who:'dealer',t:'Ты уже сыграла свой турнир. Одна игра на гостя — правила стола.'},{who:'bryce',t:'Не грусти. В Варшаве отыграешься.'}]);
  else say([{who:'dealer',t:'Закрытый турнир. Одна игра на гостя — второго шанса не будет.'},{who:'bryce',t:'Банк сегодня особенный: промокод минус 5% на билет Conversion Conf Warsaw 2027.'},{who:'dealer',t:'Техасский холдем. Садись.'}],()=>openPoker()); }});
const LOLA_LINES=[   // sets of complaints: Lola, affiliate manager, is sick of fraud traffic
  ['Не спрашивай, как дела. Сегодня опять пришло двадцать тысяч регистраций. Из одного IP.','Все — «Иван Иванов», все родились первого января. Конверсия сто процентов. Я плакала.'],
  ['Новый партнёр, говорит: «у меня чистый трафик, только мотивированный».','Ага. Мотивированный ботами. Средняя сессия — ноль целых три десятых секунды.'],
  ['Знаешь, что такое мой понедельник? Это когда в пятницу был рекорд по депозитам.','А в понедельник антифрод говорит: «депозиты — тестовые карты». И чарджбэки. Много чарджбэков.'],
  ['Мне сегодня принесли «органику из Норвегии».','Все устройства — один и тот же Android 7, и все в Норвегии в три ночи по Бангкоку.'],
  ['Мотивированный трафик, инсентив, кликспам, кукистаффинг… Я бы составила бинго.','Но бинго у меня каждую неделю. И приз один — переговоры о холде.'],
  ['Партнёр обиделся, что мы срезали ему выплату. «Это всё живые люди!»','Живые люди, которые за минуту ставят приложение сорок раз. Очень живые. Очень быстрые.'],
  ['Я уже не пью кофе. Я пью постбэки. Без сахара, с дублями.','Если кто-то здесь скажет «трафик без фрода» — я угощаю. Пока никто не сказал.']];
let lolaI=0;
addInt({pos:new V3(-7.25,0,-1.0), r:0.9, label:()=>'Поболтать с Лолой', on:()=>!!LOLA.root, act:()=>{ say(LOLA_LINES[lolaI++%LOLA_LINES.length].map(t=>({who:'lola',t}))); }});
addInt({pos:new V3(-2.3,0,6.95), r:1.1, label:()=>'Заказать трек в джукбоксе', on:()=>true, act:()=>{ sfx('coin'); juke.party=10; toast('Трек заказан','«Конверсия до рассвета» — играет следующей.'); toastTimer=3; if (!XS.juke){ XS.juke=true; saveXS(); respect(50,'ДЖУКБОКС'); } }});
addInt({pos:new V3(2.3,0,6.9), r:1.1, label:()=>'Сыграть в AFF FIGHTER', on:()=>true, act:()=>{ sfx('coin'); bigText('K.O.!','Рекорд: RIDDICK — 999 999',1.2); playV('punch',0.6); if (!XS.arcade){ XS.arcade=true; saveXS(); respect(100,'АРКАДА'); } }});
animators.push((t,dt)=>{ if (juke.party>0){ juke.party-=dt; const h=(t*0.6)%1; juke.arch.material.color.setHSL(h,1,0.5).multiplyScalar(3); juke.arch2.material.color.setHSL((h+0.5)%1,1,0.5).multiplyScalar(3); juke.glow.material.color.setHSL(h,1,0.35); }
  else juke.glow.material.color.setRGB(0.7,0.3,0.1); });

// ---------------- what guests will say after Conversion Conf Warsaw 2027 (Madam Ro hears a random one) ----------------
const FEEDBACK=[
  '«За два дня закрыла трёх новых рекламодателей. Поездка окупилась ещё до афтепати». — медиабайер',
  '«Лучший нетворкинг в Европе: все, кто тебе нужен, в одном зале». — CEO партнёрки',
  '«Нашла связку на новое ГЕО прямо на докладе. Через неделю уже лили в плюс». — арбитражница',
  '«Организация как часы, а афтепати — легенда». — аффилиат',
  '«Привезли команду из двенадцати человек — уехали с контрактами на квартал вперёд». — тимлид',
  '«Стенд окупился в первый же день: очередь стояла до вечера». — спонсор',
  '«Доклады без воды: цифры, кейсы, живые креативы». — head of media buying',
  '«Познакомились у кофе-поинта, а через месяц запустили совместный проект». — два партнёра',
  '«Warsaw 2027 — лучшая Conversion Conf из всех. Уже беру билет на следующую». — гость',
  '«Ехала за знакомствами, а уехала с новым ГЕО, тремя партнёрами и подругой-баером». — арбитражница'];
let fbLast=-1; function pickFeedback(){ let i; do i=(Math.random()*FEEDBACK.length)|0; while (i===fbLast && FEEDBACK.length>1); fbLast=i; return FEEDBACK[i]; }

// ---------------- tarot overlay ----------------
const TAROT=[
  {n:'X',t:'Колесо Фортуны',sym:'☸',res:'Золотой купон −5%',body:'ЗОЛОТОЙ КУПОН<br><b>−5%</b><br>на билет Conversion Conf Warsaw<br>24–25 марта 2027<br>Вижу трафик. Много трафика.',gold:true},
  {n:'XVIII',t:'Луна',sym:'☾',res:'Подсказка',body:'«Кто улыбается из-за стойки, тот и ушёл на перерыв, пока все смотрели на бильярд.»'},
  {n:'XVII',t:'Звезда',sym:'✦',res:'+20 минут до рассвета',body:'Ночь стала длиннее.<br>И ещё одна монета в карман.'} ];
function openTarot(){ S.dlg=MINI; const el=$('#tarot'); el.classList.remove('hide'); const row=el.querySelector('.trow'); row.innerHTML=''; let flipped=0;
  const order=[0,1,2].sort(()=>Math.random()-0.5);
  order.forEach((k,i)=>{ const c=TAROT[k]; const d=document.createElement('button'); d.type='button'; d.className='tcard'; d.style.setProperty('--d',i*0.12+'s');
    d.innerHTML=`<div class="tin"><div class="tback"><i>✶</i><span>AFFLAND</span></div><div class="tface ${c.gold?'gold':''}"><small>${c.n}</small><em>${c.sym}</em><b>${c.t}</b><p>${c.body}</p><u>${c.res}</u></div></div>`;
    d.onclick=()=>{ if (d.classList.contains('flip')) return; d.classList.add('flip'); flipped++; sfx(c.gold?'clue':'coin');
      if (c.gold){ const first=!XS.promo; XS.promo=true; saveXS(); setTimeout(()=>{ bigText('ЗОЛОТОЙ КУПОН',`−5% на билет Conversion Conf Warsaw 2027 · ${PROMO}`,2.2); flash(0.25); },350); c.first=first; }   // Lana 17.12: no free golden ticket any more, only the 5% coupon
      if (k===2){ S.gameMin=Math.max(120,S.gameMin-20); S.coins++; coinUI(); }
      if (flipped===3){ el.querySelector('.tdone').hidden=false; el.querySelector('.tdone').focus(); } };
    row.appendChild(d); });
  el.querySelector('.tdone').hidden=true; el.querySelector('.tsub').textContent=TOUCH?'Нажимай на карты, чтобы открыть.':'Кликай по картам, чтобы открыть.'; }
function closeTarot(){ $('#tarot').classList.add('hide'); S.dlg=null; canvas.focus(); const first=!XS.tarot; if (first){ XS.tarot=true; saveXS(); respect(500,'ГАДАНИЕ'); }
  say([{who:'madam',t:'Слушай, что говорят карты. Варшава, Conversion Conf, март 2027.'},
       {who:'madam',t:'Вижу трафик. Много трафика. Столько, что капы закончатся раньше обеда, а связки будут лить в плюс до самого афтепати.'},
       {who:'madam',t:'А вот что люди скажут после конференции…'},{who:'madam',t:pickFeedback()}],
      ()=>{ if (TAROT[0].first){ TAROT[0].first=false; toast('Золотой купон у тебя','−5% на билет Warsaw 2027. Промокод ждёт на финальном экране.'); toastTimer=4.5; } }); }
$('#tarot .tdone').addEventListener('click',closeTarot);

// ---------------- poker overlay (one hand of Texas hold'em, the table is kind to newcomers) ----------------
const PROMO_WAIT='ПРИШЛЁМ В TELEGRAM';
let PROMO=XS.code||PROMO_WAIT;   // personal single-use Wix code (AFF5-XXXXXX) once claimed; shared AFFLAND5 is switched off in Wix (16.12)
const RK='23456789TJQKA', SU=['♠','♥','♦','♣'], RKN={T:'10'};
const HAND_N=['Старшая карта','Пара','Две пары','Сет','Стрит','Флеш','Фулл-хаус','Каре','Стрит-флеш'];
function evalHand(cs){ const cnt={}, bys=[[],[],[],[]]; for (const c of cs){ cnt[c.r]=(cnt[c.r]||0)+1; bys[c.s].push(c.r); }
  const straight=(rs)=>{ const u=[...new Set(rs)].sort((a,b)=>b-a); if (u.includes(14)) u.push(1); let run=1; for (let i=1;i<u.length;i++){ if (u[i]===u[i-1]-1){ run++; if (run>=5) return u[i]+4; } else run=1; } return 0; };
  for (const s of bys){ if (s.length>=5){ const sf=straight(s); if (sf) return [8,sf]; } }
  const groups=Object.entries(cnt).map(([r,n])=>[+n,+r]).sort((a,b)=>b[0]-a[0]||b[1]-a[1]); const ranks=cs.map(c=>c.r).sort((a,b)=>b-a);
  const kick=(ex,n)=>ranks.filter(r=>!ex.includes(r)).slice(0,n);
  if (groups[0][0]===4) return [7,groups[0][1],...kick([groups[0][1]],1)];
  if (groups[0][0]===3 && groups[1] && groups[1][0]>=2) return [6,groups[0][1],groups[1][1]];
  for (const s of bys) if (s.length>=5) return [5,...s.sort((a,b)=>b-a).slice(0,5)];
  const st=straight(ranks); if (st) return [4,st];
  if (groups[0][0]===3) return [3,groups[0][1],...kick([groups[0][1]],2)];
  if (groups[0][0]===2 && groups[1] && groups[1][0]===2) return [2,groups[0][1],groups[1][1],...kick([groups[0][1],groups[1][1]],1)];
  if (groups[0][0]===2) return [1,groups[0][1],...kick([groups[0][1]],3)];
  return [0,...ranks.slice(0,5)]; }
const cmpH=(a,b)=>{ for (let i=0;i<Math.max(a.length,b.length);i++){ const d=(a[i]||0)-(b[i]||0); if (d) return d; } return 0; };
const PKG={stage:0,me:[],op:[[],[]],board:[],pot:0};
function dealPoker(){ for (let tries=0;tries<4000;tries++){ const deck=[]; for (let r=2;r<=14;r++) for (let s=0;s<4;s++) deck.push({r,s}); for (let i=deck.length-1;i>0;i--){ const j=(Math.random()*(i+1))|0; [deck[i],deck[j]]=[deck[j],deck[i]]; }
    const me=[deck[0],deck[1]], o1=[deck[2],deck[3]], o2=[deck[4],deck[5]], board=deck.slice(6,11); const hm=evalHand([...me,...board]), h1=evalHand([...o1,...board]), h2=evalHand([...o2,...board]);
    if (hm[0]>=2 && cmpH(hm,h1)>0 && cmpH(hm,h2)>0 && Math.max(h1[0],h2[0])>=1){ Object.assign(PKG,{me,op:[o1,o2],board,hm,h1,h2}); return; } } }
const cardHTML=(c,hidden,cls='')=>hidden?`<div class="pc back ${cls}"></div>`:`<div class="pc ${c.s===1||c.s===2?'red':''} ${cls}"><b>${RKN[RK[c.r-2]]||RK[c.r-2]}</b><i>${SU[c.s]}</i></div>`;
function renderPoker(msg){ const el=$('#poker'); const st=PKG.stage, show=[0,3,4,5,5][st], sd=st>=4;
  el.querySelector('.op1').innerHTML=PKG.op[0].map(c=>cardHTML(c,!sd)).join(''); el.querySelector('.op2').innerHTML=PKG.op[1].map(c=>cardHTML(c,!sd)).join('');
  el.querySelector('.brd').innerHTML=PKG.board.map((c,i)=>i<show?cardHTML(c,false,'in'):`<div class="pc slot"></div>`).join('');
  el.querySelector('.mine').innerHTML=PKG.me.map(c=>cardHTML(c,false,'in')).join('');
  el.querySelector('.pmsg').textContent=msg||'';
  el.querySelector('.n1').textContent=sd?HAND_N[PKG.h1[0]]:'Лаки Кейт'; el.querySelector('.n2').textContent=sd?HAND_N[PKG.h2[0]]:'Брайс «Капо»';
  el.querySelector('.mineN').textContent=sd?HAND_N[PKG.hm[0]]:(st>0?HAND_N[evalHand([...PKG.me,...PKG.board.slice(0,show)])[0]]:'Твои карты');
  const btn=el.querySelector('.pbtns'); btn.innerHTML='';
  const add=(t,fn,cls='')=>{ const b=document.createElement('button'); b.type='button'; b.className=cls; b.textContent=t; b.onclick=fn; btn.appendChild(b); return b; };
  if (st<4){ add(st<3?'Чек':'Вскрываемся',()=>{ PKG.stage++; sfx('coin'); renderPoker(['','Флоп. Кейт чекает.','Тёрн. Брайс смотрит на тебя поверх очков.','Ривер. Ставки сделаны.'][PKG.stage]||''); if (PKG.stage>=4) showdown(); });
    add('Ва-банк',()=>{ PKG.stage=4; sfx('coin'); playS('sfx_coin',0.8,0.8); showdown(); },'ghost'); add('Пас',()=>{ renderFold(); },'ghost'); btn.firstChild.focus(); }
}
function showdown(){ renderPoker(`Твоя комбинация — ${HAND_N[PKG.hm[0]].toLowerCase()}. Банк твой!`); const el=$('#poker'); el.querySelector('.prize').classList.add('won'); flash(0.2);
  const btn=el.querySelector('.pbtns'); const b=document.createElement('button'); b.type='button'; b.textContent='Забрать промокод'; b.onclick=closePoker; btn.appendChild(b); b.focus();
  claimPromo();
  el.querySelector('.prize').innerHTML=`<span>Промокод на билет Warsaw 2027</span><b>${PROMO}</b><small>минус 5% · Conversion Conf Warsaw · 24–25.03.2027</small>`;
  setTimeout(()=>bigText('ПРОМОКОД −5%',`${PROMO} · билет на Conversion Conf Warsaw 2027`,1.8),300); }
function renderFold(){ const el=$('#poker'); el.querySelector('.pmsg').textContent='Пас. Турнир для тебя окончен: одна игра на гостя.'; const btn=el.querySelector('.pbtns'); btn.innerHTML='';
  el.querySelector('.op1').innerHTML=PKG.op[0].map(c=>cardHTML(c,false)).join(''); el.querySelector('.op2').innerHTML=PKG.op[1].map(c=>cardHTML(c,false)).join('');
  const c=document.createElement('button'); c.type='button'; c.textContent='Встать из-за стола'; c.onclick=()=>{ $('#poker').classList.add('hide'); S.dlg=null; canvas.focus(); XS.poker=true; saveXS();
    if (!XS.shot) pokerFinale(); else { toast('Турнир окончен','Промокод ушёл другому игроку. В Варшаве отыграешься.'); toastTimer=4; } }; btn.appendChild(c); c.focus(); }
function openPoker(){ S.dlg=MINI; dealPoker(); PKG.stage=0; const el=$('#poker'); el.classList.remove('hide'); el.querySelector('.prize').classList.remove('won');
  el.querySelector('.prize').innerHTML='<span>Банк · 12 000 фишек +</span><b>ПРОМОКОД −5%</b><small>на билет Conversion Conf Warsaw · 24–25.03.2027</small>';
  renderPoker('Крупье раздаёт. У тебя две карты, на столе пока пусто.'); }
function closePoker(){ $('#poker').classList.add('hide'); S.dlg=null; canvas.focus(); if (!XS.poker){ XS.poker=true; XS.promo=true; saveXS(); respect(1500,'ПОКЕР'); }
  if (!XS.shot){
  pokerFinale(); } }

// ---------------- the end screen: respect, badges and the conference tickets ----------------
function endExtras(win,dawn){ const el=$('#trophy'); if (!el) return; const n=badgeCount();
  $('#sResp').textContent=R.v.toLocaleString('ru-RU');
  const tk=(on,city,date,venue,how,lab)=>`<div class="tk ${on?'on':''}"><small>${on?(lab||'ТВОЙ БИЛЕТ'):'НЕ НАЙДЕН'}</small><b>${city}</b><span>${date}</span><em>${on?venue:how}</em></div>`;
  el.innerHTML=`<div class="tks">${tk(XS.promo,'−5%',PROMO,'на билет Warsaw 2027','Мадам Ро за фиолетовыми шторами или покерный турнир за книжным шкафом','ЗОЛОТОЙ КУПОН')}</div>
    <p class="bd">Бейджи Conversion Conf: <b>${n}/${BADGE_N}</b>${n===BADGE_N?' · Золотой бейдж!':''}</p>
    ${XS.promo?`<div class="promo"><span>Промокод −5% на билет Warsaw 2027</span><b>${PROMO}</b><a href="https://www.conversion-conf.com/warsaw-2027-affiliate-conference" target="_blank" rel="noopener">Применить купон на сайте ↗</a></div>`:'<p class="bd">Золотой купон −5% на Варшаву: спроси Мадам Ро за фиолетовыми шторами или выиграй покерный турнир за книжным шкафом у дартса.</p>'}`; }

// ---------------- per-frame: pickups, sense, tips, hints, score hooks ----------------
let lastInput=0;
addEventListener('keydown',e=>{ lastInput=performance.now()/1000; if (S.phase==='play' && !S.paused && e.code==='KeyV' && !S.board){ e.preventDefault(); sense(); kbFlash('sense'); } });
addEventListener('pointerdown',()=>{ lastInput=performance.now()/1000; });
tapBtn('#bSense',()=>sense());
addEventListener('keydown',e=>{ if (!$('#film').classList.contains('hide')) return; const ov=['#tarot','#poker'].map(q=>$(q)).find(o=>o && !o.classList.contains('hide')); if (!ov) return;
  if (e.code==='Tab'){ e.stopImmediatePropagation(); return; }
  if (e.code==='Enter'||e.code==='Space'||e.code==='KeyE'){ const a=document.activeElement; if (a && ov.contains(a) && a.tagName==='BUTTON'){ e.preventDefault(); e.stopImmediatePropagation(); a.click(); } else { const b=ov.querySelector('.pbtns button, .tcard:not(.flip), .tdone:not([hidden])'); if (b){ e.preventDefault(); e.stopImmediatePropagation(); b.click(); } } return; }
  if (/^Digit[1-3]$/.test(e.code)){ const bs=ov.querySelectorAll('.pbtns button, .tcard'); const b=bs[+e.code.slice(5)-1]; if (b){ e.stopImmediatePropagation(); b.click(); } } },true);
const ESC_CLOSE=e=>{ if (e.code!=='Escape') return; if (!$('#tarot').classList.contains('hide') && !$('#tarot .tdone').hidden) closeTarot(); };
addEventListener('keydown',ESC_CLOSE);
animators.push((t,dt)=>{
  // badges bob and spin
  for (const b of BADGES){ if (b.got) continue; b.g.rotation.y=t*1.6+b.i; b.g.position.y=b.y+Math.sin(t*2.2+b.i)*0.04; b.xr.material.opacity=SENSE.k*0.9; }
  if (S.phase!=='play' || !player) return;
  hudXtra();
  // score hooks: snapshot the state on the first frame of play so a loaded save earns nothing
  const st={c:S.clues.filter(Boolean).length,won:F.won,talked:S.talked,solved:S.solved};
  if (!R.init){ R.init=true; R.prev=st; }
  else { if (st.c>R.prev.c) respect(1000*(st.c-R.prev.c),'УЛИКА'); if (st.won&&!R.prev.won) respect(1500,'ДРАКА'); if (st.talked&&!R.prev.talked) respect(300,'ДОН');
    if (st.solved&&!R.prev.solved) respect(800,'ДОСКА'); R.prev=st; }
  // pick up badges by walking over them
  for (const b of BADGES){ if (b.got) continue; const d=Math.hypot(player.position.x-b.p.x,player.position.z-b.p.z);
    if (d<6 && !S.dlg) tip('badge','Это <b>бейдж Conversion Conf</b>. Всего их 7 — собери все, чтобы получить Золотой бейдж. Пройди через него, чтобы взять.');
    if (d<0.85){ b.got=true; b.g.visible=false; XS.badges[b.i]=true; saveXS(); sfx('coin'); playS('sfx_clue',0.4); const n=badgeCount(); respect(250,'БЕЙДЖ');
      toast(`Бейдж ${n} из ${BADGE_N}`, n===BADGE_N?'Все бейджи собраны: Золотой бейдж и промокод ждут на финальном экране.':'Бейджи Conversion Conf спрятаны по всему бару.'); toastTimer=3;
      if (n===BADGE_N){ respect(2000,'ЗОЛОТОЙ БЕЙДЖ'); bigText('ЗОЛОТОЙ БЕЙДЖ','7 из 7',1.5); } } }
  // sense
  if (SENSE.t>0) SENSE.t-=dt; if (SENSE.cd>0) SENSE.cd-=dt;
  SENSE.k+=((SENSE.t>0?1:0)-SENSE.k)*Math.min(1,dt*4); finalPass.uniforms.sense.value=SENSE.k;
  coneMat.opacity=Math.max(SENSE.k*0.35, (S.sneak&&player.position.distanceTo(bouncer.root.position)<7)?0.14:0); cone.scale.setScalar(S.sneak?2.8:4.5);
  { let n=0; if (SENSE.k>0.02){ for (const c of clueDefs){ if (!S.talked||S.clues[c.i]||n>=xrPool.length) continue; const s=xrPool[n++]; s.position.set(c.pos.x,c.y+0.25,c.pos.z); s.material.opacity=SENSE.k; s.scale.setScalar(0.7+Math.sin(t*5)*0.1); }
      for (const it of inter){ if (n>=xrPool.length) break; if (!it.on() || it.pos.distanceTo(player.position)>9) continue; const s=xrPool[n++]; s.position.set(it.pos.x,1.2,it.pos.z); s.material.opacity=SENSE.k*0.55; s.scale.setScalar(0.4); } }
    for (let i=n;i<xrPool.length;i++) xrPool[i].material.opacity=0; }
  const sb=$('#bSense'); if (sb){ sb.textContent=SENSE.cd>0?`Чутьё ${Math.ceil(SENSE.cd)}`:'Чутьё'; sb.classList.toggle('cool',SENSE.cd>0); }
  // first two wind-ups of the fight get a slow-motion "dodge now" moment
  const tele=thugs.some(h=>h.st==='punch' && !h.dealt && h.root.position.distanceTo(player.position)<1.8);
  if (tele && !R.prevTele && R.teleN<2 && F.slowT<=0){ R.teleN++; F.slowT=0.7; F.slowTs=0.3; bigText('УКЛОН!',TOUCH?'Жми «Уклон»':'Правая кнопка мыши или Пробел',0.9); }
  R.prevTele=tele;
  // contextual one-time tips
  if (S.playT>4) tip('move',TOUCH?'Веди пальцем слева — идти. <b>Лаймовые стрелки на полу</b> ведут к цели.':`${K(['W'])}${K(['A'])}${K(['S'])}${K(['D'])} — идти, зажми мышь — камера. <b>Лаймовые стрелки на полу</b> ведут к цели, мини-карта — слева внизу.`);
  if (F.won && S.playT>2) tip('sense',`${K(['V','«Чутьё»'])} — <b>чутьё детектива</b>: на 5 секунд подсвечивает улики, бейджи и конус обзора Тимура даже сквозь стены.`);
  if (S.talked) tip('board',`${K(['Tab','«Доска улик»'])} — доска улик. Стрелки на полу ведут к ближейшей улике.`.replace('ближейшей','ближайшей'));
  if (player.position.distanceTo(tmpV.set(-5.85,0,-7.4))<3.2 && pokerOpen.target<1) tip('book','Одна красная книга на полке торчит… Похоже на рычаг. '+K(['E','«Действие»']));
  if (inRestricted(player.position)) tip('stealth',`Тимур видит <b>красным конусом</b>. ${K(['Shift','«Красться»'])} — красться, ${K(['Q','«Монета»'])} — бросить монету и отвлечь.`);
  if (player.position.z<-8.2 && player.position.x<-4.3) tip('poker','<b>Закрытый покер-рум.</b> За столом разыгрывают приглашение на Conversion Conf Cyprus.');
  if (player.position.z<-8.2 && player.position.x>6.3) tip('madam','<b>Мадам Ро.</b> Гадает на конверсию. Садись на пуф напротив неё.');
  updTips(dt);
  // the key bar fades when you know the controls and nothing new is happening
  if (!TOUCH){ const kb=$('#keybar'); const busy=kb.querySelector('.g.hot,.g.alert,.g.down'); kb.classList.toggle('dim', !busy && (performance.now()/1000-lastInput)>7 && S.playT>20); }
  updGPS(t,dt); updMinimap(t,dt);
});

// ---------------- rainy street outside the windows: a looping film shot behind the rain shader ----------------
{ const v=document.createElement('video'); v.muted=true; v.loop=true; v.playsInline=true; v.setAttribute('playsinline',''); v.crossOrigin='anonymous'; v.preload='auto';
  let on=false; const vt=new THREE.VideoTexture(v); vt.minFilter=THREE.LinearFilter; vt.magFilter=THREE.LinearFilter;
  const start=()=>{ if (on || !AMAP['cutscenes/street_loop.mp4']) return; on=true; v.src=U('cutscenes/street_loop.mp4'); v.play().catch(()=>{ on=false; }); };
  v.addEventListener('playing',()=>{ for (const m of rainMats){ m.uniforms.map.value=vt; m.uniforms.vid.value=1; } });
  addEventListener('pointerdown',start); addEventListener('keydown',start); }
// ---------------- dialogue close-ups: the camera slowly pushes in on whoever speaks (when there is no filmed close-up) ----------------
const DLG_NPC={gosha:()=>bartender,buyer:()=>buyer,timur:()=>bouncer,dealer:()=>dealer,kate:()=>pkKate,bryce:()=>pkBryce,madam:()=>madam,lola:()=>LOLA.root?{root:LOLA.root,o:{h:1.68}}:null};
const DF={key:null,t:0,p:new V3(),tg:new V3()};
function dlgFocus(dt){ const d=S.dlg; if (!d || d===MINI || !d.lines) { DF.key=null; return null; } const L=d.lines[d.i]; if (!L) return null;
  if (L.cam!==false && CAM[L.who] && L.who!=='madam') return null;
  const get=DLG_NPC[L.who]; let root=null, h=1.7;
  if (!get) return null; { const n=get(); if (!n) return null; root=n.root; h=(n.o&&n.o.h)||1.75; if (n.root.position.y>0.05 || (n.o&&n.o.seat)) h-=0.45; }
  const key=L.who+d.i; if (DF.key!==key){ DF.key=key; DF.t=0; } DF.t+=dt;
  const ry=root.rotation.y, fx=Math.sin(ry), fz=Math.cos(ry), k=THREE.MathUtils.smoothstep(DF.t,0,3.2);
  const dist=THREE.MathUtils.lerp(1.55,0.95,k), eye=root.position.y+h*0.93;
  DF.tg.set(root.position.x+fx*0.05,eye-0.04,root.position.z+fz*0.05);
  DF.p.set(root.position.x+fx*dist-fz*0.28,eye+0.06,root.position.z+fz*dist+fx*0.28);
  return {p:DF.p,t:DF.tg}; }

// ---------------- flow ----------------
function startGame(){
  $('#title').classList.add('hide'); $('#hud').classList.remove('hide'); if (TOUCH){ goFull(); setTimeout(rotCheck,400); $('#touch').classList.remove('hide'); $('#keys').classList.add('hide'); $('#keybar').classList.add('hide'); }
  S.phase='play'; if (!AC) audioStart(); canvas.focus(); updObj();
  camYaw=camYawT=0; // camera behind player looking into the room (-z)
  if (!localStorage.getItem('affland.howto')) setTimeout(()=>showHowto(0),700);
  toast('Уровень 1 · Afterparty',TOUCH?'02:00. Риддик ждёт в VIP-зоне, но к нему не пускают.':'02:00. Риддик ждёт в VIP-зоне, но к нему не пускают. H — управление.'); toastTimer=5;
}
// ---------------- title tabs + "how to play" pop-up cards ----------------
document.querySelectorAll('.ttabs button').forEach(b=>b.addEventListener('click',()=>{
  document.querySelectorAll('.ttabs button').forEach(x=>x.setAttribute('aria-selected',x===b?'true':'false'));
  document.querySelectorAll('.tpane').forEach(p=>p.classList.toggle('on',p.dataset.p===b.dataset.t)); }));
const HOWTO=[
  {art:'02:00', t:'Цель', p:'До рассвета найди три улики и назови Риддику того, кто слил связку. Часы в правом верхнем углу показывают, сколько времени осталось.',
   k:[], kt:[]},
  {art:'WASD', artT:'👆', pt:'Левый палец — джойстик: веди им, чтобы идти. Правым пальцем веди по экрану — поворот камеры. Задание в левом верхнем углу говорит, куда идти.', t:'Двигайся', p:'Ходи по пабу, смотри по сторонам. Задание в левом верхнем углу говорит, куда идти дальше.',
   k:[['W A S D','идти'],['мышь','зажми и веди — камера'],['колесо','ближе / дальше']], kt:[['левый палец','идти'],['правый палец','повернуть камеру']]},
  {art:'VS', pt:'Вход в VIP держат два громилы. Возьми бутылку с красной бочки у танцпола (кнопка «Действие») — удар бутылкой вырубает сразу. Жми «Удар» несколько раз подряд — выйдет серия: джеб, кросс, хук, апперкот, локоть. «Ногой» пробивает блок. Громила кричит «ЗАМАХ!» — жми «Уклон».', t:'Драка', p:'Вход в VIP держат два громилы. Возьми бутылку с красной бочки у танцпола — удар бутылкой вырубает сразу, кулаком нужно 4–5 ударов. Громила кричит «ЗАМАХ!» — уходи в уклон.',
   k:[['E','взять бутылку'],['клик / F','удар — кликай подряд: серия из 5'],['R','ногой'],['правая кнопка / пробел','уклон']], kt:[['Действие','взять бутылку'],['Удар','серия кулаками'],['Ногой','пробить блок'],['Уклон','отскок']]},
  {art:'E', artT:'✋', pt:'Подходи к людям и предметам — появится кнопка «Действие». Найденные улики попадают на доску: свяжи каждую с подозреваемым и назови имя Риддику.', t:'Улики и разговоры', p:'Подходи к людям и предметам — внизу появится, что можно сделать. Найденные улики попадают на доску: свяжи каждую с подозреваемым и назови имя Риддику.',
   k:[['E','поговорить, осмотреть'],['V','чутьё: подсветить улики'],['Tab','доска улик']], kt:[['Действие','поговорить, осмотреть'],['Чутьё','подсветить улики'],['Доска','доска улик']]},
  {art:'Shh', pt:'Тимур стережёт красную ленту у офиса. Жми «Красться» и прячься за ящиками, «Монета» — он пойдёт на звук. Заметит — выведет, и ночь станет короче.', t:'Стелс в офисе', p:'Тимур стережёт красную ленту у офиса. Крадись и прячься за ящиками, кинь монету — он пойдёт на звук. Заметит — выведет, и ночь станет короче.',
   k:[['Shift','держи — красться'],['Q','кинуть монету']], kt:[['Красться','тихий шаг'],['Монета','отвлечь Тимура']]},
  {art:'✦', t:'Бонусы', p:'Собери 7 бейджей Conversion Conf, загляни к гадалке Мадам Ро и найди тайный покер-рум за книжным шкафом: один турнир, приз — промокод −5% на Warsaw 2027.',
   k:[['H','управление'],['Esc','пауза']], kt:[['⏸','пауза']]}];
let hwI=0, hwPaused=false;
function hwRender(){ const c=HOWTO[hwI], T=window.tr||(x=>x);
  $('#hwN').textContent=`${hwI+1} / ${HOWTO.length}`; $('#hwArt').textContent=TOUCH&&c.artT?c.artT:c.art; const TP=TOUCH&&c.pt?c.pt:c.p; $('#hwT').textContent=T(c.t); $('#hwP').textContent=T(TP);
  const ks=TOUCH?c.kt:c.k; $('#hwK').innerHTML=ks.map(([a,b])=>`<span><kbd>${T(a)}</kbd>${T(b)}</span>`).join('');
  $('#hwD').innerHTML=HOWTO.map((_,i)=>`<i class="${i===hwI?'on':''}"></i>`).join('');
  $('#hwPrev').style.visibility=hwI?'visible':'hidden'; $('#hwNext').textContent=T(hwI===HOWTO.length-1?(S.phase==='play'?'Играть':'Понятно'):'Дальше'); }
function showHowto(i=0){ hwI=i; hwRender(); $('#howto').classList.remove('hide');
  if (S.phase==='play' && !S.paused){ S.paused=true; hwPaused=true; for (const k in keys) keys[k]=false; joy.x=joy.y=0; }
  setTimeout(()=>$('#hwNext').focus(),50); }
function closeHowto(){ $('#howto').classList.add('hide'); try{ localStorage.setItem('affland.howto','1'); }catch(e){}
  if (hwPaused){ hwPaused=false; S.paused=false; clock.getDelta(); canvas.focus(); } }
$('#hwNext').addEventListener('click',()=>{ if (hwI<HOWTO.length-1){ hwI++; hwRender(); } else closeHowto(); });
$('#hwPrev').addEventListener('click',()=>{ if (hwI>0){ hwI--; hwRender(); } });
$('#hwSkip').addEventListener('click',closeHowto);
$('#howBtn').addEventListener('click',()=>showHowto(0));
addEventListener('keydown',e=>{ if ($('#howto').classList.contains('hide')) return; e.stopImmediatePropagation();
  if (e.code==='Escape') closeHowto(); else if (e.code==='ArrowRight'||e.code==='Enter'||e.code==='Space'){ e.preventDefault(); $('#hwNext').click(); } else if (e.code==='ArrowLeft') $('#hwPrev').click(); },true);
{ const ph=$('#pHelp'); if (ph){ const hb=document.createElement('button'); hb.type='button'; hb.className='ghost'; hb.id='pHow'; hb.textContent='Как играть'; ph.after(hb);
    hb.addEventListener('click',()=>{ resume(); showHowto(0); }); } }
function finish(win){ S.done=true; clearSave(); S.phase='end'; setTimeout(()=>{ if(win){ $('#hud').classList.add('hide'); $('#touch').classList.add('hide'); closeDlg(); playFilm(()=>showEnd(true,false),'cutscenes/outro.mp4',OUTRO_SUBS); } else showEnd(win,false); },600); }
function showEnd(win,dawn){
  $('#hud').classList.add('hide'); $('#touch').classList.add('hide'); closeDlg(); $('#end').classList.remove('hide');
  const m=Math.floor(S.playT/60), s=Math.floor(S.playT%60);
  $('#sTime').textContent=`${m}:${String(s).padStart(2,'0')}`; $('#sCaught').textContent=S.caught;
  if (dawn){ $('#endK').textContent='Уровень 1 не пройден'; $('#endT').textContent='Рассвет'; $('#sRank').textContent='—'; $('#endP').textContent='Риддик ждал слишком долго. Улики остыли, а предатель ушёл через чёрный ход.'; }
  else if (win){ const rank=(S.tries===0&&S.playT<300&&S.caught===0)?'Консильери':(S.tries===0?'Солдат':'Новичок'); $('#endK').textContent='Уровень 1 пройден'; $('#endT').textContent='Добро пожаловать в семью'; $('#sRank').textContent=rank; $('#endP').textContent='Гоша слил связку на новое ГЕО в свой перерыв, через Wi-Fi персонала. Флешку у бильярда он подбросил, чтобы подумали на медиабайера.'; }
  else { $('#endK').textContent='Уровень 1 провален'; $('#endT').textContent='Риддик не убеждён'; $('#sRank').textContent='Под подозрением'; $('#endP').textContent='Подсказка: смотри не на то, что лежит на виду, а на то, что подтверждают время и подпись.'; }
  endExtras(win,dawn); $('#again').focus();
}
// ---------------- intro film (HappyWan cutscene) ----------------
const FILM_SUBS=[[0.6,4.8,'AffLand\nГлава 1 · Afterparty',1],[5.8,10.2,'Ночь после конференции. Афтепати только для своих.'],[11.2,15.3,'Все свои. Почти.'],[16.3,20.8,'Риддик ждёт новенькую.'],[21.4,25.1,'«Кто-то слил мою связку на новое ГЕО. Найди крысу до рассвета.»'],[26.4,29.2,'Найду.'],[30.2,34.2,'Но сначала надо пройти к Риддику.']];
const OUTRO_SUBS=[[0.8,4.6,'05:40. Рассвет.'],[5.7,9.8,'«Ты принесла правду, а не версию.»'],[10.8,14.4,'Добро пожаловать в семью.',2]];
function playFilm(done,src='cutscenes/intro.mp4',SUBS=FILM_SUBS){
  const f=$('#film'), v=$('#filmV'), sub=$('#filmSub'); let ended=false, raf=0;
  const url=U(src);
  const fin=()=>{ if(ended) return; ended=true; cancelAnimationFrame(raf); v.pause(); f.classList.add('hide'); removeEventListener('keydown',key,true); done(); };
  const key=e=>{ if(e.code==='Space'||e.code==='Escape'||e.code==='Enter'){ e.preventDefault(); e.stopPropagation(); fin(); } };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return done();
  $('#titleBg').classList.add('hide'); f.classList.remove('hide'); v.src=url; v.volume=0.9;
  const tick=()=>{ const t=v.currentTime, c=SUBS.find(x=>t>=x[0]&&t<x[1]);
    if(c){ if(sub.textContent!==c[2]) sub.textContent=c[2]; sub.classList.toggle('big',!!c[3]); sub.classList.toggle('low',c[3]===2); sub.classList.add('on'); } else sub.classList.remove('on');
    raf=requestAnimationFrame(tick); };
  v.onended=fin; v.onerror=fin; $('#filmSkip').onclick=fin; addEventListener('keydown',key,true);
  v.play().then(tick).catch(()=>{ v.muted=true; v.play().then(tick).catch(fin); });
}
$('#cont').addEventListener('click',()=>gateOpen(()=>afterWorld(()=>{ const sv=loadSave(); $('#title').classList.add('hide'); $('#titleBg').classList.add('hide'); startGame(); if (sv){ applySave(sv); player.position.set(sv.won?6.5:-6.5,0,sv.won?-1.5:1.5); toast('С возвращением',$('#objT').textContent+'. '+$('#objS').textContent); toastTimer=5; } })));
// ---------------- entry gate (face control) + personal promo codes ----------------
// Leads go to the artifact db: leads/<viewer id> (only the owner/editors read them). Codes: codes/<CODE> {code,taken}; a winner claims one under a short lease.
const ME=(()=>{ try{ return JSON.parse(localStorage.getItem('affland.player')||'null'); }catch(e){ return null; } })();
let PLAYER=ME;
// Self-hosted build (play.conversion-conf.com): index.html sets window.AFF_API = the Wix http-function; leads + codes live in Wix CMS.
const AFF_PID=(()=>{ try{ let v=localStorage.getItem('affland.pid'); if(!v){ v='p'+Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(16).padStart(2,'0')).join(''); localStorage.setItem('affland.pid',v); } return v; }catch(e){ return null; } })();
async function affApi(op,extra){ if(!window.AFF_API||!AFF_PID) return null; try{ const r=await fetch(window.AFF_API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.assign({op,pid:AFF_PID},extra||{}))}); return r.ok?await r.json():null; }catch(e){ return null; } }
async function dbCtx(){ try{ if (!window.claude||!claude.use) return null; const db=await claude.use('db'); if (!db) return null; const u=await claude.use('user'); const id=u&&await u.id(); return id?{db,id}:null; }catch(e){ return null; } }
async function saveLead(p){ if (window.AFF_API){ const r=await affApi('lead',{p:Object.assign({},p,{lang:window.LANG||'ru'})}); if (r&&r.code&&!XS.code){ XS.code=r.code; PROMO=r.code; try{ localStorage.setItem('affland.extra',JSON.stringify(XS)); }catch(e){} } return !!(r&&r.ok); }
  const c=await dbCtx(); if (!c) return false;
  try{ const ref=c.db.doc('leads/'+c.id); const sn=await ref.get(); const body={tg:p.tg,pos:p.pos,act:p.act,co:p.co,vert:p.vert,agree:!!p.agree,news:!!p.news,consentAt:p.consentAt||'',terms:CC_TERMS,privacy:CC_PRIVACY,lang:window.LANG||'ru',at:new Date().toISOString(),ua:TOUCH?'mobile':'desktop'};
    if (sn.exists) await ref.update(body); else await ref.set(body); return true; }catch(e){ return false; } }
let claiming=null;
function claimPromo(){ if (XS.code) return Promise.resolve(XS.code); if (claiming) return claiming;
  claiming=(async()=>{ if (window.AFF_API){ if (PLAYER&&PLAYER.agree) await saveLead(PLAYER); const r=await affApi('claim'); return r&&r.code||null; }
    const c=await dbCtx(); if (!c) return null;
    try{ const me=c.db.doc('leads/'+c.id), ms=await me.get(); if (ms.exists && ms.data().code) return ms.data().code;
      const free=await c.db.collection('codes').where('taken','==',false).limit(10).get();
      for (const d of free.docs.sort(()=>Math.random()-0.5)){ const ref=c.db.doc('codes/'+d.id); const l=await ref.acquire({holder:c.id,ttlMs:4000}); if (!l.acquired) continue;
        const now=await ref.get(); if (!now.exists || now.data().taken) continue;
        await ref.update({taken:true,uid:c.id,tg:PLAYER?PLAYER.tg:'',at:new Date().toISOString()});
        if (ms.exists) await me.update({code:d.id}); else await me.set({code:d.id,tg:PLAYER?PLAYER.tg:''});
        return d.id; }
    }catch(e){} return null; })().then(code=>{ claiming=null; if (code){ XS.code=code; PROMO=code; try{ localStorage.setItem('affland.extra',JSON.stringify(XS)); }catch(e){}
      document.querySelectorAll('.prize b,.promo b').forEach(b=>{ if (b.textContent===PROMO_WAIT || /AFF5-/.test(b.textContent)) b.textContent=code; }); } return code; });
  return claiming; }
const CC_TERMS='https://www.conversion-conf.com/terms-and-conditions', CC_PRIVACY='https://www.conversion-conf.com/privacy-policy';
function gateConsentText(){ const en=window.LANG==='en', A=(u,t)=>`<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
  // same wording as the Conversion Conf Wix forms
  $('#gNewsT').textContent=en?'I would like to receive news, invitations, event updates, newsletters and promotional offers from CONVERSION EVENTS AND CONFERENCES-FZCO. I understand that I can unsubscribe at any time.'
    :'Хочу получать новости, приглашения, анонсы мероприятий, рассылки и промо-предложения от CONVERSION EVENTS AND CONFERENCES-FZCO. Понимаю, что могу отписаться в любой момент.';
  $('#gAgreeT').innerHTML=en?`I have read and agree to the ${A(CC_TERMS,'Terms &amp; Conditions')} and acknowledge that I have read and understood the ${A(CC_PRIVACY,'Privacy Policy')}.`
    :`Я прочитал(а) и принимаю ${A(CC_TERMS,'Terms &amp; Conditions')} и подтверждаю, что ознакомился(-лась) с ${A(CC_PRIVACY,'Privacy Policy')}.`; }
// Lana 17.12: on the phone Safari keeps wiping the artifact's localStorage, so the face-control form came back every visit.
// The lead already sits in the db under the viewer's id: read it back and let her straight in.
let gateRestore=null;
function restorePlayer(){ if (PLAYER && PLAYER.agree) return Promise.resolve(PLAYER); if (gateRestore) return gateRestore;
  gateRestore=Promise.race([(async()=>{ let d;
      if (window.AFF_API){ const r=await affApi('get'); if (!r||!r.lead) return null; d=Object.assign({},r.lead,{code:r.code}); }
      else { const c=await dbCtx(); if (!c) return null; const sn=await c.db.doc('leads/'+c.id).get(); if (!sn.exists) return null; d=sn.data()||{}; }
      if (!d.agree || !d.tg) return null; PLAYER={tg:d.tg,pos:d.pos||'',act:d.act||'',co:d.co||'',vert:d.vert||'',agree:true,news:!!d.news,consentAt:d.consentAt||''};
      try{ localStorage.setItem('affland.player',JSON.stringify(PLAYER)); }catch(e){}
      if (d.code && !XS.code){ XS.code=d.code; PROMO=d.code; try{ localStorage.setItem('affland.extra',JSON.stringify(XS)); }catch(e){} } return PLAYER; })().catch(()=>null),
    new Promise(r=>setTimeout(()=>r(null),3500))]); return gateRestore; }
restorePlayer();
function gateOpen(next){ if (PLAYER && PLAYER.agree){ next(); return; }
  restorePlayer().then(p=>{ if (p && p.agree){ next(); return; } gateShow(next); }); }
function gateShow(next){
  const g=$('#gate'), f=$('#gForm'), err=$('#gErr'); gateConsentText();
  if (PLAYER){ for (const [id,k] of [['#gTg','tg'],['#gPos','pos'],['#gAct','act'],['#gCo','co'],['#gVert','vert']]) if (PLAYER[k]) $(id).value=PLAYER[k]; }   // earlier players: only the consent is new
  g.classList.remove('hide'); setTimeout(()=>$('#gTg').focus(),50);
  f.onsubmit=e=>{ e.preventDefault(); const v=id=>$(id).value.trim(); let tg=v('#gTg').replace(/^https?:\/\/t\.me\//i,'').replace(/^@?/,'@');
    const bad=[]; if (!/^@[A-Za-z0-9_]{4,32}$/.test(tg)) bad.push('#gTg'); for (const id of ['#gPos','#gAct','#gCo','#gVert']) if (v(id).length<2) bad.push(id);
    if (!$('#gAgree').checked) bad.push('#gAgree');
    f.querySelectorAll('.bad').forEach(x=>x.classList.remove('bad')); bad.forEach(id=>(id==='#gAgree'?$(id).closest('label'):$(id)).classList.add('bad'));
    if (bad.length){ err.textContent=bad[0]==='#gTg'?'Telegram: @username, латиница, цифры или _, от 5 символов.':bad[0]==='#gAgree'?'Чтобы войти, прими Terms & Conditions и Privacy Policy.':'Заполни все поля.'; $(bad[0]).focus(); return; }
    err.textContent=''; PLAYER={tg,pos:v('#gPos'),act:v('#gAct'),co:v('#gCo'),vert:v('#gVert'),agree:true,news:$('#gNews').checked,consentAt:new Date().toISOString()};
    try{ localStorage.setItem('affland.player',JSON.stringify(PLAYER)); }catch(e){} saveLead(PLAYER);
    g.classList.add('hide'); next(); }; }
// ---------------- title: three shots, the logo glass cracks and falls ----------------
function shotIntro(done){
  const RMo=matchMedia('(prefers-reduced-motion: reduce)').matches, cv=$('#shot'), W=innerWidth, H=innerHeight, dpr=Math.min(2,devicePixelRatio||1);
  cv.width=W*dpr; cv.height=H*dpr; cv.classList.remove('hide'); const x=cv.getContext('2d'); x.scale(dpr,dpr);
  let ac=null; try{ ac=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){}
  // Lana 17.12: real recorded gunshots and glass instead of synthesized noise
  const AU=n=>{ try{ const a=new Audio(U('audio/'+n+'.mp3')); a.preload='auto'; return a; }catch(e){ return null; } };
  const GUN=[AU('sfx_gun1'),AU('sfx_gun3'),AU('sfx_gun2')], GH=AU('sfx_glasshit'), GF=AU('sfx_glassfall');
  const playA=(a,v)=>{ if (!a) return; try{ a.volume=v; a.currentTime=0; a.play().catch(()=>{}); }catch(e){} };
  const bang=(i)=>{ playA(GUN[i%3],1); if (i<2) setTimeout(()=>playA(GH,0.55),40); };
  const tinkle=()=>playA(GF,0.85);
  const HOLE=[new Image(),new Image()]; HOLE[0].src=U('assets/glass_hole1.png'); HOLE[1].src=U('assets/glass_hole2.png');
  const lr=($('.logo')||document.body).getBoundingClientRect(), cx=lr.left+lr.width*0.5, cy=lr.top+lr.height*0.5;
  const hits=[[cx-lr.width*0.26,cy-lr.height*0.08],[cx+lr.width*0.24,cy+lr.height*0.12],[cx+lr.width*0.02,cy-lr.height*0.02]];
  const cracks=[]; hits.forEach(([hx,hy],i)=>{ const n=14+(Math.random()*6|0), ang=[]; for (let k=0;k<n;k++) ang.push(k/n*6.283+Math.random()*0.3);
    const rays=ang.map(a=>{ const L=120+Math.random()*(i===2?Math.max(W,H)*0.6:320), pts=[[hx,hy]]; let px=hx,py=hy,aa=a; for (let r=0;r<L;r+=14+Math.random()*16){ aa+=(Math.random()-0.5)*0.22; px=hx+Math.cos(aa)*r; py=hy+Math.sin(aa)*r; pts.push([px,py]); } return {a,pts}; });
    cracks.push({hx,hy,rays,rings:[18+Math.random()*10,44+Math.random()*20,90+Math.random()*40],t:[0.05,0.42,0.8][i]}); });
  const T0=performance.now(); let shards=null, fired=0;
  const drawCrack=(c,k)=>{ x.save(); x.lineCap='round';
    for (const ry of c.rays){ const m=Math.max(2,Math.floor(ry.pts.length*Math.min(1,k*3))); x.beginPath(); x.moveTo(ry.pts[0][0],ry.pts[0][1]); for (let i=1;i<m;i++) x.lineTo(ry.pts[i][0],ry.pts[i][1]);
      x.strokeStyle='rgba(255,255,255,.55)'; x.lineWidth=1.1; x.shadowColor='rgba(180,220,255,.6)'; x.shadowBlur=4; x.stroke(); }
    x.shadowBlur=0; for (const r of c.rings){ if (k*3*400<r) continue; x.beginPath(); c.rays.forEach((ry,i)=>{ const a=ry.a, rr=r*(0.85+0.3*((i*7)%5)/5); const px=c.hx+Math.cos(a)*rr, py=c.hy+Math.sin(a)*rr; i?x.lineTo(px,py):x.moveTo(px,py); }); x.closePath(); x.strokeStyle='rgba(255,255,255,.35)'; x.lineWidth=0.9; x.stroke(); }
    const g=x.createRadialGradient(c.hx,c.hy,0,c.hx,c.hy,26); g.addColorStop(0,'rgba(0,0,0,.95)'); g.addColorStop(0.22,'rgba(10,10,12,.9)'); g.addColorStop(0.3,'rgba(255,255,255,.75)'); g.addColorStop(0.55,'rgba(255,255,255,.12)'); g.addColorStop(1,'rgba(255,255,255,0)');
    x.fillStyle=g; x.beginPath(); x.arc(c.hx,c.hy,26,0,6.283); x.fill(); x.restore(); };
  const mkShards=()=>{ const c=cracks[2], S=[]; const rs=[0,60,150,280,460,Math.hypot(W,H)];
    for (let ri=0;ri<rs.length-1;ri++) for (let k=0;k<c.rays.length;k++){ const a0=c.rays[k].a, a1=c.rays[(k+1)%c.rays.length].a+(k===c.rays.length-1?6.283:0), r0=rs[ri], r1=rs[ri+1];
      const P=[[a0,r0],[a1,r0],[a1,r1],[a0,r1]].map(([a,r])=>[c.hx+Math.cos(a)*r,c.hy+Math.sin(a)*r]); const mx=P.reduce((s,p)=>s+p[0],0)/4, my=P.reduce((s,p)=>s+p[1],0)/4;
      S.push({P:P.map(p=>[p[0]-mx,p[1]-my]),x:mx,y:my,vx:(mx-c.hx)*0.004*Math.random()+(Math.random()-0.5)*1.5,vy:-Math.random()*2.5,r:0,vr:(Math.random()-0.5)*0.12,d:ri*0.03+Math.random()*0.08}); }
    return S; };
  cracks.forEach((c,i)=>{ c.img=HOLE[i===1?1:0]; c.rot=Math.random()*6.283; c.sz=i===2?Math.max(W,H)*1.25:Math.min(W,H)*(0.55+Math.random()*0.12); });
  const dust=[], smoke=[];
  const burst=(c)=>{ for (let k=0;k<(RMo?0:60);k++){ const a=Math.random()*6.283, v=1+Math.random()*7; dust.push({x:c.hx,y:c.hy,vx:Math.cos(a)*v,vy:Math.sin(a)*v-2,s:0.6+Math.random()*1.8,l:0.6+Math.random()*0.9,t:0}); }
    for (let k=0;k<(RMo?0:5);k++) smoke.push({x:c.hx+(Math.random()-0.5)*20,y:c.hy+(Math.random()-0.5)*20,r:20+Math.random()*20,vx:(Math.random()-0.5)*0.6,vy:-0.3-Math.random()*0.5,t:0,l:1.6+Math.random()*0.8}); };
  const holeOK=c=>c.img.complete&&c.img.naturalWidth>0;
  const drawHole=(c,k,dy,al)=>{ if (!holeOK(c)){ drawCrack(c,k); return; } const sc=0.9+0.1*Math.min(1,k*6), sz=c.sz*sc;
    x.save(); x.globalAlpha=Math.min(1,k*8)*al; x.translate(c.hx,c.hy+dy); x.rotate(c.rot); x.drawImage(c.img,-sz/2,-sz/2,sz,sz); x.restore(); };
  let lastT=0;
  const frame=()=>{ const t=(performance.now()-T0)/1000, dt=Math.min(0.05,t-lastT); lastT=t; x.clearRect(0,0,W,H);
    while (fired<3 && t>=cracks[fired].t){ bang(fired); burst(cracks[fired]); const tt=$('#title'); tt.classList.remove('shake'); void tt.offsetWidth; tt.classList.add('shake'); fired++; x.fillStyle='rgba(255,236,200,.5)'; x.fillRect(0,0,W,H); }
    // muzzle-lit dim of the screen behind the glass
    x.fillStyle=`rgba(0,0,0,${Math.min(0.28,fired*0.1)})`; x.fillRect(0,0,W,H);
    const br=t-1.15, fall=br>0&&!RMo?0.5*1400*br*br:0, al=br>0?Math.max(0,1-br/0.9):1;
    if (br>0 && !shards){ shards=true; tinkle(); $('#title').classList.add('broken'); if (!RMo) for (let k=0;k<220;k++) dust.push({x:Math.random()*W,y:Math.random()*H*0.8,vx:(Math.random()-0.5)*1.5,vy:Math.random()*2,s:0.5+Math.random()*1.6,l:0.8+Math.random()*1.2,t:0}); }
    for (const c of cracks) if (t>=c.t) drawHole(c,(t-c.t)/0.35,fall*(c===cracks[2]?1:0.85),al);
    x.save(); x.globalCompositeOperation='lighter';
    for (const d of dust){ d.t+=dt; if (d.t>d.l) continue; d.vy+=22*dt; d.x+=d.vx; d.y+=d.vy; const a=(1-d.t/d.l)*(0.5+0.5*Math.sin(d.t*40+d.x)); x.fillStyle=`rgba(225,240,255,${a*0.9})`; x.fillRect(d.x,d.y,d.s,d.s); }
    x.restore();
    for (const m of smoke){ m.t+=dt; if (m.t>m.l) continue; m.x+=m.vx; m.y+=m.vy; m.r+=dt*60; const a=0.22*(1-m.t/m.l); const g=x.createRadialGradient(m.x,m.y,0,m.x,m.y,m.r); g.addColorStop(0,`rgba(200,195,185,${a})`); g.addColorStop(1,'rgba(200,195,185,0)'); x.fillStyle=g; x.beginPath(); x.arc(m.x,m.y,m.r,0,6.283); x.fill(); }
    if (t<(RMo?1.3:2.4)) requestAnimationFrame(frame); else { cv.classList.add('hide'); $('#title').classList.remove('broken','shake'); try{ ac&&ac.close(); }catch(e){} done(); } };
  if (RMo){ cracks.forEach(c=>c.t=c.t*0.6); } requestAnimationFrame(frame); }
$('#play').addEventListener('click',()=>{ gateOpen(()=>shotIntro(()=>{ clearSave(); resetSecretDoor(); $('#title').classList.add('hide'); playFilm(()=>afterWorld(()=>{ $('#titleBg').classList.add('hide'); startGame(); })); })); });
$('#again').addEventListener('click',()=>location.reload());

// ---------------- load characters ----------------
// Lana 17.12: heroine remade from an A-pose ref (arms clear of the body), so the old jacket patches are off for her; ?hero=1 = old model
const HERO2=(location.search.match(/[?&]hero=(\d)/)||[])[1]!=='1';
const ASSET = {
  player:{glb:HERO2?'assets/mascot_v2.glb':'assets/mascot.glb', h:1.7, clips:HERO2?{walk:'assets/h2_walk.json', idle:'assets/h2_idle.json', sneak:'assets/h2_sneak.json', kickC:'assets/h2_kickC.json', kickF:'assets/h2_kickF.json'}:{walk:'assets/a_walk.json', idle:'assets/a_m_idle.json', sneak:'assets/a_m_sneak.json', kickC:'assets/a_kick_chest.json', kickF:'assets/a_kick_face.json'}},
  don:{glb:'assets/riddick.glb', h:1.9, clips:{}},
};
async function loadClip(url){
  try{ const r=await fetch(url); if(!r.ok) return null; const j=await r.json();
    const tracks=j.tracks.map(t=>t.n.endsWith('.quaternion')?new THREE.QuaternionKeyframeTrack(t.n,t.t,t.v):new THREE.VectorKeyframeTrack(t.n,t.t,t.v));
    const rest={}; for (const k in j.rest) rest[k]=new THREE.Quaternion().fromArray(j.rest[k]);
    return {clip:new THREE.AnimationClip(j.name,-1,tracks), rest}; }catch(e){ return null; }
}
// clip from another rig of the same mesh/skeleton: fix rest differences, keep hips height, drop root motion
const RTM=+((location.search.match(/[?&]rt=(\d)/)||[])[1]||1);   // QA: retarget mode for the heroine's old clips (2 = raw)
function bindClip(c,restT){ if(!c) return null; const cc=cleanClip(c.clip,false); return RTM===2?cc:retarget(cc,c.rest,restT,RTM); }
const anim = {p:{}, r:{}};
let donTalk=0;
const WORLD={ok:false};
function earlyReady(){ $('#loadBar').style.width='100%'; $('#loadtxt').textContent='Готово. Надень наушники.'; $('#play').disabled=false; $('#play').focus();
  const sv=loadSave(); if (sv){ const b=$('#cont'); b.hidden=false; b.disabled=false; b.textContent=sv.won?(sv.talked?`Продолжить · улик ${sv.clues.filter(Boolean).length}/3`:'Продолжить · после драки'):'Продолжить'; b.focus(); } }
// run fn once the bar and its people are in; until then a black card with the load count
function afterWorld(fn){ if (WORLD.ok){ fn(); return; }
  let w=$('#worldWait'); if (!w){ w=document.createElement('div'); w.id='worldWait'; w.style.cssText='position:fixed;inset:0;z-index:60;background:#000;display:flex;align-items:center;justify-content:center;color:#cfc6b8;font:500 16px Inter,sans-serif;letter-spacing:.04em'; document.body.appendChild(w); }
  w.hidden=false; const iv=setInterval(()=>{ if (WORLD.ok){ clearInterval(iv); w.hidden=true; fn(); return; } const m=$('#loadtxt').textContent.match(/\d+\/\d+/); const t='Загружаю бар…'; w.textContent=(window.tr?window.tr(t):t)+(m?' '+m[0]:''); },250); }
async function loadAll(){
  // published build: GLBs live as artifact assets, their urls in assets/models.json
  try{ const r=await fetch('assets/models.json'); if(r.ok){ const m=await r.json(); Object.assign(AMAP,m); if(m.player && !HERO2) ASSET.player.glb=m.player; if(m.player2 && HERO2) ASSET.player.glb=m.player2; if(m.don) ASSET.don.glb=m.don; } }catch(e){}
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && S.phase!=='play'){ const tb=$('#titleBg'); tb.src=U('cutscenes/title_loop.mp4'); tb.play().catch(()=>{}); }
  const [gm,gr]=await Promise.all([loadGLB(ASSET.player.glb,'a'), loadGLB(ASSET.don.glb,'b')]);
  const cl={}; await Promise.all(Object.entries({...Object.fromEntries(Object.entries(ASSET.player.clips).map(([k,v])=>['p_'+k,v])),...Object.fromEntries(Object.entries(ASSET.don.clips).map(([k,v])=>['r_'+k,v]))}).map(async([k,u])=>{ cl[k]=await loadClip(u); }));
  player=prepModel(gm,ASSET.player.h); player.position.set(0,0,6.6); player.rotation.y=Math.PI; scene.add(player); if (!HERO2){ fixArmWeights(player); fixHandSkin(player); } else { const fs=(location.search.match(/[?&]fist=(-?\d)(-?\d)/)||[]); const L=fs[1]?+fs[1]:1, R=fs[2]?+fs[2]:1; const amt=+((location.search.match(/[?&]fa=([\d.]+)/)||[])[1]||1); if (!/[?&]fist=0/.test(location.search)) player.traverse(o=>{ if(o.isSkinnedMesh) window.__fist=makeFists(o,{L,R},amt); }); }
  riddick=prepModel(gr,ASSET.don.h); riddick.position.copy(DON.seat); riddick.rotation.y=0; scene.add(riddick);
  riddickProxy=riddick.position;
  rHead=findBone(riddick,/^head$/i); rNeck=findBone(riddick,/neck/i);
  addHairBun();
  // Meshy PBR exports metalness 1 with a packed map; on skin and cloth that reads as chrome, so the Don is non-metal
  riddick.traverse(o=>{ if(o.isMesh && o.material && o.material.map){ o.material.metalness=0; o.material.metalnessMap=null; o.material.roughness=0.85;
    // the generated skin is pale pink: warm and darken skin-coloured texels only (collar stays white)
    o.material.onBeforeCompile=sh=>{ sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      { vec3 c=diffuseColor.rgb; float l=dot(c,vec3(0.299,0.587,0.114)); float pink=smoothstep(0.03,0.12,c.r-c.b)*smoothstep(0.12,0.3,l);
        diffuseColor.rgb=mix(c, c*vec3(0.62,0.47,0.38), pink); }`); };
    o.material.needsUpdate=true; } });
  const restR=restMap(riddick), restP=restMap(player); player.userData.restQ=restP;
  if (!HERO2) player.traverse(o=>{ if (o.isSkinnedMesh){ fixJacketSkin(o); window.__farFix=fixFarArmSkin(o); const CUT=(location.search.match(/[?&]cut=(\d)/)||[])[1]; if (CUT!=='0'&&CUT!=='2') window.__webFix=cutArmWebs(o); if (CUT==='3') window.__stretchFix=cutStretchWebs(o); else if (CUT!=='0') window.__liveWebs=liveStretchWebs(o);   /* Lana 17.12: with relaxed arms the stretch-cut tore holes between sleeve and hem, so it is off by default */ } });   // Lana 16.12: the left jacket panel was dragged by the left forearm
  pMixer=new THREE.AnimationMixer(player.children[0]);
  const own=(g)=>g.animations[0]?{clip:g.animations[0],rest:null}:null;
  const pw=cl.p_walk||own(gm), pi=cl.p_idle, ps=cl.p_sneak;
  for (const [k,c] of [['walk',pw],['idle',pi],['sneak',ps]]){ if(!c) continue; const clip=c.rest?bindClip(c,restP):cleanClip(c.clip,false); anim.p[k]=pMixer.clipAction(clip); anim.p[k].play(); anim.p[k].setEffectiveWeight(0); }
  rMixer=null; setupDonPose();
  pWalk=anim.p.walk; pIdle=anim.p.idle;
  for (const [z,k] of [['chest','kickC'],['face','kickF']]){ const c=cl['p_'+k]; if (!c) continue;
    const a=pMixer.clipAction(bindClip(c,restP)); a.setLoop(THREE.LoopOnce,1); a.clampWhenFinished=true; a.setEffectiveWeight(0); KICK.acts[z]=a; }
  emitters.push(emitter(9.4,0.8,-6.3,0xd8d0c8,1.4,0.3,0.3,3.2));
  addInt({pos:riddick.position, r:1.7, label:()=>'Поговорить с Риддиком', on:()=>F.won, act:talkRiddick});
  window.__aff={F,COMBO,startAttack,aStar,navGrid,losClear,cols,KICK,KCUT,safeFall,playerKick,startAmbush,spawnWave,bleed,adrStart,claimPromo,saveLead,gateOpen,shotIntro,BLOOD,pokerFinale,pokerShootout,XS,GUN,DON,wSegF:()=>wSeg,pause,resume,saveGame,loadSave,applySave,SET,wpTarget,talkRiddick,advance,accuse,clueDefs,updObj,winFight,doAct,near:()=>near,adaptRes,touchUI,rotCheck,getPR:()=>PR,B,bouncer,updBouncer,throwCoin,updCoin,updHack,behindCover,COVERS,S,SND,MUS,mixMusic,openBoard,closeBoard,linkClue,say,finish,F,thugs,updFight,playerAttack,playerDodge,player,riddick,anim,tp:(x,z)=>player.position.set(x,0,z),camera,cl:Object.keys(cl).filter(k=>cl[k])};
  earlyReady();   // 18.12 speed: Play no longer waits for the 28 crowd models (~24 MB): they load during the gate/intro film
  { const sw=+((location.search.match(/[?&]sw=(\d+)/)||[])[1]||0); if (sw) await new Promise(r=>setTimeout(r,sw)); }   // QA: ?sw=ms delays the crowd load
  await loadWorld(); WORLD.ok=true; window.__aff.npcs=npcs; window.__aff.thugs=thugs; window.__aff.F=F; window.__aff.mxG=mxG; window.__aff.mxBind=mxBind; window.__aff.pB=pB;
  if (S.phase!=='title') return; $('#loadBar').style.width='100%'; $('#loadtxt').textContent='Готово. Надень наушники.'; $('#play').disabled=false; $('#play').focus(); { const sv=loadSave(); if (sv){ const b=$('#cont'); b.hidden=false; b.disabled=false; b.textContent=sv.won?(sv.talked?`Продолжить · улик ${sv.clues.filter(Boolean).length}/3`:'Продолжить · после драки'):'Продолжить'; b.focus(); } }
}
// the Don wears his hair pulled back into a small bun: add it to the head bone
function addHairBun(){
  if (!rHead) return; const hm=new THREE.MeshStandardMaterial({color:0x5a3e26,roughness:0.6});
  const s=1/riddick.children[0].scale.x/0.01; // bone space is cm under a 0.01 armature
  const bun=new THREE.Mesh(new THREE.SphereGeometry(0.038,16,12),hm); bun.scale.set(1,0.9,1.1);
  const tie=new THREE.Mesh(new THREE.TorusGeometry(0.022,0.007,8,16),new THREE.MeshStandardMaterial({color:0x111111,roughness:0.5}));
  const g=new THREE.Group(); g.add(bun); tie.position.z=0.02; g.add(tie);
  const k=100; g.scale.setScalar(k); g.position.set(0,0.13*k,-0.1*k); g.userData.bun=true; rHead.add(g); window.__bun=g;
}
loadAll().catch(err=>{ console.error(err); $('#loadtxt').textContent='Не удалось загрузить персонажей. Обнови страницу.'; });
loop();
}

// ---------------- language: RU / EN (i18n.js translates the page; switching reloads, progress is saved) ----------------
document.querySelectorAll('.langsw button').forEach(b=>{ b.classList.toggle('on',b.dataset.l===window.LANG); b.addEventListener('click',()=>{ if (b.dataset.l!==window.LANG) window.setLang(b.dataset.l); }); });
{ const sl=document.getElementById('sLang'); if (sl){ sl.value=window.LANG||'ru'; sl.addEventListener('change',()=>{ try{ if (S.phase==='play') saveGame(); }catch(e){} window.setLang(sl.value); }); } }
