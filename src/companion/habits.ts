// Seconds in simulation time, shared by the behaviour and the rig.
// A missed render tick should never lengthen a pause at the window.
export const habits = { yawn: 2.5, stretch: 3.25, groom: 5.6, knead: 2.55 } as const
export type Habit = keyof typeof habits
