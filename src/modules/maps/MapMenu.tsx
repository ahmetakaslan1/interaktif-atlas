import { router } from 'expo-router';
import {
  ScrollView,
  Text,
  View,
  Pressable,
  useWindowDimensions,
} from 'react-native';
import * as toolManifests from '../../core/modules/mapToolManifests';
import { usePreferences } from '../../core/ui/preferences';
import { modes } from './MapScreen';

const tools = Object.values(toolManifests).sort(
  (a, b) => a.version - b.version,
);

const summaries = {
  plain: 'İl sınırlarını incele, dokunarak il kartını aç.',
  named: 'İl adlarını haritada gör, yakınlaşarak keşfet.',
  nearby: 'Bir merkeze en yakın illeri ve mesafelerini bul.',
};

export default function MapMenu() {
  const colors = usePreferences();
  const wide = useWindowDimensions().width >= 720;
  return (
    <ScrollView
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={{
        width: '100%',
        maxWidth: 940,
        alignSelf: 'center',
        padding: 20,
        gap: 16,
      }}
    >
      <Text
        accessibilityRole="header"
        style={{
          fontSize: 30,
          fontWeight: '800',
          letterSpacing: -1,
          color: colors.ink,
        }}
      >
        Harita seçimi
      </Text>
      <View style={{ flexDirection: wide ? 'row' : 'column', gap: 10 }}>
        {(Object.keys(modes) as (keyof typeof modes)[]).map((mode) => (
          <Pressable
            key={mode}
            accessibilityRole="button"
            onPress={() =>
              router.push({ pathname: '/atlas', params: { mode } })
            }
            style={({ pressed }) => ({
              flexGrow: 1,
              flexBasis: wide ? 0 : 'auto',
              borderRadius: 18,
              padding: 19,
              gap: 9,
              backgroundColor: pressed ? colors.heroPressed : colors.hero,
            })}
          >
            <Text style={{ color: colors.heroAccent, fontSize: 22 }}>
              {mode === 'plain' ? '◇' : mode === 'named' ? 'Aa' : '◎'}
            </Text>
            <Text
              style={{ fontSize: 20, fontWeight: '700', color: colors.heroInk }}
            >
              {modes[mode]}
            </Text>
            <Text
              style={{ fontSize: 15, lineHeight: 21, color: colors.heroMuted }}
            >
              {summaries[mode]}
            </Text>
          </Pressable>
        ))}
      </View>
      <Text
        accessibilityRole="header"
        style={{
          marginTop: 10,
          fontWeight: '700',
          fontSize: 21,
          color: colors.ink,
        }}
      >
        Harita araçları
      </Text>
      {tools.map((m) => (
        <Pressable
          key={m.id}
          accessibilityRole="button"
          disabled={m.status !== 'active'}
          accessibilityState={{ disabled: m.status !== 'active' }}
          onPress={() => router.push(m.route)}
          style={{
            backgroundColor: colors.card,
            borderRadius: 14,
            padding: 16,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <View style={{ flex: 1, gap: 4 }}>
            <Text
              style={{ color: colors.ink, fontSize: 17, fontWeight: '600' }}
            >
              {m.title}
            </Text>
            <Text style={{ color: colors.ink, opacity: 0.78 }}>
              {m.description}
            </Text>
          </View>
          <Text style={{ color: colors.ink }}>
            {m.status === 'active' ? '→' : 'Yakında'}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}
