// Makes the Meshy models light enough for a phone: smaller pictures, no forward drift, compressed.
import {NodeIO} from '@gltf-transform/core'; import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {resample,prune,dedup,meshopt} from '@gltf-transform/functions'; import {MeshoptEncoder,MeshoptDecoder} from 'meshoptimizer'; import sharp from 'sharp';
await MeshoptEncoder.ready; const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});
const DIR=process.argv[2];
async function go(inp,out,o){
  const d=await io.read(DIR+inp), r=d.getRoot();
  for(const x of o.more||[]){ const d2=await io.read(DIR+x); const nodes=Object.fromEntries(r.listNodes().map(n=>[n.getName(),n])); const buf=r.listBuffers()[0];
    for(const a of d2.getRoot().listAnimations()){ const na=d.createAnimation(a.getName()); for(const c of a.listChannels()){ const S=c.getSampler(); const cp=q=>d.createAccessor().setType(q.getType()).setArray(q.getArray().slice()).setBuffer(buf); const ns=d.createAnimationSampler().setInput(cp(S.getInput())).setOutput(cp(S.getOutput())).setInterpolation(S.getInterpolation()); na.addSampler(ns).addChannel(d.createAnimationChannel().setTargetNode(nodes[c.getTargetNode().getName()]).setTargetPath(c.getTargetPath()).setSampler(ns)); } } }
  for(const t of r.listTextures()){ const n=t.getName(); const kind=/normal/.test(n)?'n':/metallic|rough/.test(n)?'mr':'c'; const S=o.size[kind];
    const img=await sharp(Buffer.from(t.getImage())).resize(S,S).toFormat('webp',{quality:kind==='c'?86:kind==='n'?88:75}).toBuffer(); 
    if(kind==='c'&&o.lava){ const {data,info}=await sharp(Buffer.from(t.getImage())).resize(512,512).removeAlpha().raw().toBuffer({resolveWithObject:true}); const e=Buffer.alloc(data.length); for(let i=0;i<data.length;i+=3){ const R=data[i],G=data[i+1],B=data[i+2]; const k=Math.min(1,Math.max(0,(R-B-95)/80)*Math.min(1,Math.max(0,(R-150)/60))); e[i]=255*k; e[i+1]=Math.min(150,G)*k; e[i+2]=20*k; }
      const eb=await sharp(e,{raw:{width:512,height:512,channels:3}}).webp({quality:80}).toBuffer(); const et=d.createTexture('lava').setImage(new Uint8Array(eb)).setMimeType('image/webp'); for(const m of r.listMaterials()) m.setEmissiveTexture(et).setEmissiveFactor([1,1,1]); }
    t.setImage(new Uint8Array(img)).setMimeType('image/webp'); }
  const {EXTTextureWebP}=await import('@gltf-transform/extensions'); d.createExtension(EXTTextureWebP).setRequired(true);
  for(const a of r.listAnimations()){ for(const c of a.listChannels()){ const n=c.getTargetNode().getName(), p=c.getTargetPath(); if(p==='scale'||(p==='translation'&&n!=='Hips')){ c.dispose(); continue; }
      if(n==='Hips'&&p==='translation'&&!o.keep){ const ac=c.getSampler().getOutput(), N=ac.getCount(), A=ac.getElement(0,[]), B=ac.getElement(N-1,[]); const v=[]; const dy=/wall_run/.test(a.getName()); for(let i=0;i<N;i++){ ac.getElement(i,v); const t=i/(N-1); v[0]-=A[0]+(B[0]-A[0])*t; v[2]-=A[2]+(B[2]-A[2])*t; if(dy) v[1]-=(B[1]-A[1])*t; ac.setElement(i,v); } } } }
  await d.transform(resample(),dedup(),prune(),meshopt({encoder:MeshoptEncoder,level:'medium'}));
  await io.write(out,d);
}
await go('hero-moves.glb','public/models/hero.glb',{size:{c:1024,n:1024,mr:512},more:['hero-moves-2.glb','hero-fight.glb']});
await go('giant-moves.glb','public/models/giant.glb',{size:{c:1024,n:1024,mr:512},lava:true});
