import React from 'react';
import { View } from 'react-native';
import { Canvas, Path, Skia } from '@shopify/react-native-skia';

type Slice = { label: string; value: number; color: string };
type Props = {
  data: Slice[];
  radius?: number;        // 60
  strokeWidth?: number;   // 16
  gap?: number;           // px gap on circumference (e.g., 6)
};

export const SkiaDonutChart: React.FC<Props> = ({
  data,
  radius = 60,
  strokeWidth = 16,
  gap = 6,
}) => {
  const size = radius * 2 + strokeWidth;         // canvas size
  const cx = size / 2, cy = size / 2;
  const circumference = 2 * Math.PI * radius;
  const gapDeg = (gap / circumference) * 360;    // px → degree
  const total = Math.max(1, data.reduce((a, b) => a + b.value, 0));

  let startDeg = -90; // 12시 방향부터

  // 배경 라이트 링(선택)
  const bg = Skia.Path.Make();
  bg.addArc({ x: cx - radius, y: cy - radius, width: radius * 2, height: radius * 2 }, 0, 360);

  return (
    <View style={{ width: size, height: size }}>
      <Canvas style={{ width: size, height: size }}>
        {/* 얇은 회색 베이스 링 */}
        <Path path={bg} color="#E5E7EB" style="stroke" strokeWidth={strokeWidth} />
        {/* 데이터 슬라이스 */}
        {data.map((d, i) => {
          const sweepFull = (d.value / total) * 360;
          const sweep = Math.max(0, sweepFull - gapDeg);
          const p = Skia.Path.Make();
          p.addArc({ x: cx - radius, y: cy - radius, width: radius * 2, height: radius * 2 }, startDeg, sweep);
          startDeg += sweepFull; // 다음 조각 시작 각도(갭 포함)
          return (
            <Path
              key={i}
              path={p}
              color={d.color}
              style="stroke"
              strokeWidth={strokeWidth}
              strokeCap="round"
            />
          );
        })}
      </Canvas>
    </View>
  );
};
