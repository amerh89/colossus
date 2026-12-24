import {NodeIO} from '@gltf-transform/core'; import {ALL_EXTENSIONS} from '@gltf-transform/extensions'; import {meshopt,weld,dedup} from '@gltf-transform/functions'; import {MeshoptEncoder} from 'meshoptimizer';
await MeshoptEncoder.ready; const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder});
const d=await io.read(process.argv[2]); let lo=1,hi=0,has=0; for(const m of d.getRoot().listMeshes()) for(const p of m.listPrimitives()){ const c=p.getAttribute('COLOR_0'); if(c){has++; const a=c.getMin([])[0],b=c.getMax([])[0]; lo=Math.min(lo,a); hi=Math.max(hi,b);} }
console.log('pieces',d.getRoot().listMeshes().length,'with shade',has,'range',lo,hi,d.getRoot().listMeshes()[0].listPrimitives()[0].listSemantics().join());
await d.transform(weld(),dedup({propertyTypes:["Accessor","Mesh"]}),meshopt({encoder:MeshoptEncoder,level:'medium',quantizeTexcoord:14,quantizePosition:16})); await io.write('public/models/city.glb',d);
