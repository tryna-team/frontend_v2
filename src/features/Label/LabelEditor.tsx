import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import { Button } from '@/components/Button';
import CircleIcon from '@/components/Icon/Circle';
import CircleCheckIcon from '@/components/Icon/CircleCheck';
import DotLIcon from '@/components/Icon/DotL';
import { colors } from '@/theme/colors';
import LabelCard from './LabelCard';
import { LABEL_COLORS } from './labelColors';
import { labelTextStyles } from './labelTextStyles';

// # 상수 영역
const ICON_SIZE = 24;
const ICON_HIT_SLOP = 10;

// # 타입 영역
type LabelEditorProps = {
  name: string;
  color: string;
  placeholder: string;
  onChangeName: (name: string) => void;
  onChangeColor: (color: string) => void;
  onSave: () => void;
};

// # Main component
// Figma Home/Calendar Modifing·Add·Typing: 이름 입력 + 기본 색 고르기 + 저장 버튼
export default function LabelEditor({
  name,
  color,
  placeholder,
  onChangeName,
  onChangeColor,
  onSave,
}: LabelEditorProps) {
  return (
    // TODO: Android 키보드 대응 확인 (지금은 iOS만 padding으로 저장 버튼을 키보드 위로 올린다)
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.content}>
        {/* Figma Title: 색 원 + 이름 입력 */}
        <View style={styles.title}>
          <CircleCheckIcon size={ICON_SIZE} color={color} />
          <TextInput
            value={name}
            onChangeText={onChangeName}
            placeholder={placeholder}
            placeholderTextColor={colors.text.disable}
            style={[labelTextStyles.title1Emphasized, styles.input]}
            maxLength={100}
            returnKeyType="done"
            accessibilityLabel="캘린더 이름"
          />
        </View>

        {/* Figma Colors: 기본 색 줄 */}
        {/* TODO: Figma의 직접 고르기(Picker Button) 줄은 숨겼다. 라벨 API가 색을 6개 값(GREEN·BLUE·APRICOT·PINK·YELLOW·PURPLE)만
            받아 직접 고른 색을 저장할 수 없다. 서버가 hex 색을 받게 되면 Separator + 색 고르기 줄을 추가한다
            (iOS는 @expo/ui ColorPicker로 시스템 색 선택 창을 띄울 수 있고, 웹·Android는 따로 만들어야 한다) */}
        <LabelCard>
          <View style={styles.colors}>
            {LABEL_COLORS.map((preset) => {
              const selected = preset === color;

              return (
                <Pressable
                  key={preset}
                  onPress={() => onChangeColor(preset)}
                  hitSlop={ICON_HIT_SLOP}
                  accessibilityRole="radio"
                  accessibilityLabel={`색 ${preset}`}
                  accessibilityState={{ selected }}
                >
                  {/* 선택한 색은 icon/circle-dot (테두리 + 안쪽 원) */}
                  {/* TODO: 기존 Circle 아이콘(dot)을 써서 안쪽 원 지름이 12로 Figma(16)보다 작다. 아이콘 정리 시 맞춘다 */}
                  {selected ? (
                    <CircleIcon size={ICON_SIZE} color={preset} dot />
                  ) : (
                    <DotLIcon size={ICON_SIZE} color={preset} />
                  )}
                </Pressable>
              );
            })}
          </View>
        </LabelCard>
      </View>

      {/* Figma Footer: 오른쪽 아래 저장 버튼 */}
      <View style={styles.footer}>
        <Button variant="cta" icon="check" onPress={onSave} />
      </View>
    </KeyboardAvoidingView>
  );
}

// # 스타일 영역
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  // Figma: Toolbar 아래 28, 좌우 16
  content: {
    paddingTop: 28,
    paddingHorizontal: 16,
    gap: 32, // 이름 ~ 색 카드
  },
  title: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 16,
  },
  input: {
    flex: 1,
    minWidth: 0,
    padding: 0,
  },
  colors: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  footer: {
    marginTop: 'auto',
    alignItems: 'flex-end',
    paddingTop: 16,
    paddingHorizontal: 24,
    paddingBottom: 28,
  },
});
