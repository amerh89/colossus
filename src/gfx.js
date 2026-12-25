// Drawing basics: renderer, stone materials, the gentle bend of the world, sky.
import * as T from 'three';
export const bend={ uK:{value:new T.Vector2(0,-0.0005)}, uP:{value:new T.Vector3()}, uG:{value:0}, uL:{value:new T.Vector4(236,.22,246,.47)}, uLk:{value:1} };
// Level 5 lifts its road into the sky (uL, uLk). The switch is shared by all levels, so every new level starts with a still road.
export function stillRoad(){ bend.uL.value.set(236,.22,246,.47); bend.uLk.value=1; }
export const FOG=new T.Color('#d98d72');
// Every city material is bent a little with distance, so the road curves like a real street
export function bendable(m,{fog=1,fade=true}={}){
  m.onBeforeCompile=sh=>{ sh.uniforms.uK=bend.uK; sh.uniforms.uP=bend.uP; sh.uniforms.uL=bend.uL; sh.uniforms.uLk=bend.uLk;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform vec2 uK; uniform vec3 uP; uniform vec4 uL; uniform float uLk; varying vec3 vWp;')
      .replace('#include <project_vertex>',`#include <project_vertex>
      { vec4 bw=vec4(transformed,1.0);
        #ifdef USE_INSTANCING
          bw=instanceMatrix*bw;
        #endif
        bw=modelMatrix*bw; vWp=bw.xyz; float bd=max(0.0,uP.z-bw.z-6.0); float bq=bd<150.0?bd*bd:22500.0+300.0*(bd-150.0);
        mvPosition.xyz+=(viewMatrix*vec4(uK.x*bq,uK.y*bq+(uLk-1.0)*min(76.0,max(0.0,max((-bw.z-uL.x)*uL.y,(-bw.z-uL.z)*uL.w+(uL.z-uL.x)*uL.y))),0.0,0.0)).xyz; gl_Position=projectionMatrix*mvPosition; }`);
    // stone that comes between the camera and the hero melts away so she is never hidden
    if(fade) sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uP; varying vec3 vWp;').replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
      { float q=smoothstep(-1.7,0.5,vWp.z-uP.z)*smoothstep(0.9,1.5,vWp.y-uP.w0)*(1.0-smoothstep(3.9,4.6,abs(vWp.x))); if(q>0.0){ float d=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715)))); if(d<q*1.02) discard; } }`.replace('uP.w0','uG')).replace('uniform vec3 uP; varying','uniform vec3 uP; uniform float uG; varying'); sh.uniforms.uG=bend.uG;
    if(fog!==1) sh.vertexShader=sh.vertexShader.replace('#include <fog_vertex>',`#ifdef USE_FOG\n vFogDepth=-mvPosition.z*${fog.toFixed(3)};\n#endif`);
  }; m.customProgramCacheKey=()=>'bend'+fog+fade; return m; }
export function noBendFog(m,fog){ m.onBeforeCompile=sh=>{ sh.vertexShader=sh.vertexShader.replace('#include <fog_vertex>',`#ifdef USE_FOG\n vFogDepth=-mvPosition.z*${fog.toFixed(3)};\n#endif`); }; m.customProgramCacheKey=()=>'nb'+fog; return m; }
export function bendAt(z){ const bd=Math.max(0,bend.uP.value.z-z-6), q=bd<150?bd*bd:22500+300*(bd-150); return [bend.uK.value.x*q,bend.uK.value.y*q]; }
export function makeRenderer(canvas){
  const r=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',stencil:false});
  r.toneMapping=T.NoToneMapping; r.shadowMap.enabled=true; r.shadowMap.type=T.PCFShadowMap; return r; }
export async function loadTextures(onStep){
  const L=new T.TextureLoader(), t={}; const list={paving:1,wall:1,facade:1,lavarock:1,paving_n:0,wall_n:0,facade_n:0,lavarock_n:0,lavarock_e:1,sky:1,ground:1,ground_n:0,facade_e:1,banner:1,valley:1,ivy:2,palm:2,relief:1,relief_n:0,rooftile:1,rooftile_n:0,mosaic:1,mosaic_n:0,skyday:1,skynight:1,skystorm:1,cave:1,forgewall:1,forgewall_n:0,forgewall_e:1,ironfloor:1,ironfloor_n:0};
  await Promise.all(Object.entries(list).map(async([n,c])=>{ const x=await L.loadAsync(`/tex/${n}.${c===2?'webp':'jpg'}`); x.wrapS=x.wrapT=T.RepeatWrapping; x.anisotropy=4; if(c) x.colorSpace=T.SRGBColorSpace; t[n]=x; onStep(); }));
  // cool violet rock for the caves: the dark lava rock without its red cracks
  { const im=t.lavarock.image; t.rock=canvasTex(512,512,(x)=>{ x.drawImage(im,0,0,512,512); const d=x.getImageData(0,0,512,512), a=d.data; for(let i=0;i<a.length;i+=4){ const l=Math.min(a[i],(a[i+1]+a[i+2])*.62+8)*1.55+16; a[i]=l*.86; a[i+1]=l*.82; a[i+2]=l*1.08; } x.putImageData(d,0,0); }); t.rock.wrapS=t.rock.wrapT=T.RepeatWrapping; t.rock.anisotropy=4; }
  return t; }
