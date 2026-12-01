import { useState } from 'react';
import { View, Text, TextInput } from 'react-native';
import data from '../../data/trueSize.json';
import cards from '../../data/countries.json';
import { ShapeBoard } from './ShapeBoard';
import { Action } from '../../core/ui/Action';
import { usePreferences } from '../../core/ui/preferences';
const targets = [
  ['Avrupa', data.europe],
  ['Kuzey Amerika', data.america],
  ['Güney Amerika', data.southAmerica],
  ['Afrika', data.africa],
  ['Asya', data.asia],
  ['Okyanusya', data.oceania],
  ['Antarktika', data.antarctica],
  ['Dünya', data.world],
  ['Ay diski', null],
] as const;
export default function TrueSize({
  initialId = '792',
  onGesture,
}: {
  initialId?: string;
  onGesture?: (active: boolean) => void;
}) {
  const c = usePreferences(),
    [target, choose] = useState(0),
    [id, select] = useState(initialId),
    [query, search] = useState('');
  const shape = (data.silhouettes as Record<string, string>)[id],
    name = cards.find((p) => p.id === id)?.name;
  const region = targets[target][1];
  return (
    <View style={{ gap: 8 }}>
      <Text style={{ color: c.ink }}>
        {name} · Turuncu şekli karşılaştırmak istediğin yere sürükle.
      </Text>
      <TextInput
        accessibilityLabel="Taşınacak ülke"
        placeholder="Ülke ara"
        placeholderTextColor="#748680"
        value={query}
        onChangeText={search}
        style={{
          color: c.ink,
          backgroundColor: c.card,
          padding: 12,
          borderRadius: 12,
        }}
      />
      {!!query &&
        cards
          .filter(
            (p) =>
              p.name
                .toLocaleLowerCase('tr')
                .includes(query.toLocaleLowerCase('tr')) &&
              p.id in data.silhouettes,
          )
          .slice(0, 6)
          .map((p) => (
            <Action
              key={p.id}
              label={p.name}
              onPress={() => {
                select(p.id);
                search('');
              }}
            />
          ))}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 5 }}>
        {targets.map(([n], i) => (
          <Action
            key={n}
            label={n}
            selected={target === i}
            onPress={() => choose(i)}
          />
        ))}
      </View>
      <ShapeBoard
        key={target + id}
        onGesture={onGesture}
        shape={shape ?? ''}
        background={region?.path ?? ''}
        moon={!region}
        scale={region?.scale ?? (92 * 6371) / 1737.4}
      />
    </View>
  );
}
