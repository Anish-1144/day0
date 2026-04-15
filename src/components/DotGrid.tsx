import React, { useMemo } from 'react';
import { Dimensions } from 'react-native';
import {
  Canvas,
  Circle,
  Group,
  Rect,
  Text as SkiaText,
  matchFont,
} from '@shopify/react-native-skia';
import { useSettingsStore } from '../store/useSettingsStore';
import { Dot } from '../hooks/useDots';
import { calcGridYWithTopTextCenter, dotCX, dotCY } from '../utils/layoutUtils';
import { getCurrentDayOfYear } from '../utils/dateUtils';

interface Props {
  dots: Dot[];
  width?: number;
  height?: number;
}

/** Full-screen layout size (dp) — must match native WallpaperBitmapGenerator (display size). */
const { width: LAYOUT_W, height: LAYOUT_H } = Dimensions.get('screen');

export default function DotGrid({ dots, width, height }: Props) {
  const { dot: dotSettings, text: textSettings } = useSettingsStore();

  const canvasW = width ?? LAYOUT_W;
  const canvasH = height ?? LAYOUT_H;

  const fitScale = useMemo(() => {
    if (LAYOUT_W <= 0 || LAYOUT_H <= 0) return 1;
    return Math.min(canvasW / LAYOUT_W, canvasH / LAYOUT_H);
  }, [canvasW, canvasH]);

  const originX = (canvasW - LAYOUT_W * fitScale) / 2;
  const originY = (canvasH - LAYOUT_H * fitScale) / 2;

  const mapX = (x: number) => originX + x * fitScale;
  const mapY = (y: number) => originY + y * fitScale;

  const {
    passedColor,
    todayColor,
    remainingColor,
    backgroundColor,
    dotSize,
    dotSpacing,
    columns,
    gridAlignment,
    topOffset,
  } = dotSettings;

  const {
    centerText,
    showTopLine,
    showProgress,
    fontSize,
    textColor,
    textPosition,
  } = textSettings;

  const totalDots = dots.length;

  const currentDayOfYear = getCurrentDayOfYear();
  const progress =
    totalDots > 0 ? ((currentDayOfYear / totalDots) * 100).toFixed(1) : '0.0';
  const textLines: string[] = [];
  if (showTopLine && centerText.trim()) textLines.push(centerText.trim());
  if (showProgress) textLines.push(`${progress}%`);

  const lineHeight = fontSize + 6;
  const totalTextHeight = textLines.length * lineHeight;

  let textStartY: number;
  if (textPosition === 'top') {
    textStartY = 48;
  } else if (textPosition === 'bottom') {
    textStartY = LAYOUT_H - totalTextHeight - 24;
  } else {
    textStartY = (LAYOUT_H - totalTextHeight) / 2;
  }

  const headerBottomY =
    textLines.length > 0 && textPosition === 'top'
      ? textStartY + totalTextHeight
      : 0;

  const rows = Math.ceil(totalDots / columns);
  const gridY = calcGridYWithTopTextCenter(
    rows,
    dotSpacing,
    LAYOUT_H,
    gridAlignment,
    topOffset,
    textPosition,
    textLines.length > 0,
    headerBottomY,
  );

  const fontSizeScaled = fontSize * fitScale;
  const font = matchFont({
    fontFamily: 'sans-serif',
    fontSize: fontSizeScaled,
    fontStyle: 'normal',
    fontWeight: 'bold',
  });

  const canvasKey = useMemo(
    () =>
      `${currentDayOfYear}-${dots.map(d => d.state).join('')}-${dotSize}-${columns}-${dotSpacing}-${gridAlignment}-${topOffset}-${fontSize}-${passedColor}-${todayColor}-${remainingColor}`,
    [
      currentDayOfYear,
      dots,
      dotSize,
      columns,
      dotSpacing,
      gridAlignment,
      topOffset,
      fontSize,
      passedColor,
      todayColor,
      remainingColor,
    ],
  );

  return (
    <Canvas
      key={canvasKey}
      style={{ width: canvasW, height: canvasH }}>
      <Rect
        x={0}
        y={0}
        width={canvasW}
        height={canvasH}
        color={backgroundColor}
      />

      <Group>
        {dots.map(dot => {
          const col = dot.index % columns;
          const row = Math.floor(dot.index / columns);
          const cx0 = dotCX(col, dotSpacing, columns, LAYOUT_W);
          const cy0 = dotCY(row, dotSpacing, gridY);

          let color: string;
          let radius: number;

          switch (dot.state) {
            case 'today':
              color = todayColor;
              radius = dotSize * 1.5;
              break;
            case 'special':
              color = dot.specialColor ?? todayColor;
              radius = dotSize * 1.2;
              break;
            case 'passed':
              color = passedColor;
              radius = dotSize;
              break;
            default:
              color = remainingColor;
              radius = dotSize;
          }

          const cx = mapX(cx0);
          const cy = mapY(cy0);
          const r = radius * fitScale;

          return (
            <Circle key={dot.index} cx={cx} cy={cy} r={r} color={color} />
          );
        })}
      </Group>

      {font != null && (
        <Group>
          {textLines.map((line, i) => {
            const approxWidth = line.length * fontSize * 0.55;
            const tx0 = (LAYOUT_W - approxWidth) / 2;
            const baselineY = textStartY + i * lineHeight + fontSize;
            return (
              <SkiaText
                key={i}
                x={mapX(tx0)}
                y={mapY(baselineY)}
                text={line}
                font={font}
                color={textColor}
              />
            );
          })}
        </Group>
      )}
    </Canvas>
  );
}