let _st; function stripes(){ return _st||=canvasTex(512,512,(x)=>{ const C=[['#c8323c','#f6e3c2'],['#127f86','#f6e3c2'],['#e39a1c','#7a1f4a'],['#5b2a8c','#f0c04a']]; for(let k=0;k<4;k++){ for(let i=0;i<4;i++){ x.fillStyle=C[k][i%2]; x.fillRect(k*128+i*32,0,32,256); } for(let i=0;i<16;i++){ x.fillStyle=C[k>1?3:k][i%2]; if(k<2) x.fillRect(i*32,256+k*0,0,0); } } for(let i=0;i<16;i++){ x.fillStyle=i%2?'#f6e3c2':'#c8323c'; x.fillRect(i*32,256,32,128); x.fillStyle=i%2?'#f6e3c2':'#127f86'; x.fillRect(i*32,384,32,128); } }); }
export function makeMaterials(t){
  const S=(o)=>new T.MeshStandardMaterial({vertexColors:true,roughness:.94,metalness:0,...o}); const n=k=>new T.Vector2(k,k);
  return {
    paving:bendable(S({map:t.paving,normalMap:t.paving_n,normalScale:n(1.25),roughness:.82})),
    ground:bendable(S({map:t.ground,normalMap:t.ground_n,normalScale:n(1.1),color:'#ffeeda'})),
    wall:bendable(S({map:t.wall,normalMap:t.wall_n,normalScale:n(1.2),color:'#f1d8bd'})),
    facade:bendable(S({map:t.facade,normalMap:t.facade_n,normalScale:n(1.2),color:'#ffe6cf',emissiveMap:t.facade_e,emissive:'#ff9a3c',emissiveIntensity:3.4})),
    tile:bendable(S({color:'#14898f',roughness:.22,metalness:.15,envMapIntensity:1.2})), gold:bendable(S({color:'#e0a02c',roughness:.28,metalness:.85,envMapIntensity:1.4})),
    pot:bendable(S({color:'#b4532e',roughness:.75})), fruit:bendable(S({color:'#f08a1c',roughness:.5})),
    leaf:bendable(S({map:t.ivy,alphaTest:.45,side:T.DoubleSide,roughness:.75,emissiveMap:t.ivy,emissive:'#ffffff',emissiveIntensity:.16})), palm:bendable(S({map:t.palm,alphaTest:.4,side:T.DoubleSide,roughness:.7,emissiveMap:t.palm,emissive:'#d8ff9a',emissiveIntensity:.16})),
    banner:bendable(S({map:t.banner,side:T.DoubleSide,roughness:.85,emissiveMap:t.banner,emissive:'#ffffff',emissiveIntensity:.22})), canopy:bendable(S({map:stripes(),side:T.DoubleSide,roughness:.85,emissiveMap:stripes(),emissive:'#ffffff',emissiveIntensity:.18})),
    lava:bendable(S({map:t.lavarock,normalMap:t.lavarock_n,normalScale:n(1.3),emissiveMap:t.lavarock_e,emissive:'#ff5a14',emissiveIntensity:1.6,color:new T.Color(1.6,1.4,1.2)})),
    arm:noBendFog(S({map:t.lavarock,normalMap:t.lavarock_n,normalScale:n(1.4),emissiveMap:t.lavarock_e,emissive:'#ff5a14',emissiveIntensity:1.5,color:new T.Color(1.75,1.5,1.25)}),.4),
    bone:bendable(S({map:t.wall,normalMap:t.wall_n,normalScale:n(.9),color:new T.Color(1.35,1.22,1.0),emissive:'#6a5a48',emissiveIntensity:.35,roughness:.8})),
    relief:bendable(S({map:t.relief,normalMap:t.relief_n,normalScale:n(1.1),roughness:.8})),
    mosaic:bendable(S({map:t.mosaic,normalMap:t.mosaic_n,normalScale:n(.8),roughness:.34,envMapIntensity:.55})),
    rooftile:bendable(S({map:t.rooftile,normalMap:t.rooftile_n,normalScale:n(1.0),roughness:.5,envMapIntensity:.5})),
    wetrock:bendable(S({map:t.wall,normalMap:t.wall_n,normalScale:n(1.4),color:'#6f8f92',roughness:.4,envMapIntensity:.7})),
    forge:bendable(S({map:t.forgewall,normalMap:t.forgewall_n,normalScale:n(1.2),emissiveMap:t.forgewall_e,emissive:'#ff8a3a',emissiveIntensity:3.2,roughness:.75,color:'#c9b9b4'})),
    forgeB:new T.MeshStandardMaterial({vertexColors:true,map:t.forgewall,normalMap:t.forgewall_n,emissiveMap:t.forgewall_e,emissive:'#ff8a3a',emissiveIntensity:3.4,roughness:.7,color:'#d8c6bc'}),
    ironfloor:bendable(S({map:t.ironfloor,normalMap:t.ironfloor_n,normalScale:n(1.0),roughness:.62,color:'#ffe9d8'})),
    rock:bendable(S({map:t.rock,normalMap:t.lavarock_n,normalScale:n(1.6),color:new T.Color(1.25,1.2,1.75),side:T.DoubleSide})),
    hot:bendable(S({color:'#ff8a2a',emissive:'#ff4a08',emissiveIntensity:1.9})), hotB:new T.MeshStandardMaterial({vertexColors:true,color:'#ff8a2a',emissive:'#ff4a08',emissiveIntensity:1.5}),
    ironB:new T.MeshStandardMaterial({vertexColors:true,color:'#6a5c5c',roughness:.45,metalness:.55}),
    lamp:bendable(S({color:'#ff9a38',emissive:'#ff7a18',emissiveIntensity:2.6,roughness:.6}),{fade:false}),
    lily:bendable(S({color:'#3f9a45',roughness:.55,side:T.DoubleSide})), petal:bendable(S({color:'#ff6fa8',emissive:'#ff3f86',emissiveIntensity:.22,roughness:.6})), moss:bendable(S({color:'#6fae3a',roughness:.95})),
    bronze:bendable(S({color:'#a8652a',roughness:.38,metalness:.8,envMapIntensity:1.3})), iron:bendable(S({color:'#3a3438',roughness:.5,metalness:.6})),
    gem:bendable(S({color:'#5a18d0',emissive:'#4a08c8',emissiveIntensity:.55,roughness:.12,metalness:.2,flatShading:true,envMapIntensity:1.1}),{fade:false}),
    wood:bendable(S({color:'#7a4a28'})), dark:bendable(S({color:'#241812'})),
    cloth:bendable(S({color:'#1c6b54',side:T.DoubleSide,roughness:.85})),
  }; }
