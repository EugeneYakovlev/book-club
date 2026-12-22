export const WALL_Z = -3.3
export const ROOM_HALF_W = 4.2
export const TABLE_TOP_Y = 0.76
export const TABLE_RADIUS = 1.55

export const CARD_W = 0.26
export const LIFE = CARD_W / 0.063
export const TABLEWARE = LIFE * 0.82
export const SCENE_FONT = '/fonts/Caveat.ttf'
export const SCENE_SANS = '/fonts/Manrope-Bold.ttf'

export const UNIT = {
  depth: 0.38,
  board: 0.035,
  bays: 8,
  cabinetTop: 0.62,
  levels: [0.62, 1.17, 1.72, 2.27, 2.82],
  top: 3.3
} as const

export const UNIT_FRONT_Z = WALL_Z + UNIT.depth
export const BAY_W = (ROOM_HALF_W * 2) / UNIT.bays

export function bayX(bay: number) {
  return -ROOM_HALF_W + BAY_W * (bay + 0.5)
}

export const BOARD = { x: 2.75, z: -1.6, turn: -0.55, scale: 1.4 }
const BOARD_CENTRE: [number, number, number] = [BOARD.x, 0.8 * BOARD.scale, BOARD.z]
const BOARD_NORMAL = [Math.sin(BOARD.turn), 0, Math.cos(BOARD.turn)] as const
const BOARD_RIGHT = [BOARD_NORMAL[2], 0, -BOARD_NORMAL[0]] as const

export const BOARD_SHOT = (() => {
  const shift = 0.34 * BOARD.scale
  const distance = 1.95
  const look: [number, number, number] = [BOARD_CENTRE[0] - BOARD_RIGHT[0] * shift, BOARD_CENTRE[1] + 0.02, BOARD_CENTRE[2] - BOARD_RIGHT[2] * shift]
  const position: [number, number, number] = [look[0] + BOARD_NORMAL[0] * distance, look[1] + 0.12, look[2] + BOARD_NORMAL[2] * distance]
  return { position, look }
})()
