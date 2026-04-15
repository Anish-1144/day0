import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('screen');

export const SCREEN_WIDTH = width;
export const SCREEN_HEIGHT = height;

export const DOT_COLUMNS = 20;
export const DOT_ROWS = Math.ceil(366 / DOT_COLUMNS);
export const DOT_RADIUS = (SCREEN_WIDTH / DOT_COLUMNS) * 0.28;
export const DOT_SPACING = SCREEN_WIDTH / DOT_COLUMNS;
