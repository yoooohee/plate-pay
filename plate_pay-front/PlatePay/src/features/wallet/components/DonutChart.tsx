import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { G, Circle } from 'react-native-svg';

type Slice = {
  label: string;
  value: number; // 0~100
};

type Props = {
  data: Slice[];
  radius?: number;
  strokeWidth?: number;
  gap?: number;
};

export const DonutChart: React.FC<Props> = ({
  data,
  radius = 60,
  strokeWidth = 16,
  gap = 2,
}) => {
  const size = radius * 2 + strokeWidth;
  const circumference = 2 * Math.PI * radius;

  let offsetAcc = 0;
  const total = data.reduce((a, b) => a + b.value, 0) || 1;

  return (
    <View style={styles.wrap}>
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <G origin={`${size/2}, ${size/2}`}>
          {data.map((d, i) => {
            const pct = d.value / total;
            const arc = Math.max(0, circumference * pct - gap);
            const dashArray = [arc, circumference];
            const dashOffset = circumference - offsetAcc - arc;
            offsetAcc += circumference * pct;
            return (
              <Circle
                key={i}
                cx={size/2}
                cy={size/2}
                r={radius}
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                stroke={['#4F46E5','#0F172A','#2E7D6B'][i % 3]}
                fill="transparent"
                strokeDasharray={dashArray.join(',')}
                strokeDashoffset={dashOffset}
              />
            );
          })}
        </G>
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
