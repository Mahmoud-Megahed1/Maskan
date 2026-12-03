import React, { useRef, useState } from 'react';
import { PanResponder, StyleSheet, View } from 'react-native';
import { colors } from '../theme';

const THUMB = 26;

interface Props {
  min: number;
  max: number;
  step: number;
  low: number;
  high: number;
  onChange: (low: number, high: number) => void;
}

export default function RangeSlider({ min, max, step, low, high, onChange }: Props) {
  const [width, setWidth] = useState(0);
  const w = useRef(0);
  w.current = width;
  const lowR = useRef(low);
  lowR.current = low;
  const highR = useRef(high);
  highR.current = high;
  const cb = useRef(onChange);
  cb.current = onChange;
  const startX = useRef(0);

  const toX = (v: number) => ((v - min) / (max - min)) * w.current;
  const toV = (x: number) => {
    const r = Math.min(Math.max(x / (w.current || 1), 0), 1);
    return Math.round((min + r * (max - min)) / step) * step;
  };

  const lowPan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        startX.current = toX(lowR.current);
      },
      onPanResponderMove: (_, g) => {
        cb.current(Math.min(toV(startX.current + g.dx), highR.current - step), highR.current);
      },
    }),
  ).current;

  const highPan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        startX.current = toX(highR.current);
      },
      onPanResponderMove: (_, g) => {
        cb.current(lowR.current, Math.max(toV(startX.current + g.dx), lowR.current + step));
      },
    }),
  ).current;

  const lx = toX(low);
  const hx = toX(high);

  return (
    <View style={s.wrap} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      <View style={s.track} />
      <View style={[s.fill, { left: lx, width: Math.max(hx - lx, 0) }]} />
      <View {...lowPan.panHandlers} style={[s.thumb, { left: lx - THUMB / 2 }]} />
      <View {...highPan.panHandlers} style={[s.thumb, { left: hx - THUMB / 2 }]} />
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { height: 40, marginHorizontal: THUMB / 2, justifyContent: 'center' },
  track: { height: 4, borderRadius: 2, backgroundColor: colors.border },
  fill: { position: 'absolute', height: 4, borderRadius: 2, backgroundColor: colors.primary },
  thumb: {
    position: 'absolute',
    top: (40 - THUMB) / 2,
    width: THUMB,
    height: THUMB,
    borderRadius: THUMB / 2,
    backgroundColor: colors.primary,
    borderWidth: 3,
    borderColor: colors.white,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
  },
});
