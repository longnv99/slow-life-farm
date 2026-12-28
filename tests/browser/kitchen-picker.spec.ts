import { fileURLToPath } from 'node:url'
import { test,expect } from '@playwright/test'
import { createServer } from 'vite'

// Component-only review: no renderer, save writes or walk to the table.
test('Isolated CozySelect fish picker',async({page})=>{
  const entry=`
      import React from 'react'
      import {createRoot} from 'react-dom/client'
      import {Kitchen} from '/src/ui/Kitchen.tsx'
      import {useViewport} from '/src/ui/viewport.ts'
      import {initialize} from '/src/ui/i18n/locale.ts'
      import {load} from '/src/ui/i18n/catalogues.ts'
      import {createFarm} from '/src/farm/farm.ts'
      import '/src/ui/style.css'
      import '/src/ui/hud.css'
      import '/src/ui/mobile.css'
      const farm=createFarm()
      Object.assign(farm.inventory,{carp:1,tilapia:1})
      function Fixture(){
        useViewport()
        return React.createElement('main',null,React.createElement('dialog',{open:true,className:'cozy sheet cook'},
          React.createElement(Kitchen,{session:{inspection:farm,writable:true},close:()=>{},start:()=>{},inspect:()=>{}})))
      }
      await initialize(load)
      createRoot(document.querySelector('#root')).render(React.createElement(Fixture))
      `
  const root=fileURLToPath(new URL('../../',import.meta.url))
  const server=await createServer({root,
    configFile:false,server:{host:'127.0.0.1',port:0,hmr:false,ws:false},
    optimizeDeps:{include:['react','react-dom/client','react/jsx-runtime','react/jsx-dev-runtime']},
    plugins:[{name:'kitchen-fixture',resolveId(id){if(id==='/fixture.js') return root+'fixture.js'},load(id){if(id===root+'fixture.js') return entry}}]
  })
  try {
    await server.listen()
    await page.setViewportSize({width:760,height:420})
    await page.route('**/picker-review',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><meta charset="utf-8"><div id="root"></div><script type="module" src="/fixture.js"></script>'}))
    const errors:string[]=[]
    page.on('pageerror',error=>errors.push(error.message))
    await page.goto(server.resolvedUrls!.local[0]+'picker-review')
    await page.getByRole('button',{name:'Cá nướng'}).click({timeout:10000})
    const fish=page.getByLabel('Loài cá')
    await fish.click()
    const carp=fish.locator('option[value=carp]')
    await expect(carp).toBeInViewport({ratio:.98})
    if(process.env.FARM_REVIEW) await page.screenshot({path:'test-results/kitchen.png'})
    await carp.click()
    await expect(fish).toHaveValue('carp')
    await expect(page.locator('.close .icon-close')).toBeVisible()
    expect(errors).toEqual([])
  } finally {await server.close()}
})
