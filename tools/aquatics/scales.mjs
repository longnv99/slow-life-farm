import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {Buffer} from 'node:buffer'
import {markings} from './studio/markings.mjs'
// Read the same tile order as gameplay rather than inferring it from spawn data.
export const forms = [...readFileSync('src/render/aquatics/tiles.ts','utf8').matchAll(/'(\d\d\.\d+)'/g)].map(m=>m[1])
const palettes=`
794521 88eed9 fff2c3 f56939,131442 1148a1 196296 1556cf,83722a ffea4b f8f5b4 ffea56
665238 ffe68d a9d0fa 99c4bf,784d27 fffa85 ffe3b7 ffc264
c35721 ffca42 f6e5c7 10162e,b54a10 ffa51b fff079 ffc038,10335f 14cadc b7edfd 183d73
704349 fdc48b feead2 96c7a9,91232a ff4618 ff9436 1e2036,d75222 ffa92a ffe481 ffb72e
902615 ffc03e fff1c7 fd5b22,011839 036356 f7ab2f fd7328
443420 b7834a ecdba9 c88758,be604e ffbea4 ffeeba ffa580
103659 33778e c3f7f9 8fdddd,bd7136 fbd969 fff5d9 f7e8a2,056cab 41e3fb e9fafd b4e6f2
374e45 a1b08c efe4b4 825e52,c14422 fe8053 fff0cb c93d2d
573917 d8a768 f9dfad c0712f,b7bcc4 f9fbff fff4d7 f3ebd6,a5aec5 f7f9ff fff8ed dce6ed,a4bccb fcf4ed f8ecda d9e1ee,d6790f ffc134 fffe95 ff8b09,b9cfe5 f5f9fe ebf6ff b9e1fc,b2bbc6 fef9e8 ffeeda ebbda9,22395c 637eac cfd5ef ee4f21
fb4610 ff9721 fff486 ff8525,d62409 fe7619 ffc659 f65011,b5c8dd fffef5 ffd9cd f9e7e6,100c1b 282a3b 4f3945 232237,79859e fdfefe f1ead9 ccd4e5,ba1305 ff4821 ffd2b1 ef4118,482428 965335 e7ac70 86442b
435866 a0c7bb d1eaf2 76b8c3,1b4a7a 6dc4ff d0f5fc 277bb0,cc6526 ffd449 fff4b0 f58818,8297ae e2ebfc fffbf9 c5dbe3
b6601c ff9527 f86423 ff7f14,e49520 fff846 fff9be ffc718,d84a0c ff8c09 ff7911 ff671a
1b6bab 54efff 56aedb 2497d7,1362b3 32e5ff 8be4ff 0078ca,aa2416 ff4214 ff9330 13afe3
5e4738 fbd575 e38656 f72532,d65926 ffd338 ffe4c4 fc4d34,665b48 ffc370 faeaaf f61a23
33415a c7daee 9ba8b8 213047,b90068 ff4faf ffc4cc ff048a,259e4d b5fd2c e0ff95 3ce542,5231ac ac5dea d4aeff 8f33fa
104765 47c9e7 e9b999 e63e21,e78d66 fff8c9 ffe6da ff9073,153e84 3cadd9 5defd6 f93321
a52a16 ffad3e ff6422 f86412,12355c 32face 08639d 0ebda9,808eb5 f9fcff d9dff6 f0efff,881333 ff3954 cf1021 dc1e37,8b0d15 fd281f bc012c eb1817,a9551b fff64e f69022 ffc71a,3d197a 9462f4 631dc2 6c27db,002245 32fedc 126285 17d1c4
3c3e55 d0dbea fdf9ed d2d6ed,36282e ffa72e fde6aa 271e29,e57a17 ffdc85 fff8c3 ffea9c,c76732 ffd44e fffec6 ffe296
255c8d 66dbea ff9d6f fdb12e,035a9c 02dcff 73e3f6 19baff,e6741a ffd74a ffe894 ff993c
285483 4cc6ed b5f1fd ff9e0c
df5326 ff9a19 ffd37a ef3b0f
264736 a5a788 efe4c3 937f61
56b2d7 a4e1f0 7fbec8 86c4d4
002e54 1dbbec 1166bc ff6027,704628 f0931c 8f321d 27caa9,2149b6 46e7fb 237fec 90eeef,a71a04 fe3c24 c02808 fff7a0
adb8c7 f7fdff e3faed d2dce5
394236 626f54 a3ad89 3a4141,1c202e 25252e 593428 292337,dfa582 fff5ca fff2e9 ff9139
253748 6ca098 eae9dc 9d6150,db6812 ffd933 fff5cc e68318
2c131d 704430 91623b d57528,87512e d8ac6a f8da95 ffeea9
214131 6fab9b e6e6d2 659872,723112 f5a02c fff08a ee571d,7b1127 f6501c ff9f5b e73619
192f31 57716b b9bc9f e83c17`.trim().split(/[\n,]/).map(line=>line.split(' ').map(rgb))
function rgb(s){return s.match(/../g).map(z=>parseInt(z,16))}
const {cos,sin,abs,min,max,hypot,round,PI}=Math
const mix=(a,b,t)=>a.map((c,i)=>c+(b[i]-c)*max(0,min(1,t)))
const black=rgb('111623'), red=rgb('ed3219'), white=rgb('fffbee'), blue=rgb('004dba'), cyan=rgb('00fcff')
function body(id,v,x,y,[a,b,c,d]){
 const f=(u,w,r,s=r*3)=>hypot((x-u)/r,(y-w)/s)<1
 const bar=(u,r,s=.033)=>abs(x-u-s*y)<r
 const grid=(n,p,r)=>hypot((n*x)%1-.5,((y+1)*p)%1-.5)<r
 const spot=sin(54*x+cos(y*6))*sin(12*y+sin(47*x))
 let t=mix(b,y>0?c:a,abs(y)**1.5)
 switch(id){
 case 1:
 if(v===0)for(let j=0;j<5;j++)if(f(.35+j*.145,.22*cos(j*3),.068,.26))t=[red,black,blue,red,black][j]
 if(v===1&&abs(y+.22)<.052)t=cyan
 if(v===2&&grid(12,3,.29))t=black
 break
 case 2: if(x>.2&&(v===0?abs(sin((y+.087)*14))>.75:grid(14,2.3,.32)))t=rgb('15447e'); break
 case 3: t=mix(t,[red,rgb('ff6220'),d][v],(x-.3)*1.4);break
 case 4: if(v!==1&&x>.17&&abs(y-.033)<.11)t=v===0?rgb('822441'):red; break
 case 5: if(v===0&&[.12,.36,.64,.92].some((u,i)=>bar(u,i===0?.038:.06,-.034)))t=black; if(x<.08)t=red;break
 case 6: if(!v&&f(.69,-.15,.402,.49))t=rgb('096464'); break
 case 8:if(x>.22&&sin(x*67+y*1.1)>.5)t=mix(t,a,.6);break
 case 9:
 if([1,2,3].includes(v)&&y<.02+.2*cos(x*38)&&sin(20*x+y+spot*.3)>-.46)t=red
 if([2,3,6].includes(v)&&x>.16&&sin(x*29+y*3+spot)*sin(x*18-y*6+cos(x*12))>(v===3?.03:.62))t=black
 if(v===6&&f(.19,-.64,.1,.4))t=red
 if(v===7&&y>.42)t=red
 break
 case 10:
 if(v===4&&abs(spot)>.49)t=spot<0?red:black
 if(v===5&&y>.25+.2*sin(x*9))t=white
 if([1,2,6].includes(v)&&f(.21,-.8,.19,.46))t=v===6?rgb('7f422a'):red
 break
 case 11: if(v!==3&&sin(x*68+2*sin(y*6))>.57)t=mix(t,v===2?red:a,v===1?.93:.44)
 if(v<2&&(f(.54,0,.055,.23)||f(.904,.08,.041,.31)))t=black; break
 case 12: if(v===0&&y>x*1.22-.08)t=black;break
 case 13: case 16:
 if(x>.236&&cos(x*70+3*y)>.04)t=mix(t,v===0?red:a,v===0?.9:.56)
 if(id===16&&f(.29,0,.052,.252))t=v===1?red:black;break
 case 14: if(x>.14&&abs(y+.14)<.19)t=y<-.12?cyan:v===1?red:black
 if(f(.94,.04,.065,.38))t=black; break
 case 15:if(x>.63)t=mix(t,d,.8)
 if(bar(.36,.038)||bar(.52,.038))t=v?a:black
 break
 case 17: t=mix(t,d,.38*x);break
 case 18:
 if(v===0&&[.157,.436,.681,.91].some(u=>bar(u,.05,-.026)))t=black
 if(v===1&&sin(x*29+y+spot)*sin(5*y+x*13+spot)>.17)t=black
 if(v===2&&x<.42)t=mix(t,red,.7);break
 case 19:if(v!==1&&x<.31)t=d
 if(v===0&&(f(.56,-.15,.079,.36)||bar(.18,.04,-.025)))t=black
 if(x>.32&&grid(16,3,.27))t=v===2?white:cyan; break
 case 20:if(x>.45+.066*sin(y*4))t=d;else if(x>.27&&cos(74*x-1.7*y)>.68)t=a;break
 case 21:if(bar(.195,.065,-.042)||bar(.49,.086,.065)||bar(.815,.074,-.056))t=black;break
 case 23: if(x>.22){if(sin(186*x-abs(y)*6)>.64)t=white;if(abs(y+.1)<.1)t=white}
 break
 case 24: if(v<2&&sin(65*x+sin(y*4))>.63)t=mix(t,black,.43)
 if(sin(34*y+2.7*sin(x*37+y*6)+spot)>.36)t=d
 if(v===1&&grid(21,5,.26))t=red;break
 case 25: if(sin(x*51+sin(y*4)+4*max(0,.5-x)*y)>.04)t=black;break
 case 26: if(x>.26&&sin(x*26+spot)*cos(y*3+x*7+spot)>.19)t=v?rgb('fa5716'):black
 if(f(.91,-.2,.064,.56))t=f(.91,-.2,.042,.39)?black:red;break
 case 27: if(abs(y-.13)<.21)t=mix(t,rgb('fc6291'),v?.42:.92)
 if(x>.14&&y<.38&&sin(132*x+cos(y*38)*2)*cos(y*29+sin(62*x)*1.2)>.77)t=v?a:black;break
 case 28:{
 const r=hypot(2*x-1,y),angle=Math.atan2(y,2*x-1)
 t=mix(b,a,r*.93)
 for(let i=0;i<3;i++){const nr=.83-i*.28,n=[22,13,7][i],u=angle*n/2/PI+.5,ds=hypot(r-nr,(u-round(u))*2*PI*nr/n)
 if(ds<.082+i*.014)t=ds<.046?white:ds<.072?d:black}
 return t}
 case 29: if(x<.33)t=mix(t,d,.35);break
 }
 if(x>.24&&id!==23){
 const n=id===29?11:id===10?12:id===27?32:18
 const rows=[10,18,24].includes(id)?8:4
 const v=(y+1)*rows, h=((v%1)-.5),u=(n*x+(Math.floor(v)%2)*.5+.81*h*h)%1
 if(u<.121)t=mix(t,black,.27)
 else if(u<.242)t=mix(t,id===30&&x>.5?red:white,id===30&&x>.5?.96:.24)
 else if(abs(h+.27)<.15&&u<.5)t=mix(t,white,.1)
 }
 if(id!==28&&x>.175&&x<.36){
 const arc=x-.282+.069*(y-.017)**2
 if(abs(arc)<.008)t=mix(t,black,.54)
 if(abs(arc-.014)<.006)t=mix(t,white,.6)
 }
 if(x<.08&&abs(y-.18)<.068)t=mix(t,black,.86)
 return t
}
function fin(id,v,x,y,[a,b,,d]){
 let t=mix(d,b,.28*sin(PI*x))
 t=mix(t,white,.16+.22*cos(y*PI*29))
 if(id===17)t=mix(t,v===3?white:mix(white,b,.38),(x-.86)*8)
 if(id===1&&v===0)t=y>.3?red:y<-.12?blue:rgb('ffc43d')
 if(id===1&&v===2&&sin(x*27+y*3)*cos(y*24)>.42)t=black
 if(id===3&&v===1&&abs(y)>.81)t=black
 if(id===4&&v!==1&&y>.83)t=rgb('ffe948')
 if(id===8&&sin(x*26)>.26)t=a
 if(id===25&&cos(x*17)>0)t=black
 if(id===27&&sin(x*36)*cos(y*19)>.69)t=black
 if(id===24&&x<.89)t=b
 return t
}
const w=188,h=112,cols=10,rows=9
export const data=Buffer.alloc(w*h*cols*rows*3)
if(forms.length !== cols*rows || palettes.length !== forms.length) throw Error('Unexpected fish atlas size')
for(let i=0;i<forms.length;i++){
 const [id,n]=forms[i].split('.').map(Number)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  let u=max(0,min(1,(x-5)/(w-10))),z=y>=76
  let v=max(-1,min(1,z?(y-81)/13-1:(y-5)/33-1))
  const c=id===7 || forms[i]==='10.5' || forms[i]==='17.8'
    ? markings(forms[i],u,(v+1)*.5,z)
    : (z?fin:body)(id,n-1,u,v,palettes[i])
  let off=((y+Math.floor(i/cols)*h)*w*cols+i%cols*w+x)*3
  for(let j=0;j<3;j++)data[off+j]=round(c[j])
 }
}
execFileSync('convert',['-size',w*cols+'x'+h*rows,'-depth','8','rgb:-','-quality','87','src/render/aquatics/scales.webp'],{input:data})
