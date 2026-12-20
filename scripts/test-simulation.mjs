import { pathToFileURL } from 'node:url'
import { softwareEstimate } from './test-history.mjs'
import { discover } from './test-browser.mjs'
import { impact } from './test-impact.mjs'
import { browserFilter, selectTests } from './test-strategy.mjs'
import { allocate, forecast } from './test-hybrid.mjs'

// The risk selector defines the obligation on both sides. V2 launched every
// selected browser case. This simulation never launches a browser or creates a PASS.
export const scenarios = [
  ['docs', ['docs/TEST_STRATEGY.md','docs/evidence/example.webp'], 'auto'],
  ['small fix', ['src/fishing/cast.ts'], 'fix'],
  ['plant model', ['src/render/plants.ts'], 'sub-phase'],
  ['water shader', ['src/render/water.ts'], 'sub-phase'],
  ['save', ['src/persistence/world.ts'], 'fix'],
  ['sub-phase', ['src/render/rodModel.ts','src/render/fishingRig.ts'], 'sub-phase', ['rod']],
  ['phase', ['src/render/Lake.tsx','src/render/water.ts','src/render/plants.ts','src/render/rodModel.ts'], 'phase', ['shell','water','farm','rod']],
  ['D107', ['tests/browser/support.ts','src/render/water.ts'], 'sub-phase', ['landscape','rod','fishing']],
]

export function simulate(cases) {
  return scenarios.map(([name,files,task,scope]) => {
    const plan = selectTests({files,task,scope,...impact(files)})
    const [,allow,,omit] = browserFilter(plan)
    const selected = !plan.projects.length ? [] : cases.filter(t => {
      const key = [t.project,t.file,...t.titles,...t.tags].join(' ')
      return new RegExp(allow).test(key) && !(omit && new RegExp(omit).test(key))
    })
    const rows = allocate(selected,{host:'cloud',browsers:{chromium:{type:'software'}}})
    const {required,now,hardware} = forecast(rows)
    const omitted = rows.filter(t => !t.run)
    const past = softwareEstimate(omitted)
    return {name,tier:plan.functional,perf:plan.performance.tier,units:plan.unit.length,
      before:required,cloudMax:now,hardware,overlap:now+hardware-required,
      moved:omitted.length,matched:past?.matched,historicalSeconds:past?.serialSeconds}
  })
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const cases = discover({ tier:'T2', projects:['chromium'],browser:'all',smoke:[] })
  console.table(simulate(cases))
}
