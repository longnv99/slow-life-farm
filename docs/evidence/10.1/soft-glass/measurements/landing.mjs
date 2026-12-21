// From repo root with the reviewed dist: node docs/evidence/10.1/soft-glass/measurements/landing.mjs C
// An isolated Chromium page. Pose the existing camera only at capture, after the game tick.
import {open,close,fixture} from '../../../09.9/studio.mjs'
import {mkdirSync} from 'node:fs'
const out='test-results/lakeview/'
mkdirSync(out,{recursive:true})
const shots=[
  {id:'landing',width:1920,height:1440,eye:[-3.9,4.05,-29],target:[5.75,1.35,-7],fov:48.703555},
  {id:'landing-tall',width:810,height:1440,eye:[-4,4,-31],target:[.21,-1.35,-9],fov:71}
]
try{
 const {page,errors,porch,change,aim,step}=await open('V2','high',{farm:fixture})
 await porch()
 await page.keyboard.press('h')
 await page.addStyleTag({content:'body *:not(:has(canvas)):not(canvas){visibility:hidden!important}'})
 await aim(Math.PI,-.04,55)
 await page.evaluate(()=>{
   const render=audit.gl.render
   audit.gl.render=(scene,camera)=>{
     if(scene===audit.scene && window.shot){
       const {eye,target,fov}=window.shot
       camera.position.set(...eye)
       camera.fov=fov
       camera.lookAt(...target)
       camera.updateProjectionMatrix()
       camera.updateMatrixWorld()
     }
     return render(scene,camera)
   }
 })
 for (const shot of shots){
   await page.setViewportSize({width:shot.width,height:shot.height})
   await page.waitForFunction(({width,height})=>{
     const canvas=document.querySelector('canvas')
     return canvas.width===width && canvas.height===height
   },shot)
   for(const sky of ['day','night','rain']){
     await change(sky)
     await step(1620)
     await page.evaluate(pose=>{
       window.shot=pose
       audit.gl.shadowMap.needsUpdate=true
       audit.step(1,true)
     },shot)
     if(errors.length)throw Error(errors.join())
     await page.screenshot({path:out+shot.id+'-'+sky+'.png'})
   }
 }
}finally{await close()}
