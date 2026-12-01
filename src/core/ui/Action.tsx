import { Pressable, Text } from 'react-native';
import { usePreferences } from './preferences';

export function Action({
  label,
  onPress,
  selected = false,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  selected?: boolean;
  disabled?: boolean;
}) {
  const colors = usePreferences();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={{
        paddingVertical: 10,
        paddingHorizontal: 13,
        borderRadius: 10,
        backgroundColor: selected ? colors.accent : colors.card,
        opacity: disabled ? 0.55 : 1,
      }}
    >
      <Text
        style={{
          color: selected ? colors.onAccent : colors.ink,
          fontWeight: '600',
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}
