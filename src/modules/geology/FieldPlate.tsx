import Svg, { Path, Ellipse, G, Circle } from 'react-native-svg';
import { View, Text } from 'react-native';
const notes: Record<number, [string, string]> = {
  1: [
    'Stromatolit kesiti',
    'Mikroorganizmaların oluşturduğu ince tortul katmanlar. Fotosentez yapan mikroplar erken Dünya’da oksijen üretti.',
  ],
  2: [
    'Trilobit',
    'Baş kalkanı, bölütlü gövde ve kuyruk. Trilobitler Kambriyen denizlerindeki eklembacaklılar arasındaydı.',
  ],
  3: [
    'Üç parmaklı ayak izi',
    'Bir iz dizisi, hayvanın adım uzunluğu ve hareket yönü hakkında ipucu verir.',
  ],
  5: [
    'Taş yongası',
    'Taşın vurularak şekillendirilmesi keskin bir kenar bırakır. Taş alet kullanımı Homo sapiens’ten çok daha eskidir.',
  ],
};
export function FieldPlate({ event }: { event: number }) {
  const note = notes[event];
  if (!note) return null;
  return (
    <View
      style={{
        borderRadius: 16,
        backgroundColor: '#202e30',
        padding: 16,
        gap: 5,
      }}
    >
      <Svg width="100%" height={155} viewBox="0 0 320 145">
        {event === 1 &&
          Array.from({ length: 13 }, (_, i) => (
            <Path
              key={i}
              d={`M16 ${28 + i * 6}Q52 ${-2 + i * 6} 84 ${28 + i * 6}T160 ${28 + i * 6}T230 ${28 + i * 6}T304 ${28 + i * 6}`}
              stroke={['#90825e', '#d7bb8a', '#77785d'][i % 3]}
              strokeWidth={6.5}
              fill="none"
            />
          ))}
        {event === 2 && (
          <G transform="translate(160 70) rotate(-16)">
            <Ellipse rx={48} ry={67} fill="#bc9272" />
            {Array.from({ length: 11 }, (_, i) => (
              <Path
                key={i}
                d={`M${-45 + i * 1.3} ${-17 + i * 6}Q0 ${-42 + i * 7} ${45 - i * 1.3} ${-17 + i * 6}`}
                stroke="#735745"
                strokeWidth={3}
                fill="none"
              />
            ))}
            <Path
              d="M-48 -18Q-44 -72 0 -68Q42 -70 48 -18Q0 -39 -48 -18Z"
              fill="#dbb594"
            />
            <Ellipse cy={8} rx={10} ry={36} fill="#d2aa85" />
            <Circle cx={-24} cy={-39} r={5} fill="#493d36" />
            <Circle cx={24} cy={-39} r={5} fill="#493d36" />
          </G>
        )}
        {event === 3 &&
          [0, 1, 2, 3].map((i) => (
            <Path
              key={i}
              transform={`translate(${43 + i * 74} ${i % 2 ? 56 : 98}) rotate(64) scale(.7)`}
              d="M0 23Q-8 15 -10 8L-31 -18Q-31 -24 -24 -19L-6 -6L-4 -36Q0 -47 3 -34L6 -5L24 -22Q32 -25 27 -15L12 9Q8 24 0 23Z"
              fill="#d49d70"
            />
          ))}
        {event === 5 && (
          <G transform="translate(90 4)">
            <Path
              d="M12 108L38 55L115 5L139 24L133 72L70 131L34 137Z"
              fill="#ba9b82"
            />
            <Path d="M12 108L63 83L115 5L38 55Z" fill="#d7b99b" />
            <Path d="M63 83L139 24L133 72L70 131Z" fill="#866e60" />
            <Path d="M34 137L63 83L70 131Z" fill="#e1c6aa" />
          </G>
        )}
      </Svg>
      <Text style={{ color: '#f0c790', fontWeight: '700' }}>
        {note[0]} · Şematik çizim
      </Text>
      <Text style={{ color: 'white', lineHeight: 21 }}>{note[1]}</Text>
    </View>
  );
}
