import { useState, useEffect } from 'react';
import { TextInput, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { usePreferences } from '../../core/ui/preferences';
import { Action } from '../../core/ui/Action';
import { provinces } from '../maps/geography';
export default function PersonalScreen() {
  const c = usePreferences(),
    [draft, set] = useState(''),
    [items, save] = useState<string[]>([]),
    [ready, loaded] = useState(false);
  useEffect(() => {
    AsyncStorage.getItem('atlas.memories')
      .then((v) => {
        if (v) {
          const a = JSON.parse(v);
          if (Array.isArray(a)) save(a.filter((x) => typeof x === 'string'));
        }
      })
      .catch(() => {})
      .finally(() => loaded(true));
  }, []);
  useEffect(() => {
    if (ready)
      AsyncStorage.setItem('atlas.memories', JSON.stringify(items)).catch(
        console.warn,
      );
  }, [ready, items]);
  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      style={{ backgroundColor: c.bg }}
      contentContainerStyle={{ padding: 16, gap: 12 }}
    >
      <Action
        label={'Gezdiğim iller · ' + c.visited.length}
        onPress={() => router.push('/travelled')}
      />
      <Text style={{ color: c.ink, fontSize: 20, fontWeight: '700' }}>
        Favori iller
      </Text>
      <Text style={{ color: c.ink }}>
        {provinces
          .filter((p) => c.favorites.includes(p.plateCode))
          .map((p) => p.name)
          .join(' · ') || 'Haritada kalbe dokunarak bir il ekleyebilirsin.'}
      </Text>
      <Text style={{ color: c.ink, fontSize: 20, fontWeight: '700' }}>
        Anı defteri
      </Text>
      <TextInput
        multiline
        accessibilityLabel="Anı yaz"
        placeholder="Anı yaz"
        value={draft}
        onChangeText={set}
        style={{
          color: c.ink,
          backgroundColor: c.card,
          padding: 12,
          minHeight: 65,
        }}
      />
      <Action
        label="Kaydet"
        disabled={!ready || !draft.trim()}
        onPress={() => {
          save((prev) => [draft.trim(), ...prev]);
          set('');
        }}
      />
      {items.map((t, i) => (
        <View
          key={i}
          style={{ backgroundColor: c.card, borderRadius: 12, padding: 12 }}
        >
          <Text style={{ color: c.ink }}>{t}</Text>
        </View>
      ))}
    </ScrollView>
  );
}
