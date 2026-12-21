import { adjust } from '../inventory/items'
import { balance, crops, seed, varieties } from './config'
import { stage, type Farm, type Plot } from './farm'

// Both the menu and the simulation tick use the same live eligibility check.
export function plotActions(farm: Farm, plot: Plot, time: number) {
  const crop = plot.cropId
  const ripe = stage(plot) === 'mature'
  return {
    'plot:till': !plot.tilled,
    'plot:seeds': plot.tilled && !crop && varieties.some(id => farm.inventory[seed(id)]),
    'plot:pick': !!crop && ripe && !!adjust(farm.inventory, { [crop]: crops[crop].yield }),
    'plot:water': plot.tilled && plot.moisture < 100 &&
      Math.round(time * 1e6) / 1e6 - plot.wateredAt >= balance.cooldown,
    'plot:feed': !!crop && !ripe && !plot.fertilized && !!farm.inventory.fertilizer,
  }
}

export type PlotAction = keyof ReturnType<typeof plotActions>
