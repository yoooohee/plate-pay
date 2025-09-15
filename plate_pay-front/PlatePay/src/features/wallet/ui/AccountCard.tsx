import React from 'react';
import { View, Text, Pressable } from 'react-native';
import clsx from 'clsx';

type Props = {
  alias: string;
  owner: string;
  last4: string;
  onRename?: () => void;
  onDelete?: () => void;
  className?: string;
};

export default function AccountCard({ alias, owner, last4, onRename, onDelete, className }: Props) {
  return (
    <View
      className={clsx(
        'rounded-3xl p-5 justify-between',
        'bg-zinc-900/95', // 다크 그라데이션 느낌
        className
      )}
      style={{ height: 160 }}
    >
      <View className="flex-row justify-between">
        <Text className="text-white text-2xl font-semibold">{alias}</Text>
        <Text className="text-white/80">{owner}</Text>
      </View>

      <Text className="text-white/60 tracking-widest mt-2">{'****  ****  ****  '}{last4}</Text>

      <View className="flex-row justify-between mt-6">
        <Pressable onPress={onRename}>
          <Text className="text-white font-semibold">별명 변경</Text>
        </Pressable>
        <Pressable onPress={onDelete}>
          <Text className="text-white font-semibold">계좌 삭제</Text>
        </Pressable>
      </View>
    </View>
  );
}
