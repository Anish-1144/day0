import React, { forwardRef } from 'react';
import { View, Dimensions, StyleSheet } from 'react-native';
import ViewShot from 'react-native-view-shot';
import DotGrid from './DotGrid';
import { getWallpaperCaptureOptions } from '../utils/wallpaperCapture';
import type { Dot } from '../hooks/useDots';

export type WallpaperCaptureHostProps = {
  dots: Dot[];
};

/**
 * Off-screen, full-screen DotGrid for ViewShot capture. Matches native
 * WallpaperBitmapGenerator scale (1 layout pixel = 1 dp on this canvas).
 * Capturing the small in-app preview upscales a shrunken grid — lock screen looked tiny.
 */
const WallpaperCaptureHost = forwardRef<ViewShot, WallpaperCaptureHostProps>(
  function WallpaperCaptureHost({ dots }, ref) {
    const { width, height } = Dimensions.get('screen');
    if (width <= 0 || height <= 0) return null;

    return (
      <View
        style={[styles.host, { width, height }]}
        pointerEvents="none"
        collapsable={false}>
        <ViewShot
          ref={ref}
          options={getWallpaperCaptureOptions()}
          style={{ width, height }}>
          <DotGrid dots={dots} width={width} height={height} />
        </ViewShot>
      </View>
    );
  },
);

const styles = StyleSheet.create({
  host: {
    position: 'absolute',
    left: -16000,
    top: 0,
    opacity: 0.02,
  },
});

export default WallpaperCaptureHost;
