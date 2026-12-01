import { PhotoViewer } from '../../core/ui/PhotoViewer';
import { BondDiagram } from './BondDiagram';
import { specimens } from './specimens';
import { useState } from 'react';
import { View, Text, Linking } from 'react-native';
import Svg, { Circle, G, Text as Label } from 'react-native-svg';
import art from '../../data/elementArt.json';
const compounds = [
  {
    symbols: ['H', 'O'],
    name: 'H₂O · Su',
    detail: 'Bir oksijen atomu iki hidrojen atomuyla bağ kurar.',
    source: 'https://pubchem.ncbi.nlm.nih.gov/compound/962',
  },
  {
    symbols: ['C', 'O'],
    name: 'CO₂ · Karbondioksit',
    detail: 'Karbon, iki oksijen atomuna çift bağlarla bağlanır.',
    source: 'https://pubchem.ncbi.nlm.nih.gov/compound/280',
  },
  {
    symbols: ['Na', 'Cl'],
    name: 'NaCl · Sofra tuzu',
    detail: 'Sodyum ve klorür iyonları üç boyutlu bir kristal örgü oluşturur.',
    source: 'https://pubchem.ncbi.nlm.nih.gov/compound/5234',
  },
  {
    symbols: ['Si', 'O'],
    name: 'SiO₂ · Silisyum dioksit',
    detail:
      'Kuvarsta silisyum ve oksijen atomları birbirine bağlı bir ağ oluşturur.',
    source: 'https://pubchem.ncbi.nlm.nih.gov/compound/24261',
  },
];
export function ElementModel({ n, s }: { n: number; s: string }) {
  const item = art[n - 1],
    [failed, error] = useState(false);
  return (
    <View
      style={{
        backgroundColor: '#122836',
        padding: 14,
        borderRadius: 16,
        gap: 7,
      }}
    >
      <Text style={{ color: '#bbe7d6', fontWeight: '700' }}>
        Elektron katmanları
      </Text>
      <Svg width="100%" height={210} viewBox="-105 -105 210 210">
        <Circle r={13} fill="#f6bc76" />
        <Label textAnchor="middle" y={4} fontSize={11} fontWeight="bold">
          {s}
        </Label>
        {item.shells.map((count, i) => {
          const r = 22 + ((i + 1) * 74) / item.shells.length;
          return (
            <G key={i}>
              <Circle r={r} fill="none" stroke="#497081" />
              {Array.from({ length: count }, (_, j) => {
                const angle = (j * Math.PI * 2) / count + i;
                return (
                  <Circle
                    key={j}
                    cx={r * Math.cos(angle)}
                    cy={r * Math.sin(angle)}
                    r={2.7}
                    fill="#8de3cc"
                  />
                );
              })}
            </G>
          );
        })}
      </Svg>
      <Text style={{ color: 'white' }}>
        İçten dışa elektron sayısı · {item.shells.join(' / ')}
      </Text>
      {compounds
        .filter((c) => c.symbols.includes(s))
        .map((c) => (
          <View key={c.name}>
            <BondDiagram formula={c.name.split(' ')[0]} />
            <Text
              accessibilityRole="link"
              style={{ color: '#c0e5ff', paddingVertical: 5 }}
              onPress={() => Linking.openURL(c.source)}
            >
              {c.name} · {c.detail} ↗
            </Text>
          </View>
        ))}
      {!!item.image && !failed && (
        <>
          <PhotoViewer
            caption={s + ' · Element görseli'}
            height={160}
            image={specimens[n] ?? { uri: item.image }}
            onError={() => error(true)}
          />
          <Text style={{ color: '#d2dfe8', fontSize: 12 }}>{item.credit}</Text>
        </>
      )}
    </View>
  );
}
