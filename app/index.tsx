import { router } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { modules } from '../src/core/modules/registry';
import { usePreferences } from '../src/core/ui/preferences';

const sections = [
  ['Dünya', 'maps', 'worldmap', 'world'],
  ['Gökyüzü', 'space'],
  ['Ölçek', 'scale'],
  ['Zaman', 'history', 'geology'],
  ['Doğa', 'wildlife', 'elements'],
  ['Benim', 'personal'],
];
export default function Home() {
  const colors = usePreferences();
  return (
    <ScrollView
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={{
        width: '100%',
        maxWidth: 900,
        alignSelf: 'center',
        paddingHorizontal: 20,
        paddingVertical: 28,
        gap: 24,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <Text
          accessibilityRole="header"
          style={{
            flexShrink: 1,
            fontSize: 34,
            letterSpacing: -1.3,
            fontWeight: '800',
            color: colors.ink,
          }}
        >
          Atlas
        </Text>
      </View>
      {sections.map(([title, ...ids]) => (
        <View key={title} style={{ gap: 10 }}>
          <Text
            accessibilityRole="header"
            style={{ color: colors.ink, fontSize: 20, fontWeight: '700' }}
          >
            {title}
          </Text>
          {modules
            .filter((m) => ids.includes(m.id))
            .map((m) => (
              <Pressable
                key={m.id}
                accessibilityRole="button"
                accessibilityLabel={m.title}
                disabled={m.status !== 'active'}
                onPress={() => router.push(m.route)}
                style={({ pressed }) => ({
                  borderRadius: 24,
                  overflow: 'hidden',
                  backgroundColor: colors.hero,
                  opacity: pressed ? 0.87 : 1,
                })}
              >
                {m.Cover && (
                  <View
                    style={{
                      height: 210,
                      backgroundColor: colors.heroArt,
                      padding: 12,
                    }}
                  >
                    <m.Cover />
                  </View>
                )}
                <View
                  style={{
                    padding: 23,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 16,
                  }}
                >
                  <View style={{ flex: 1, gap: 5 }}>
                    <Text
                      style={{
                        fontSize: 30,
                        fontWeight: '700',
                        color: colors.heroInk,
                        letterSpacing: -1,
                      }}
                    >
                      {m.title}
                    </Text>
                    <Text style={{ fontSize: 16, color: colors.heroMuted }}>
                      {m.description}
                    </Text>
                  </View>
                  {m.status === 'active' ? (
                    <Text
                      style={{
                        fontSize: 23,
                        color: colors.hero,
                        backgroundColor: colors.heroAccent,
                        borderRadius: 22,
                        width: 44,
                        lineHeight: 44,
                        textAlign: 'center',
                      }}
                    >
                      →
                    </Text>
                  ) : (
                    <Text
                      style={{ color: colors.heroDetail, fontWeight: '600' }}
                    >
                      Yakında
                    </Text>
                  )}
                </View>
              </Pressable>
            ))}
        </View>
      ))}
    </ScrollView>
  );
}
