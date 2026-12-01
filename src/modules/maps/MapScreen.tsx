import { useMemo, useState } from 'react';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import * as Location from 'expo-location';
import {
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { Action } from '../../core/ui/Action';
import { usePreferences } from '../../core/ui/preferences';
import { DistancePanel } from './DistancePanel';
import { AtlasMap } from './AtlasMap';
import {
  distance,
  project,
  provinceAt,
  provinces,
  search,
  type Province,
} from './geography';

export const modes = {
  plain: 'Sade Harita',
  named: 'İsimli Harita',
  nearby: 'Yakın İller Haritası',
};
export function MapScreen() {
  const { mode } = useLocalSearchParams<{ mode: keyof typeof modes }>();
  const colors = usePreferences();
  const size = useWindowDimensions(),
    wide = size.width > size.height;
  const [query, setQuery] = useState('');
  const [selected, select] = useState<Province>();
  const [focus, setFocus] = useState<{ province: Province }>();
  const [count, setCount] = useState(5);
  const [measure, setMeasure] = useState(false);
  const [road, setRoad] = useState(false);
  const [ends, setEnds] = useState<Province[]>([]);
  const [detail, setDetail] = useState(false);
  const [locationStatus, setLocationStatus] = useState<
    'ready' | 'busy' | 'denied'
  >('ready');
  const [notice, setNotice] = useState('');
  const searching = query.trim().length > 0;
  const matches = useMemo(() => search(query), [query]);
  const nearest = useMemo(
    () =>
      new Map(
        mode === 'nearby' && selected
          ? provinces
              .filter((p) => p !== selected)
              .map((p) => [p.plateCode, distance(selected, p)] as const)
              .sort((a, b) => a[1] - b[1])
              .slice(0, count)
          : [],
      ),
    [mode, selected, count],
  );
  const ink = { color: colors.ink };
  function pick(p: Province, jump = false) {
    if (measure && ends.length === 2) return;
    select(p);
    setQuery('');
    setNotice('');
    if (jump && !measure) setFocus({ province: p });
    if (measure)
      setEnds((previous) =>
        previous.length === 1 && previous[0] !== p ? [previous[0], p] : [p],
      );
  }
  async function locate() {
    setLocationStatus('busy');
    setNotice('');
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (!permission.granted) {
        setLocationStatus('denied');
        setNotice('Konum izni verilmedi.');
        return;
      }
      const { coords } = await Location.getCurrentPositionAsync({});
      const p = provinceAt(project(coords.latitude, coords.longitude));
      if (p) pick(p, true);
      else setNotice('Konum il sınırları dışında.');
    } catch {
      setNotice('Konum alınamadı.');
    }
    setLocationStatus((status) => (status === 'denied' ? 'denied' : 'ready'));
  }
  const info = selected && (
    <View style={{ gap: 5 }}>
      <Text style={[ink, { fontSize: 19, fontWeight: '700' }]}>
        {String(selected.plateCode).padStart(2, '0')} · {selected.name}
      </Text>
      <Text style={ink}>
        {selected.region} · {selected.areaKm2?.toLocaleString('tr-TR')} km²
      </Text>
      <Text style={ink}>
        Nüfus ({selected.populationYear}) ·{' '}
        {selected.population.toLocaleString('tr-TR')}
      </Text>
      <Text style={ink}>Merkez rakımı · {selected.altitudeM + ' m'}</Text>
    </View>
  );
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.bg,
        flexDirection: wide ? 'row' : 'column',
      }}
    >
      <Stack.Screen options={{ title: modes[mode] ?? 'Harita' }} />
      <ScrollView
        stickyHeaderIndices={measure ? [0] : undefined}
        keyboardShouldPersistTaps="handled"
        style={
          wide
            ? { width: 255, flexGrow: 0 }
            : { maxHeight: size.height * 0.42, flexGrow: 0 }
        }
        contentContainerStyle={{ padding: 10, gap: 7 }}
      >
        {measure && (
          <View
            style={{
              backgroundColor: colors.bg,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingLeft: 8,
              zIndex: 1,
            }}
          >
            <Text
              accessibilityRole="header"
              style={[ink, { fontSize: 17, fontWeight: '700' }]}
            >
              Mesafe aracı
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Mesafe aracını kapat"
              onPress={() => {
                setMeasure(false);
                setEnds([]);
                setRoad(false);
                setQuery('');
                select(undefined);
              }}
              style={({ pressed }) => ({
                width: 48,
                height: 48,
                alignItems: 'center',
                justifyContent: 'center',
                opacity: pressed ? 0.65 : 1,
              })}
            >
              <Text
                style={[
                  ink,
                  {
                    width: 30,
                    height: 30,
                    lineHeight: 30,
                    borderRadius: 15,
                    overflow: 'hidden',
                    backgroundColor: colors.card,
                    textAlign: 'center',
                    fontSize: 22,
                  },
                ]}
              >
                ×
              </Text>
            </Pressable>
          </View>
        )}
        {(!measure || ends.length < 2) && (
          <TextInput
            value={query}
            onChangeText={setQuery}
            accessibilityLabel="İl adı veya plaka"
            placeholder="İl adı veya plaka"
            placeholderTextColor={colors.dark ? '#b4c7bd' : '#52665e'}
            style={[
              ink,
              { backgroundColor: colors.card, padding: 12, borderRadius: 10 },
            ]}
          />
        )}
        {matches.map((p) => (
          <Pressable
            key={p.plateCode}
            accessibilityRole="button"
            onPress={() => pick(p, true)}
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              padding: 12,
              borderRadius: 14,
              backgroundColor: pressed
                ? colors.dark
                  ? '#344b68'
                  : '#d4e5ff'
                : colors.dark
                  ? '#223548'
                  : '#e9f1fb',
            })}
          >
            <Text
              style={{
                color: colors.dark ? '#b8d6ff' : '#28508a',
                fontWeight: '700',
              }}
            >
              {String(p.plateCode).padStart(2, '0')}
            </Text>
            <View style={{ flex: 1 }}>
              <Text
                style={{ color: colors.ink, fontSize: 16, fontWeight: '700' }}
              >
                {p.name}
              </Text>
              <Text style={{ color: colors.ink, opacity: 0.8, fontSize: 13 }}>
                {p.region}
              </Text>
            </View>
            <Text style={{ color: colors.ink }}>›</Text>
          </Pressable>
        ))}
        {searching && !matches.length && (
          <Text style={ink}>Eşleşen il bulunamadı.</Text>
        )}
        {!measure && mode === 'nearby' && (
          <View style={{ gap: 5 }}>
            <Text style={ink}>Kuş uçuşuyla en yakın il sayısı</Text>
            <View style={{ flexDirection: 'row', gap: 4 }}>
              {[3, 5, 10].map((n) => (
                <Action
                  key={n}
                  label={String(n)}
                  selected={n === count}
                  onPress={() => setCount(n)}
                />
              ))}
            </View>
            <Action
              label="Bulunduğum il"
              disabled={locationStatus !== 'ready'}
              onPress={locate}
            />
          </View>
        )}
        {!!notice && <Text style={ink}>{notice}</Text>}
        {!measure && (
          <Action
            label="Mesafe aracı"
            onPress={() => {
              setFocus(undefined);
              setMeasure(true);
              setRoad(false);
              setEnds([]);
            }}
          />
        )}
        {measure && (
          <DistancePanel
            ends={ends}
            road={road}
            setRoad={setRoad}
            reset={() => {
              setEnds([]);
              setQuery('');
            }}
          />
        )}
        {!measure && !searching && info}
        {!measure && !searching && selected && (
          <View style={{ flexDirection: 'row', gap: 4 }}>
            <Action label="Detay" onPress={() => setDetail(true)} />
            <Action
              label={
                colors.favorites.includes(selected.plateCode)
                  ? '♥ Favoride'
                  : '♡ Favori'
              }
              disabled={!colors.ready}
              onPress={() => colors.toggle(selected.plateCode)}
            />
          </View>
        )}
      </ScrollView>
      <AtlasMap
        endpoints={measure ? ends : undefined}
        selected={measure || searching ? undefined : selected}
        searching={searching}
        focus={focus}
        named={mode === 'named'}
        distances={measure || searching ? new Map() : nearest}
        highlighted={
          searching
            ? matches.map((p) => p.plateCode)
            : measure
              ? []
              : [...nearest.keys()]
        }
        filtered={searching || (!measure && nearest.size > 0)}
        line={!road && ends.length === 2 ? [ends[0], ends[1]] : undefined}
        onPick={pick}
      />
      <Modal
        visible={detail}
        onRequestClose={() => setDetail(false)}
        animationType="slide"
      >
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            padding: 32,
            paddingTop: 64,
            gap: 15,
            backgroundColor: colors.bg,
          }}
        >
          <Action
            label="Ayarlar"
            onPress={() => {
              setDetail(false);
              router.push('/settings');
            }}
          />
          {info}
          <Text style={ink}>Telefon alan kodu · {selected?.phoneAreaCode}</Text>
          <Text style={ink}>
            Komşu iller ·{' '}
            {provinces
              .filter((p) => selected?.neighbors.includes(p.plateCode))
              .map((p) => p.name)
              .join(', ')}
          </Text>
          <Action label="Haritaya dön" onPress={() => setDetail(false)} />
        </ScrollView>
      </Modal>
    </View>
  );
}
