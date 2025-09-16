import React from 'react';
import { ScrollView, View, StyleSheet } from 'react-native';
import { WalletCard } from './WalletCard';

export const CardCarousel: React.FC = () => {
  const items = [
    { title: 'Vacation', owner: '윤경호', last4: '1121', gradient: ['#0A1633', '#111827'] as [string, string] },
    { title: 'Clothes', owner: '윤경호', last4: '3421', gradient: ['#2E7D6B', '#1F5F52'] as [string, string] },
    { title: 'Daily', owner: '윤경호', last4: '9012', gradient: ['#1F2A44', '#0B1226'] as [string, string] },
  ];

  return (
    <View style={{ height: 190 }}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={304}
        decelerationRate="fast"
        contentContainerStyle={styles.container}
      >
        {items.map((it, idx) => (
          <WalletCard key={idx} {...it} />
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 12,
  },
});
