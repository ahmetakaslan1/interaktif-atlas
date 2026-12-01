import { useRef, useState } from 'react';
import { Text, View, ScrollView, Platform } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import * as Sharing from 'expo-sharing';
import { File, Paths } from 'expo-file-system';
import { Action } from '../../core/ui/Action';
import { usePreferences } from '../../core/ui/preferences';
import { pathFor, provinces, type Province } from '../maps/geography';
import { ToolMap } from '../maps/ToolMap';
import { ProvincePicker } from '../maps/ProvincePicker';

export default function TravelledScreen() {
  const p = usePreferences();
  const preview = useRef<Svg>(null);
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const toggle = (province: Province) => {
    if (p.ready) p.toggleVisit(province.plateCode);
  };
  const fill = (id: number) => (p.visited.includes(id) ? '#397b64' : '#c8d4ce');
  async function share() {
    setBusy(true);
    try {
      if (Platform.OS === 'web') {
        const shapes = provinces
          .map(
            (v) =>
              `<path d="${pathFor(v.plateCode)}" fill="${fill(v.plateCode)}" stroke="white"/>`,
          )
          .join('');
        const url = URL.createObjectURL(
          new Blob(
            [
              `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1060 510">${shapes}</svg>`,
            ],
            { type: 'image/svg+xml' },
          ),
        );
        const a = document.createElement('a');
        a.href = url;
        a.download = 'gezilen-iller.svg';
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      } else {
        if (!preview.current || !(await Sharing.isAvailableAsync()))
          throw Error();
        const image = await new Promise<string>((resolve) =>
          preview.current!.toDataURL(resolve),
        );
        const file = new File(Paths.cache, 'gezilen-iller.png');
        file.create({ overwrite: true });
        file.write(image, { encoding: 'base64' });
        await Sharing.shareAsync(file.uri, { mimeType: 'image/png' });
      }
    } catch {
      setNotice('Harita paylaşılamadı. Tekrar deneyin.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <View style={{ flex: 1, backgroundColor: p.bg }}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        style={{ maxHeight: '45%', flexGrow: 0 }}
        contentContainerStyle={{ padding: 12, gap: 8 }}
      >
        <Text style={{ color: p.ink, fontWeight: '700', fontSize: 20 }}>
          81 ilin {p.visited.length}’ini gezdim
        </Text>
        <Text style={{ color: p.ink }}>
          İşaretlemek veya işareti kaldırmak için il seçin.
        </Text>
        <ProvincePicker label="Gezdiğim ili bul" onPick={toggle} />
        <Action
          label={Platform.OS === 'web' ? 'Haritayı indir' : 'Haritayı paylaş'}
          disabled={busy || !p.ready}
          onPress={share}
        />
        {!!notice && <Text style={{ color: p.ink }}>{notice}</Text>}
      </ScrollView>
      <ToolMap highlighted={p.visited} filtered onPick={toggle} />
      {Platform.OS !== 'web' && (
        <View
          pointerEvents="none"
          style={{ position: 'absolute', left: -1100 }}
        >
          <Svg ref={preview} width={1060} height={510} viewBox="0 0 1060 510">
            {provinces.map((v) => (
              <Path
                key={v.plateCode}
                d={pathFor(v.plateCode)}
                fill={fill(v.plateCode)}
                stroke="white"
              />
            ))}
          </Svg>
        </View>
      )}
    </View>
  );
}
