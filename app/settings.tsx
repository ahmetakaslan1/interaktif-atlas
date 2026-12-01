import { useState } from 'react';
import { Stack } from 'expo-router';
import * as Linking from 'expo-linking';
import { Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { Action } from '../src/core/ui/Action';
import { usePreferences } from '../src/core/ui/preferences';
import { palettes, type PaletteId } from '../src/core/ui/palettes';

import links from '../config/links.json';

export default function Settings() {
  const p = usePreferences();
  const [linkError, setLinkError] = useState(false);
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: p.bg }}
      contentContainerStyle={{
        padding: 20,
        gap: 14,
        width: '100%',
        maxWidth: 650,
        alignSelf: 'center',
      }}
    >
      <Stack.Screen options={{ title: 'Ayarlar' }} />
      <Text
        accessibilityRole="header"
        style={{ color: p.ink, fontSize: 20, fontWeight: '700' }}
      >
        Görünüm modu
      </Text>
      {(['Sistem', 'Açık', 'Koyu'] as const).map((theme) => (
        <Action
          key={theme}
          label={theme}
          disabled={!p.ready}
          selected={p.theme === theme}
          onPress={() => p.setTheme(theme)}
        />
      ))}
      <Text
        accessibilityRole="header"
        style={{ color: p.ink, fontSize: 20, fontWeight: '700' }}
      >
        Renk paleti
      </Text>
      {(Object.keys(palettes) as PaletteId[]).map((id) => {
        const palette = palettes[id];
        const sample = palette[p.dark ? 'dark' : 'light'];
        const selected = p.palette === id;
        return (
          <Pressable
            key={id}
            accessibilityRole="radio"
            accessibilityLabel={palette.name}
            aria-checked={selected}
            accessibilityState={{ checked: selected, disabled: !p.ready }}
            disabled={!p.ready}
            onPress={() => p.setPalette(id)}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              minHeight: 56,
              borderRadius: 12,
              padding: 12,
              backgroundColor: p.card,
              borderWidth: 2,
              borderColor: selected ? p.accent : 'transparent',
            }}
          >
            <View
              style={{ flexDirection: 'row', gap: 3 }}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
            >
              {[sample.accent, sample.province, sample.bg].map((color) => (
                <View
                  key={color}
                  style={{
                    width: 15,
                    height: 23,
                    borderRadius: 5,
                    backgroundColor: color,
                    borderWidth: 1,
                    borderColor: sample.mapBorder,
                  }}
                />
              ))}
            </View>
            <Text
              style={{
                flex: 1,
                color: p.ink,
                fontWeight: selected ? '800' : '600',
              }}
            >
              {palette.name}
            </Text>
            {selected && (
              <Text style={{ color: p.ink }} accessibilityElementsHidden>
                ✓
              </Text>
            )}
          </Pressable>
        );
      })}
      <Text style={{ color: p.ink, marginTop: 12 }}>İl verileri · 2025</Text>
      <Text style={{ color: p.ink }}>Atlas · Çevrimdışı il atlası</Text>
      <Text style={{ color: p.ink }}>
        İl verileri: TurkiyeAPI. Sınırlar: geoBoundaries gbOpen, Türkiye ADM1
        (2021), CC BY-SA 2.0. Sınırlar SVG için sadeleştirilmiştir.
      </Text>
      {Platform.OS !== 'web' && (
        <>
          <Pressable
            accessibilityRole="link"
            onPress={() => {
              setLinkError(false);
              void Linking.openURL(links.websiteUrl).catch(() => setLinkError(true));
            }}
            style={{ backgroundColor: p.card, padding: 12, borderRadius: 10 }}
          >
            <Text style={{ color: p.ink, fontWeight: '700' }}>Atlas’ı web’de aç ↗</Text>
          </Pressable>
          {linkError && (
            <Text accessibilityLiveRegion="polite" style={{ color: p.ink }}>
              Atlas web adresi açılamadı.
            </Text>
          )}
        </>
      )}
    </ScrollView>
  );
}