export function makeSky(t){
  const g=new T.SphereGeometry(1400,40,20,0,Math.PI*2,0,Math.PI*0.56); const uv=g.attributes.uv,p=g.attributes.position;
  for(let i=0;i<uv.count;i++){ const x=p.getX(i),y=p.getY(i),z=p.getZ(i); const az=Math.atan2(x,-z)/Math.PI*180, el=Math.asin(y/1400)/Math.PI*180; uv.setXY(i,.5+az/110,Math.min(.995,.10+el/64)); }
  // keep the seam behind the player clean
  const ix=g.index.array; const bad=[]; for(let i=0;i<ix.length;i+=3){ const u=[0,1,2].map(k=>uv.getX(ix[i+k])); if(Math.max(...u)-Math.min(...u)<1.5) bad.push(ix[i],ix[i+1],ix[i+2]); } g.setIndex(bad);
  const s=t.sky; s.wrapS=T.MirroredRepeatWrapping; s.wrapT=T.ClampToEdgeWrapping;
  const m=new T.Mesh(g,new T.MeshBasicMaterial({map:s,side:T.BackSide,fog:false,depthWrite:false,color:new T.Color(1.45,1.38,1.42)})); m.renderOrder=-10; m.frustumCulled=false; return m; }
export function canvasTex(w,h,draw){ const c=document.createElement('canvas'); c.width=w; c.height=h; draw(c.getContext('2d'),w,h); const t=new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace; return t; }
export const softDot=()=>canvasTex(64,64,(x)=>{ const g=x.createRadialGradient(32,32,0,32,32,32); g.addColorStop(0,'rgba(255,255,255,1)'); g.addColorStop(.35,'rgba(255,255,255,.55)'); g.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=g; x.fillRect(0,0,64,64); });
