import React, { useMemo, useRef } from 'react';
import {
  Dimensions,
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  View,
} from 'react-native';
import { WalletCard } from './WalletCard';
import { useResponsive } from '../../../shared/ui/responsive';

type Props = {
  onIndexChange?: (index: number) => void;
  onScrollStateChange?: (scrolling: boolean) => void; // 🔔 스크롤 상태 콜백
};

const round = (n: number) => Math.max(0, Math.round(n || 0));

export const CardCarousel: React.FC<Props> = ({ onIndexChange, onScrollStateChange }) => {
  const { s, bp } = useResponsive();

  const screenWidth = round(Dimensions.get('window').width) || 375;
  const baseW = bp === 'tablet' ? s(320) : s(280);
  const baseH = bp === 'tablet' ? s(200) : s(170);
  const baseG = s(16);

  const cardWidth  = round(baseW);
  const cardHeight = round(baseH);
  const gap        = round(baseG);

  const sidePadding = round((screenWidth - cardWidth) / 2);
  const stride      = round(cardWidth + gap);

  const items = useMemo(
    () => [
      { title: 'Vacation', owner: '윤경호', last4: '1121', gradient: ['#010813','#050F1D','#10213D','#132A4E','#1F4785'] },
      { title: 'Clothes',  owner: '윤경호', last4: '3421', gradient: ['#2E7D6B','#1F5F52'] },
      { title: 'Daily',    owner: '윤경호', last4: '9012', gradient: ['#1F2A44','#0B1226'] },
    ],
    []
  );

  const snapToOffsets = useMemo(
    () => items.map((_, i) => round(i * stride)),
    [items.length, stride]
  );

  // 보이는 아이템 기준 인덱스 추적
  const lastIndexRef = useRef(0);
  const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (!viewableItems?.length) return;
    const idx = typeof viewableItems[0].index === 'number' ? viewableItems[0].index : 0;
    if (idx !== lastIndexRef.current) {
      lastIndexRef.current = idx;
      onIndexChange?.(idx);
    }
  }).current;

  const viewabilityConfig = { itemVisiblePercentThreshold: 60 };

  // 🔔 스크롤 상태 신호
  const scrollingTimer = useRef<NodeJS.Timeout | null>(null);
  const markScrolling = (val: boolean) => {
    if (val) {
      if (scrollingTimer.current) { clearTimeout(scrollingTimer.current); scrollingTimer.current = null; }
      onScrollStateChange?.(true);
    } else {
      // 관성까지 끝나고 안정화되도록 약간의 딜레이
      if (scrollingTimer.current) clearTimeout(scrollingTimer.current);
      scrollingTimer.current = setTimeout(() => {
        onScrollStateChange?.(false);
      }, 120);
    }
  };

  const onScrollBeginDrag = () => markScrolling(true);
  const onMomentumScrollEnd = (_e: NativeSyntheticEvent<NativeScrollEvent>) => markScrolling(false);
  const onScrollEndDrag = () => markScrolling(false);

  return (
    <View style={{ height: cardHeight + round(s(10)) }}>
      <FlatList
        data={items}
        keyExtractor={(_, i) => String(i)}
        horizontal
        removeClippedSubviews={false}
        decelerationRate="fast"
        snapToAlignment="start"
        snapToOffsets={snapToOffsets}
        disableIntervalMomentum
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: sidePadding }}
        // 성능/측정 안정화
        initialNumToRender={3}
        maxToRenderPerBatch={3}
        windowSize={3}
        getItemLayout={(_, index) => {
          const length = stride;
          const offset = length * index;
          return { length, offset, index };
        }}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        // 🔔 스크롤 상태 콜백들
        onScrollBeginDrag={onScrollBeginDrag}
        onMomentumScrollEnd={onMomentumScrollEnd}
        onScrollEndDrag={onScrollEndDrag}
        renderItem={({ item, index }) => (
          <View style={{ marginRight: index === items.length - 1 ? 0 : gap }}>
            <WalletCard
              title={item.title}
              owner={item.owner}
              last4={item.last4}
              gradient={item.gradient}
              size={{ width: cardWidth, height: cardHeight }}
              onRename={() => console.log('[WalletCard] rename:', item.title)}
              onDelete={() => console.log('[WalletCard] delete:', item.title)}
            />
          </View>
        )}
      />
    </View>
  );
};
