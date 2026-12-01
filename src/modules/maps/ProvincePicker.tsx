import { useState } from 'react';
import { TextInput, View, Text } from 'react-native';
import { usePreferences } from '../../core/ui/preferences';
import { Action } from '../../core/ui/Action';
import { search, type Province } from './geography';

export function ProvincePicker({
  label,
  onPick,
}: {
  label: string;
  onPick: (p: Province) => void;
}) {
  const colors = usePreferences();
  const [query, setQuery] = useState('');
  const results = search(query);
  return (
    <View style={{ gap: 5 }}>
      <TextInput
        accessibilityLabel={label}
        placeholder={label}
        value={query}
        onChangeText={setQuery}
        placeholderTextColor={colors.dark ? '#bfd1c8' : '#486058'}
        style={{
          backgroundColor: colors.card,
          color: colors.ink,
          padding: 12,
          borderRadius: 10,
        }}
      />
      {results.slice(0, 8).map((p) => (
        <Action
          key={p.plateCode}
          label={p.name}
          onPress={() => {
            setQuery('');
            onPick(p);
          }}
        />
      ))}
      {!!query.trim() && !results.length && (
        <Text style={{ color: colors.ink }}>Eşleşen il bulunamadı.</Text>
      )}
    </View>
  );
}
