import { Text, View } from 'react-native';
import Svg, { Text as Label, Circle } from 'react-native-svg';
const months = [
  'Oca',
  'Şub',
  'Mar',
  'Nis',
  'May',
  'Haz',
  'Tem',
  'Ağu',
  'Eyl',
  'Eki',
  'Kas',
  'Ara',
];
export function EarthYear({ age }: { age: number }) {
  const days = Math.min(364, Math.floor((1 - age / 4540) * 365));

  return (
    <View
      style={{
        backgroundColor: '#112b34',
        padding: 14,
        borderRadius: 16,
        gap: 8,
      }}
    >
      <Text style={{ color: '#d5ebdf', fontSize: 18, fontWeight: '700' }}>
        Dünya’nın bir yılı
      </Text>
      <Svg width="100%" height={215} viewBox="0 0 340 212">
        {months.map((m, i) => {
          const length = new Date(Date.UTC(2001, i + 1, 0)).getUTCDate(),
            start = (Date.UTC(2001, i, 1) - Date.UTC(2001, 0, 1)) / 86400000;
          return (
            <LabelRow
              key={m}
              m={m}
              y={i * 17 + 6}
              start={start}
              length={length}
              days={days}
            />
          );
        })}
      </Svg>
      <Text style={{ color: '#eacc95' }}>
        Her nokta yaklaşık 12,4 milyon yıl. Altın halka seçtiğin olayın günü.
      </Text>
    </View>
  );
}
function LabelRow({
  m,
  y,
  start,
  length,
  days,
}: {
  m: string;
  y: number;
  start: number;
  length: number;
  days: number;
}) {
  return (
    <>
      <Label x={0} y={y + 5} fontSize={10} fill="#cfdfdc">
        {m}
      </Label>
      {Array.from({ length }, (_, i) => (
        <Circle
          key={i}
          cx={34 + i * 9.7}
          cy={y + 2}
          r={days === start + i ? 4.5 : 2.9}
          stroke={days === start + i ? '#ffd38e' : 'none'}
          fill={start + i <= days ? '#7ac9af' : '#38505a'}
        />
      ))}
    </>
  );
}
