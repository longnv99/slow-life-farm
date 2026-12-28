import { t, display } from './i18n/messages'
import { useLayoutEffect, useState } from 'react'
import { plotActions, type PlotAction } from '../farm/plotActions'
import type { Farm, Plot } from '../farm/farm'
import { choiceIndex, type Command, type Input } from '../input/input'
import { keyName } from '../input/controls'
import type { Interaction } from '../world/interaction'
import { Picture, type Icon } from './cozy/Cozy'
import { PlotFacts } from './Garden'

const tools: Record<PlotAction, [Icon, string]> = {
  'plot:till': ['hoe', 'Xới đất'],
  'plot:seeds': ['seed', 'Chọn hạt'],
  'plot:water': ['water', 'Tưới nước'],
  'plot:pick': ['basket', 'Thu hoạch'],
  'plot:feed': ['fertilizer', 'Bón phân'],
}
type Option = [Command | 'inspect' | 'back' | 'remove', Icon, string]
type Props = {
  hud: ReturnType<Interaction['hud']>
  input: Input
  plot: Plot | undefined
  farm: Farm
  time: number
  draft: boolean
  canStore: boolean
  remove: () => void
}

// Display only. The scene retains native capture and the simulation validates
// the selected command against the new ray before touching the farm.
export function ContextActions(props: Props) {
  const {hud, plot, farm, time} = props
  const [details, setDetails] = useState(false)
  const options: Option[] = []
  if (plot) {
    if (details) {
      options.push(['back','backGold','Quay lại'])
      if (plot.cropId) options.push(['remove','sprout','Nhổ cây…'])
    } else {
      const available = plotActions(farm, plot, time)
      for (const id of Object.keys(available) as PlotAction[]) {
        if (available[id]) options.push([id, ...tools[id]])
      }
      options.push(['inspect','inspect',plot.cropId ? 'Xem cây' : 'Xem đất'])
    }
  } else if (hud.choosingDrink) {
    options.push(['tea','leaves','Trà nóng'], ['coffee','home','Cà phê'], ['cancel','backGold','Thôi'])
  } else if (hud.manualLamp) {
    options.push(['act','sun',hud.prompt], ['autoLight','gear','Đèn tự động'])
  } else if (hud.placing || hud.decorating) {
    options.push(['act','flowers','Đặt'], ['rotate','controls','Xoay 90°'])
    if (props.canStore) options.push(['putAway','bag','Cất'])
    options.push(['cancel','backGold','Hủy'])
  } else return null
  return <Selection {...props} options={options} details={details} inspect={setDetails}/>
}

function Selection({hud, draft, input, options, plot, farm, details, inspect, remove}: Props & {
  options: Option[]; details: boolean; inspect: (value: boolean) => void
}) {
  // App keys the picker by aim. Growth and watering can reorder the
  // same plot's choices without changing the player's intended command.
  const [preferred, select] = useState(options[0]![0])
  const selected = choiceIndex(options, preferred)
  const current = options[selected]![0]
  if (preferred !== current) select(current)
  useLayoutEffect(() => {
    let index = selected
    input.choice = {
      aimId: hud.aimId,
      id: String(current),
      turn(direction) {
        index = (index + direction + options.length) % options.length
        this.id = String(options[index]![0])
        select(options[index]![0])
      },
      confirm() {
        const command = options[index]![0]
        if (command === 'inspect' || command === 'back') inspect(command === 'inspect')
        else if (command === 'remove') remove()
        else input.send(command)
      },
    }
    return () => { delete input.choice }
  }, [input, hud.aimId, options, selected, current, inspect, remove])
  return <aside className="context-actions" aria-label={t("Chọn thao tác")}>
    {hud.decorating && draft && <strong>{t("Creative · Bản nháp")}</strong>}
    {details && plot && <section className="plot-facts"><PlotFacts farm={farm} plot={plot} expanded/></section>}
    <div role="listbox" aria-label={t("Thao tác")}>
      {options.map(([id,icon,label],i) =>
        <div role="option" key={String(id)} aria-selected={i === selected}>
          <Picture name={icon}/>{display(label)}
          {i === selected && <kbd>{keyName(input.controls.bindings.act)}</kbd>}
        </div>)}
    </div>
    <small>{t("Lăn để chọn · Nhấp trái để dùng")}</small>
  </aside>
}
