/* global console */
import {createServer} from 'vite'
import {Raycaster,Vector3} from 'three'
const vite=await createServer({configFile:false,server:{middlewareMode:true,hmr:false},optimizeDeps:{noDiscovery:true}})
const load=path=>vite.ssrLoadModule('/src/render/'+path+'.ts')
const {hands}=await load('hands')
const {furniture}=await load('fixtures')
const rig=hands(),room=furniture()
const mesh=room.group.getObjectByName('bed quilt')
const ray=new Raycaster()
for(const t of [2.2,2.31,2.55,2.7,2.9,3]){
room.drape(t);rig.uncover(t)
rig.group.updateMatrixWorld()
for(const side of [rig.left,rig.right]){
const a=side.hand.geometry.getAttribute('position'),p=new Vector3()
let low=10,index=-1
for(let i=0;i<a.count;i+=13){
 p.fromBufferAttribute(a,i).applyMatrix4(side.hand.matrixWorld)
 ray.set(new Vector3(p.x,1.5,p.z),new Vector3(0,-1,0))
 const hit=ray.intersectObject(mesh)[0]
 if(hit&&p.y-.48-hit.point.y<low){low=p.y-.48-hit.point.y;index=i}
}
console.log(t,side===rig.left?'L':'R',low.toFixed(4),index,p.fromBufferAttribute(a,index).applyMatrix4(side.hand.matrixWorld).toArray().map(x=>x.toFixed(3)))
}}
await vite.close()
