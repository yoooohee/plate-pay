import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useResponsive } from '../../../shared/ui/responsive';

type Size = { width: number; height: number };
type Props = {
  title: string; owner: string; last4: string; gradient: string[]; size?: Size;
  onRename?: () => void; onDelete?: () => void;
};

const round = (n: number) => Math.max(0, Math.round(n || 0));

export const WalletCard: React.FC<Props> = ({
  title, owner, last4, gradient, size, onRename, onDelete,
}) => {
  const { fs, s, bp } = useResponsive();

  const fallbackW = bp === 'tablet' ? s(320) : s(280);
  const fallbackH = bp === 'tablet' ? s(200) : s(170);
  const width  = round(size?.width ?? fallbackW);
  const height = round(size?.height ?? fallbackH);

  const pad = round(s(16));
  const radius = round(s(20));

  const safeGradient = Array.isArray(gradient) && gradient.length ? gradient : ['#0F172A', '#111827'];

  return (
    <LinearGradient
      colors={safeGradient}
      start={{ x: 0.1, y: 0 }} end={{ x: 0.9, y: 1 }}
      style={[styles.card, { width, height, padding: pad, borderRadius: radius }]}
    >
      {/* 상단 */}
      <View style={styles.headerRow}>
        <Text style={[styles.title, { fontSize: round(fs(20)) }]} numberOfLines={1}>{title}</Text>
        <Text style={[styles.owner, { fontSize: round(fs(13)) }]} numberOfLines={1}>{owner}</Text>
      </View>

      {/* 카드번호 */}
      <View style={styles.numberWrap}>
        <Text style={[styles.dots, { fontSize: round(fs(16)), marginRight: 12 }]}>****</Text>
        <Text style={[styles.dots, { fontSize: round(fs(16)), marginRight: 12 }]}>****</Text>
        <Text style={[styles.dots, { fontSize: round(fs(16)), marginRight: 12 }]}>****</Text>
        <Text style={[styles.last4, { fontSize: round(fs(16)) }]}>{last4}</Text>
      </View>

      {/* 하단 버튼 */}
      <View style={styles.footerRow}>
        <Pressable style={[styles.footerBtn, styles.footerBtnLeft]} onPress={onRename} android_ripple={{ color: 'rgba(255,255,255,0.12)' }}>
          <Text style={[styles.footerText, { fontSize: round(fs(12)) }]}>별명 변경</Text>
        </Pressable>
        <Pressable style={styles.footerBtn} onPress={onDelete} android_ripple={{ color: 'rgba(255,255,255,0.12)' }}>
          <Text style={[styles.footerText, { fontSize: round(fs(12)) }]}>계좌 삭제</Text>
        </Pressable>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  card: { justifyContent: 'space-between', overflow: 'hidden' },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { color: 'white', fontWeight: '700', maxWidth: '70%' },
  owner: { color: 'white', opacity: 0.95, maxWidth: '28%', textAlign: 'right' },
  numberWrap: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  dots: { color: 'rgba(255,255,255,0.75)', fontWeight: '600', letterSpacing: 2 },
  last4: { color: 'rgba(255,255,255,0.95)', fontWeight: '700', letterSpacing: 2 },

  footerRow: { flexDirection: 'row', borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: 'rgba(255,255,255,0.28)' },
  footerBtn: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 10 },
  footerBtnLeft: { borderRightWidth: StyleSheet.hairlineWidth, borderRightColor: 'rgba(255,255,255,0.28)' },
  footerText: { color: 'white', fontWeight: '700' },
});
