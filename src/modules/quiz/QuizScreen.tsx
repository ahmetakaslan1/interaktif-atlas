import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Action } from '../../core/ui/Action';
import { usePreferences } from '../../core/ui/preferences';
import { provinces } from '../maps/geography';
import { ToolMap } from '../maps/ToolMap';

const types = ['Haritada bul', 'Plakadan bul', 'Komşu sayısı'] as const;
type Kind = (typeof types)[number];
function question(kind: Kind, exclude = 0) {
  const pool = provinces.filter((p) => p.plateCode !== exclude);
  const target = pool[Math.floor(Math.random() * pool.length)];
  const answer =
    kind === 'Komşu sayısı' ? String(target.neighbors.length) : target.name;
  const alternatives = new Set([answer]);
  while (alternatives.size < 4) {
    const p = provinces[Math.floor(Math.random() * provinces.length)];
    alternatives.add(
      kind === 'Komşu sayısı' ? String(p.neighbors.length) : p.name,
    );
  }
  const options = [...alternatives].sort((a, b) =>
    a.localeCompare(b, 'tr', { numeric: true }),
  );
  return { target, answer, options, started: Date.now() };
}
export default function QuizScreen() {
  const prefs = usePreferences();
  const [kind, setKind] = useState<Kind>('Haritada bul');
  const [item, setItem] = useState(() => question(kind));
  const [picked, setPicked] = useState('');
  function next(value: Kind) {
    setKind(value);
    setPicked('');
    setItem(question(value, item.target.plateCode));
  }
  function answer(value: string, answeredAt: number) {
    if (picked || !prefs.ready) return;
    setPicked(value);
    prefs.recordAnswer(value === item.answer, answeredAt - item.started);
  }
  const title =
    kind === 'Haritada bul'
      ? item.target.name + ' ilini haritada bul.'
      : kind === 'Plakadan bul'
        ? String(item.target.plateCode).padStart(2, '0') +
          ' hangi ilin plakası?'
        : item.target.name + ' kaç il ile komşu?';
  return (
    <View style={{ flex: 1, backgroundColor: prefs.bg }}>
      <ScrollView
        style={
          kind === 'Haritada bul'
            ? { maxHeight: '50%', flexGrow: 0 }
            : undefined
        }
        contentContainerStyle={{ padding: 14, gap: 10 }}
      >
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
          {types.map((t) => (
            <Action
              key={t}
              label={t}
              selected={kind === t}
              onPress={() => next(t)}
            />
          ))}
        </View>
        <Text style={{ color: prefs.ink }}>
          Doğru · {prefs.quiz.correct}/{prefs.quiz.total}
          {prefs.quiz.bestMs !== null
            ? '    En hızlı doğru · ' +
              (prefs.quiz.bestMs / 1000).toFixed(1) +
              ' sn'
            : ''}
        </Text>
        <Text style={{ color: prefs.ink, fontSize: 20, fontWeight: '700' }}>
          {title}
        </Text>
        {kind !== 'Haritada bul' &&
          item.options.map((o) => (
            <Pressable
              key={o}
              accessibilityRole="button"
              disabled={!!picked || !prefs.ready}
              onPress={() => answer(o, Date.now())}
              style={{
                padding: 16,
                borderRadius: 14,
                backgroundColor:
                  picked && o === item.answer
                    ? '#176247'
                    : picked === o
                      ? '#883e40'
                      : prefs.card,
              }}
            >
              <Text
                style={{
                  color:
                    picked && (picked === o || o === item.answer)
                      ? 'white'
                      : prefs.ink,
                  fontSize: 17,
                  fontWeight: '600',
                }}
              >
                {picked && o === item.answer
                  ? '✓  '
                  : picked === o
                    ? '×  '
                    : ''}
                {o}
              </Text>
            </Pressable>
          ))}
      </ScrollView>
      {!!picked && (
        <View
          accessibilityLiveRegion="polite"
          style={{
            marginHorizontal: 12,
            marginVertical: 6,
            padding: 13,
            borderRadius: 16,
            gap: 5,
            backgroundColor: picked === item.answer ? '#154d3b' : '#652e39',
          }}
        >
          <Text style={{ color: 'white', fontSize: 22, fontWeight: '800' }}>
            {picked === item.answer ? 'Doğru!' : 'Yanlış cevap'}
          </Text>
          <Text style={{ color: 'white' }}>
            {picked === item.answer
              ? '✓ ' + item.answer
              : 'Seçimin: ' + picked + '   ·   Doğru cevap: ' + item.answer}
          </Text>
          <Action label="Sonraki soru" onPress={() => next(kind)} />
        </View>
      )}
      {kind === 'Haritada bul' && (
        <ToolMap
          selected={picked ? item.target : undefined}
          onPick={(p) => answer(p.name, Date.now())}
        />
      )}
    </View>
  );
}
