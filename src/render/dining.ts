import { diningChairs } from '../world/cabin'
import { CylinderGeometry, LatheGeometry, Vector2 } from 'three'
import { body, brass, blue, cream, dark, flax, half, honey, oak, tintParts, type Workshop } from './workshop'

function bowl(a:Workshop,x:number,y:number,z:number,s=1) {
  const g=new LatheGeometry([[0,0],[.072,0],[.131,.08],[.133,.104],[.119,.107],[.071,.03],[0,.026]]
    .map(p=>new Vector2(...p)),16)
  const start=a.paint.pieces.length
  a.paint.add(g,cream,x,y,z,s,s,s)
  tintParts(a.paint,start,'glaze')
  a.ring(blue,x,y+.106*s,z,.129*s,.006*s)
  if(s<1.5) return
  for (let i=0;i<10;i++) {
    const theta=i*Math.PI/5
    a.paint.oval(blue,x+.114*s*Math.sin(theta),y+.056*s,z+.114*s*Math.cos(theta),
      .014*s,.022*s,.008*s,.44,theta,.3,6)
  }
}

export function dining(a:Workshop) {
  const {board,paint,cloth}=a
  const {x,z,w,d,h}=body('kitchen')
  const front=x+w/2
  const sage='#859369', sageLight='#a6aa80', patina='#53593e'
  board(patina,x,.46,z,w-.124,.855,d-.06)
  for(let i=0;i<4;i++) board(i%2 ? oak : honey,x+(i-1.5)*w/4,h-.043,z,w/4,.086,d)
  board(dark,front-.023,.86,z,.038,.028,d)
  for(let i=0;i<8;i++) {
    const at=z+(i-3.5)*d/8
    board(sage,front-.058,.486,at,.063,.754,.531)
    for(const side of [-1,1]) {
      board(sageLight,front-.022,.396,at+side*.205,.025,.49,.036)
      board(sageLight,front-.022,.396+side*.233,at,.025,.037,.417)
    }
    board(sageLight,front-.023,.756,at,.033,.165,.511)
    a.rod(brass,front+.011,.753,at,.034,.064,0,half)
    a.rod(brass,front+.032,.753,at,.018,.157,half)
    a.rod(brass,front+.016,.561,at+(i%2 ? -.14 : .14),.024,.051,0,half)
  }

  // Glazed tile field, shallow shelves and rails on the west wall.
  for(let j=0;j<4;j++) for(let i=0;i<25;i++)
    a.box(['#b6c4a5','#a4b594','#c8ccb2'][(j+3*i+i%4)%3]!,x-.497,1.041+j*.18,z+(i-12)*.178,.037,.175,.173)
  for(let row=0;row<2;row++) {
    const y=1.996+row*.452
    board(oak,x-.337,y,z+.797,.366,.074,2.73)
    board(honey,x-.146,y,z+.797,.029,.084,2.794)
    for(let i=0;i<6;i++) for(let n=0;n<=i%2;n++)
      bowl(a,x-.32,y+.043+n*.056,z-.298+i*.343,1.08)
  }
  a.vine(x-.296,2.486,z+1.958,.77)
  a.vine(x-.301,2.49,z-.39,.68)
  a.rod(brass,x-.336,1.889,z-1.354,.016,1.446,half)
  for(let i=0;i<4;i++) {
    const at=z-1.878+i*.332
    const r=i%2 ? .119 : .145, py=1.543+i%2*.082
    a.ring(brass,x-.328,1.862,at,.042,.008)
    a.rod(dark,x-.304,(1.842+py)/2,at,.022,1.842-py)
    a.rod('#ba5b31',x-.254,py,at,r,.095,0,half,r*.79)
    paint.add(new CylinderGeometry(r*.75,r*.75,.016,20),'#773c28',x-.196,py,at,1,1,1,0,0,half)
    paint.add(new CylinderGeometry(r*.57,r*.57,.016,20),'#d88e5a',x-.186,py,at,1,1,1,0,0,half)
  }
  // Brass wall sconce with a shallow enamel reflector.
  const rail=z-1.354
  a.rod(brass,x-.464,2.342,rail,.107,.058,0,half)
  a.curve(brass,.014,[[x-.45,2.342,rail],[x-.251,2.431,rail],[x-.113,2.351,rail],[x-.108,2.267,rail]])
  a.rod('#485739',x-.108,2.231,rail,.051,.119,0,0,.186)
  a.ring(brass,x-.108,2.169,rail,.18,.01)
  a.bulbs.oval('#ffdf90',x-.108,2.162,rail,.078,.066,.078)
  // Brackets carry the hanging rail and the sink has a cloth over its lip.
  for(const s of [-1,1])a.rod(brass,x-.412,1.887,z-1.355+s*.661,.021,.179,0,half)
  const sink=z+1.211
  a.box(cream,x+.142,.874,sink,.817,.211,.754)
  a.box('#859a96',x+.122,.985,sink,.669,.018,.645)
  for(const sign of [-1,1]) {
    a.box(cream,x+.132,1.003,sink+sign*.351,.813,.079,.064)
    a.box(cream,x+.132+sign*.378,1.002,sink,.06,.08,.708)
    a.rod(brass,x-.346,1.055,sink+sign*.138,.032,.195)
    a.rod(brass,x-.346,1.151,sink+sign*.138,.016,.116,0,half)
  }
  a.curve(brass,.022,[[x-.346,.96,sink],[x-.346,1.375,sink],[x-.199,1.469,sink],
    [x-.063,1.389,sink],[x-.063,1.305,sink]])
  for(let i=0;i<3;i++) {
    const at=z+1.77+i*.165
    a.rod(i===0 ? blue : cream,x-.191,1.083,at,.072,.268)
    a.rod(honey,x-.191,1.224,at,.076,.025)
    a.ring(blue,x-.191,1.177,at,.071,.006)
  }
  a.vase(x-.196,h,z-1.971,1.15)
  cloth.sheet('#e7c399',16,8,.207,.36,(u,v)=>[front+.064+.01*Math.sin(16*u),
    1.045-.36*v,sink+.206*(u-.5)])
  for(const s of [-1,1])a.box(blue,front+.084,.861,sink+s*.065,.006,.35,.007)
  const table=body('dining')
  for(let i=0;i<6;i++)board(i%2 ? '#c68952' : honey,table.x+(i-2.5)*.166,table.h-.045,table.z,.165,.09,table.d)
  for (const s of [-1,1]) {
    board(oak,table.x+s*.404,.624,table.z,.091,.132,1.98)
    for (const t of [-1,1]) {
      const leg=table.x+s*.396, at=table.z+t*.943
      a.rod(oak,leg,.356,at,.073,.695,0,0,.052)
      for(const h of [.118,.526]) a.ring(dark,leg,h,at,.064,.012)
    }
  }
  for(const {id} of diningChairs) {
    const {x:cx,z:at}=body(id)
    a.rod(oak,cx,.479,at,.26,.072)
    for (const s of [-1,1]) for(const t of [-1,1])
      a.rod(oak,cx+s*.161,.244,at+t*.154,.028,.464,t*-.12,s*.11,.019)
    for(let j=-2;j<=2;j++)
      a.rod(honey,cx-.211,.746,at+j*.083,.015,.522,0,.126)
    a.curve(oak,.028,[[cx-.201,.518,at-.212],[cx-.242,.931,at-.212],
      [cx-.246,1.023,at],[cx-.242,.931,at+.212],[cx-.201,.518,at+.212]])
  }
  const long=body('woven')
  board(oak,long.x,.392,long.z,long.w,.084,long.d)
  for (const s of [-1,1]) for(const t of [-1,1])
    board(oak,long.x+s*.161,.205,long.z+t*.79,.069,.382,.077)
  for(let i=0;i<35;i++)
    board(i%2 ? '#d99d50' : '#bd813d',long.x,.46,long.z+(i-17)*.05,.475,.068,.049)

  cloth.sheet(flax,10,8,.32,2.1,(u,v)=>[table.x+(u-.5)*.326,table.h+.006+.003*Math.sin(u*17),table.z+(v-.5)*2.11])
  for(const i of [-1,1]) a.box('#a66938',table.x+i*.133,table.h+.012,table.z,.014,.005,2.111)
  bowl(a,table.x,.796,table.z+.683,1.67)
  for(let i=0;i<10;i++) {
    const t=2.4*i
    paint.oval(['#d95026','#ee9d1d','#89a336'][i%3]!,table.x+.126*Math.sin(t),.929+i*.009,
      table.z+.683+.111*Math.cos(t),.058,.061,.06,0,0,.14,8)
  }
  a.vase(table.x,.793,table.z-.675,1.19)
  // Handwoven pendant basket. The existing bulb is also its only real light.
  a.rod(dark,table.x,3.856,table.z,.009,2.724)
  for(let i=0;i<14;i++) {
    const t=i/14
    a.ring(honey,table.x,2.19+.349*t,table.z,.346*Math.sqrt(1-t*t),.009)
  }
  for (let j=0;j<24;j++) {
    const t=j*Math.PI/12
    a.curve(oak,.008,[0,.4,.78,1.15,half].map(v=>
      [table.x+.343*Math.cos(v)*Math.sin(t),2.19+.351*Math.sin(v),table.z+.343*Math.cos(v)*Math.cos(t)]))
  }
  a.bulbs.oval('#ffbd52',table.x,2.26,table.z,.195,.104,.195)
}
