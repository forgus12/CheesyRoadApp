export const MOUSE_WIDTH = 123;
export const MOUSE_HEIGHT = 137;
export const ROAD_CELL_WIDTH = 187;
export const ROAD_CELL_HEIGHT = 235;
export const ROAD_CELL_OVERLAP = 106;
export const multiplierTrack = [
  1, 1.02, 1.06, 1.1, 1.15, 1.22, 1.3, 1.4, 1.55, 1.7, 1.9, 2.1, 2.25, 3, 3.5, 4.2, 5, 6,
  7.3, 8.6, 10.3, 12.3, 14.7, 17.5, 20,
];

export const ROAD_CELL_COUNT = multiplierTrack.length;
export const ROAD_EFFECTIVE_CELL_STEP = ROAD_CELL_WIDTH - ROAD_CELL_OVERLAP;
export const ROAD_JUMP_EXTRA_WIDTH = 0.1;
export const ROAD_STRIP_WIDTH =
  ROAD_CELL_WIDTH + ROAD_EFFECTIVE_CELL_STEP * (ROAD_CELL_COUNT - 1);
