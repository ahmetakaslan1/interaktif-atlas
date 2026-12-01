import { PhotoViewer } from './PhotoViewer';
import { spacePlates } from './spacePlates';
import { Linking, Text, View } from 'react-native';
import { exhibits } from './exhibits';
export function Exhibit({
  id,
  caption,
  height = 200,
}: {
  id: string;
  caption: string;
  height?: number;
}) {
  const item = exhibits[id] ?? spacePlates[id];
  if (!item) return null;
  return (
    <View
      style={{
        backgroundColor: '#10212b',
        borderRadius: 14,
        overflow: 'hidden',
      }}
    >
      <PhotoViewer
        key={id}
        image={item.image}
        caption={caption}
        height={height}
      />
      <View style={{ padding: 10, gap: 3 }}>
        <Text style={{ color: '#eff6f6' }}>{caption}</Text>
        <Text
          accessibilityRole="link"
          onPress={() => Linking.openURL(item.url)}
          style={{
            color: '#a5cbc9',
            fontSize: 12,
            textDecorationLine: 'underline',
          }}
        >
          {item.credit} · Görsel kaynağı
        </Text>
      </View>
    </View>
  );
}
