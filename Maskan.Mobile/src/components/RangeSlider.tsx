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
  const minR = useRef(min);
  minR.current = min;
  const maxR = useRef(max);
  maxR.current = max;
  const stepR = useRef(step);
  stepR.current = step;
  const lowR = useRef(low);
  lowR.current = low;
  const highR = useRef(high);
  highR.current = high;
  const cb = useRef(onChange);
  cb.current = onChange;
  const startLowX = useRef(0);
  const startHighX = useRef(0);

  const toX = (v: number) => {
    const span = Math.max(maxR.current - minR.current, 1);
    const clamped = Math.min(Math.max(v, minR.current), maxR.current);
    return ((clamped - minR.current) / span) * w.current;
  };

  const toV = (x: number) => {
    const r = Math.min(Math.max(x / (w.current || 1), 0), 1);
    const raw = minR.current + r * (maxR.current - minR.current);
    const snapped = Math.round(raw / stepR.current) * stepR.current;
    return Math.min(Math.max(snapped, minR.current), maxR.current);
  };

  const lowPan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        startLowX.current = toX(lowR.current);
      },
      onPanResponderMove: (_, g) => {
        cb.current(Math.min(toV(startLowX.current + g.dx), highR.current - stepR.current), highR.current);
      },
    }),
  ).current;

  const highPan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        startHighX.current = toX(highR.current);
      },
      onPanResponderMove: (_, g) => {
        cb.current(lowR.current, Math.max(toV(startHighX.current + g.dx), lowR.current + stepR.current));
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
