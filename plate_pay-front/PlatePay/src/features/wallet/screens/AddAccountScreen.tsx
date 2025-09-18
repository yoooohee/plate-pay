import React, { useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';

type AddAccountPayload = {
  title: string;
  owner: string;
  last4: string;
  gradient: string[];
};

type RouteParams = {
  onSubmit?: (acc: AddAccountPayload) => void;
  ownerName?: string;
};

const PRIMARY = '#0064FF';

// 3-6-6-3 포맷
function formatAccount(num: string) {
  const n = num.replace(/[^0-9]/g, '');
  const parts: string[] = [];
  if (n.length <= 3) return n;
  parts.push(n.slice(0, 3));
  if (n.length <= 9) return `${parts[0]}-${n.slice(3)}`;
  parts.push(n.slice(3, 9));
  if (n.length <= 15) return `${parts[0]}-${parts[1]}-${n.slice(9)}`;
  parts.push(n.slice(9, 15));
  return `${parts[0]}-${parts[1]}-${parts[2]}-${n.slice(15)}`;
}

export default function AddAccountScreen() {
  const nav = useNavigation<any>();
  const route = useRoute<any>();
  const { onSubmit, ownerName } = (route.params ?? {}) as RouteParams;

  const [alias, setAlias] = useState('');
  const [number, setNumber] = useState('');

  const numberRef = useRef<TextInput>(null);

  const aliasLen = alias.trim().length;
  const aliasValid = aliasLen > 0 && aliasLen <= 10;
  const numberFilled = number.trim().length > 0;

  // ✅ 실시간 활성화 기준
  const isActive = aliasValid && numberFilled;

  const handleCancel = () => nav.goBack();

  const handleSubmit = () => {
    if (!isActive) return;
    const last4 = number.slice(-4).padStart(4, '0');
    const payload: AddAccountPayload = {
      title: alias.trim(),
      owner: ownerName ?? '사용자',
      last4,
      gradient: ['#010813', '#050F1D', '#10213D', '#132A4E', '#1F4785'],
    };

    nav.navigate('VerifyAccount', {
      accountDisplay: `${payload.owner} ${formatAccount(number)}`,
      onVerified: () => {
        onSubmit?.(payload);
      },
    });
  };

  return (
    <View style={s.container}>
      {/* WalletScreen과 동일 규격 헤더 */}
      <View style={s.header}>
        <Pressable style={s.iconBtn} onPress={handleCancel} hitSlop={8}>
          <Text style={s.icon}>{'<'}</Text>
        </Pressable>
        <Text style={s.headerTitle}>계좌 등록</Text>
        <View style={s.iconBtn} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={s.body}>
          {/* 별명 */}
          <View style={s.field}>
            <View style={s.labelRow}>
              <Text style={s.label}>계좌 별명</Text>
              <Text
                style={[s.counter, aliasValid ? s.counterOk : s.counterBad]}
              >
                {aliasLen}/10
              </Text>
            </View>
            <TextInput
              value={alias}
              onChangeText={setAlias}
              placeholder="별명 입력"
              placeholderTextColor="#C7CBD1"
              style={[s.input]}
              maxLength={10}
              returnKeyType="next"
              onSubmitEditing={() => numberRef.current?.focus()}
              showSoftInputOnFocus
              autoCapitalize="none"
              autoCorrect={false}
            />
            {!aliasValid && aliasLen > 0 && (
              <Text style={s.error}>별명은 1~10자만 가능합니다.</Text>
            )}
          </View>

          {/* 계좌번호 */}
          <View style={[s.field, { marginTop: 18 }]}>
            <Text style={s.label}>계좌번호</Text>
            <TextInput
              ref={numberRef}
              value={number}
              onChangeText={t => setNumber(t.replace(/[^0-9]/g, ''))}
              placeholder="'-' 제외하고 입력"
              placeholderTextColor="#C7CBD1"
              keyboardType="number-pad"
              style={s.input}
              maxLength={20}
              returnKeyType="done"
              showSoftInputOnFocus
            />
            {!numberFilled && <Text style={s.helper}>숫자만 입력하세요.</Text>}
          </View>
        </View>

        {/* 하단 버튼 (실시간 활성화) */}
        <View style={s.footer}>
          <Pressable
            style={[s.btn, s.btnGray]}
            onPress={handleCancel}
            android_ripple={{ color: 'rgba(0,0,0,0.06)' }}
          >
            <Text style={s.btnGrayText}>취소</Text>
          </Pressable>
          <Pressable
            style={[s.btn, isActive ? s.btnPrimary : s.btnPrimaryDisabled]}
            disabled={!isActive}
            onPress={handleSubmit}
          >
            <Text style={s.btnPrimaryText}>
              등록
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },

  header: {
    height: 150,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#111' },
  iconBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
  },
  icon: { fontSize: 18, color: '#111' },

  body: {
    flex: 1,
    paddingHorizontal: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },

  field: { width: '100%' },

  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: { fontSize: 13, color: '#6B7280', marginBottom: 8, marginLeft: 12 },

  counter: { fontSize: 12, marginRight: 12 },
  counterOk: { color: '#6B7280' },
  counterBad: { color: '#EF4444', fontWeight: '600' },

  input: {
    height: 44,
    paddingHorizontal: 16,
    borderRadius: 22,
    backgroundColor: '#F3F4F6',
    color: '#111827',
    borderWidth: 0,
  },

  helper: { marginTop: 6, marginLeft: 12, fontSize: 12, color: '#9CA3AF' },
  error: {
    marginTop: 6,
    marginLeft: 12,
    fontSize: 12,
    color: '#EF4444',
    fontWeight: '600',
  },

  footer: {
    paddingHorizontal: 24,
    paddingTop: 10,
    paddingBottom: 24,
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'center',
  },
  btn: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnGray: { backgroundColor: '#E5E7EB' },
  btnGrayText: { color: '#111827', fontWeight: '700' },
  
  btnPrimary: { backgroundColor: PRIMARY },
  btnPrimaryDisabled: { backgroundColor: '#A5B4FC' },
  btnPrimaryText: { color: '#FFFFFF', fontWeight: '700' },
});
