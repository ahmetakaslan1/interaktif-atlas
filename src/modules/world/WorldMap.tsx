import { useState } from 'react';
import { Text, TextInput, ScrollView } from 'react-native';
import { WorldCanvas } from './WorldCanvas';

import cards from '../../data/countries.json';
import { Action } from '../../core/ui/Action';
import { TrueSizePanel } from './WorldSizePanel';
import { usePreferences } from '../../core/ui/preferences';
export default function WorldMap() {
  const c = usePreferences(),
    [id, pick] = useState('792'),
    [q, search] = useState(''),
    [moving, setMoving] = useState(false),
    [compare, toggle] = useState(false),
    [focus,setFocus]=useState<{lat:number;lon:number}>();
  const card = cards.find((p) => p.id === id)!;
  function select(key: string) {
    if (!cards.some((c) => c.id === key)) return;
    pick(key);
    search('');
    toggle(false);
  }
  return (
    <ScrollView
      scrollEnabled={!moving}
      keyboardShouldPersistTaps="handled"
      style={{ backgroundColor: c.bg }}
      contentContainerStyle={{
        padding: 16,
        gap: 10,
        maxWidth: 1000,
        width: '100%',
        alignSelf: 'center',
      }}
    >
      <TextInput
        placeholder="Ülke adı"
        accessibilityLabel="Ülke adı"
        value={q}
        onChangeText={search}
        style={{
          padding: 12,
          backgroundColor: c.card,
          color: c.ink,
          borderRadius: 12,
        }}
      />
      {!!q &&
        cards
          .filter((p) =>
            p.name.toLocaleLowerCase('tr').includes(q.toLocaleLowerCase('tr')),
          )
          .slice(0, 8)
          .map((p) => (
            <Action key={p.id} label={p.name} onPress={() => {select(p.id);setFocus({lat:p.center[0],lon:p.center[1]})}} />
          ))}
      <WorldCanvas id={id} focus={focus} onPick={select} onGesture={setMoving} />
      <Text style={{ color: c.ink, fontSize: 26, fontWeight: '800' }}>
        {card.flag} {card.name}
      </Text>
      <Text style={{ color: c.ink }}>
        Başkent · {card.capital} Alan · {card.area.toLocaleString('tr-TR')} km²
      </Text>
      <Text style={{ color: c.ink }}>
        Para birimi · {card.currency} Dil · {card.languages}
      </Text>
      <TrueSizePanel
        id={id}
        open={compare}
        onGesture={setMoving}
        toggle={() => toggle(!compare)}
      />
    </ScrollView>
  );
}
