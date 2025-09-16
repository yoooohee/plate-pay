import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

type WalletCardProps = {
  title: string;
  owner: string;
  last4: string;
  gradient?: [string, string];
  rightLabel?: string;
};

export const WalletCard: React.FC<WalletCardProps> = ({
  title,
  owner,
  last4,
  gradient,
  rightLabel,
}) => {
  // Simple solid color; swap to linear-gradient if using 'react-native-linear-gradient'
  return (
    <View style={[styles.card, { backgroundColor: gradient?.[0] ?? '#0A1633' }]}>
      <View style={styles.row}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.owner}>{owner}</Text>
      </View>
      <View style={{ flex: 1 }} />
      <Text style={styles.masked}>****  ****  ****  {last4}</Text>
      <View style={[styles.row, { marginTop: 14 }]}>
        <Text style={styles.action}>별명 변경</Text>
        <Text style={styles.action}>{rightLabel ?? '계좌 삭제'}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    width: 280,
    height: 170,
    borderRadius: 18,
    padding: 16,
    marginHorizontal: 12,
    shadowColor: '#000',
    shadowOpacity: 0.16,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: { color: 'white', fontSize: 20, fontWeight: '700' },
  owner: { color: 'white', fontSize: 14, opacity: 0.9 },
  masked: { color: 'white', fontSize: 16, letterSpacing: 1.2, marginTop: 8 },
  action: { color: 'white', fontSize: 12, opacity: 0.9 },
});
