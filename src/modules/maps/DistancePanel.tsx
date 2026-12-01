import roadDistances from '../../data/roadDistances.json';
import { endpointStyles } from './endpoints';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { useNetInfo } from '@react-native-community/netinfo';
import { Action } from '../../core/ui/Action';
import { usePreferences } from '../../core/ui/preferences';
import { distance, type Province } from './geography';

function RoadDistance({ from, to }: { from: Province; to: Province }) {
  const { ink } = usePreferences();
  const network = useNetInfo();
  const offline =
    network.isConnected === false || network.isInternetReachable === false;
  const [result, setResult] = useState<number | 'loading' | 'failed'>(
    'loading',
  );
  const [attempt, retry] = useState(0);
  useEffect(() => {
    if (offline) return;
    const controller = new AbortController();
    let active = true;
    const timer = setTimeout(() => controller.abort(), 12000);
    const coordinates = [from, to]
      .map((p) => `${p.centroid.lon},${p.centroid.lat}`)
      .join(';');
    async function load() {
      try {
        const response = await fetch(
          `https://router.project-osrm.org/route/v1/driving/${coordinates}?overview=false`,
          { signal: controller.signal },
        );
        if (!response.ok) throw Error();
        const data = await response.json();
        const metres = data.routes?.[0]?.distance;
        if (
          data.code !== 'Ok' ||
          typeof metres !== 'number' ||
          !Number.isFinite(metres) ||
          metres <= 0
        )
          throw Error();
        if (active) setResult(Math.round(metres / 1000));
      } catch {
        if (active) setResult('failed');
      } finally {
        clearTimeout(timer);
      }
    }
    void load();
    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [from, to, offline, attempt]);
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ color: ink }}>
        KGM cetveli · {roadDistances.km[from.plateCode - 1][to.plateCode - 1]}{' '}
        km
      </Text>
      <Text accessibilityLiveRegion="polite" style={{ color: ink }}>
        {offline
          ? 'Çevrimdışı · 2026 karayolu cetveli gösteriliyor.'
          : result === 'loading'
            ? 'Otomobil rotası aranıyor…'
            : result === 'failed'
              ? 'Karayolu rotası alınamadı.'
              : `Karayolu · yaklaşık ${result.toLocaleString('tr-TR')} km`}
      </Text>
      {!offline && result === 'failed' && (
        <Action
          label="Tekrar dene"
          onPress={() => {
            setResult('loading');
            retry((n) => n + 1);
          }}
        />
      )}
      {!offline && typeof result === 'number' && (
        <Text style={{ color: ink, fontSize: 12 }}>
          OSRM · © OpenStreetMap katkıcıları
        </Text>
      )}
    </View>
  );
}
export function DistancePanel({
  ends,
  road,
  setRoad,
  reset,
}: {
  ends: Province[];
  reset: () => void;
  road: boolean;
  setRoad: (value: boolean) => void;
}) {
  const { ink, card } = usePreferences();
  const [from, to] = ends;
  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
        <Action
          label="Kuş uçuşu"
          selected={!road}
          onPress={() => setRoad(false)}
        />
        <Action
          label="Karayolu"
          selected={road}
          onPress={() => setRoad(true)}
        />
      </View>
      <View
        style={{
          borderRadius: 14,
          padding: 12,
          backgroundColor: card,
          gap: 12,
        }}
      >
        {endpointStyles.map((style, i) => (
          <View
            key={style.letter}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}
          >
            <Text
              style={{
                color: 'white',
                backgroundColor: style.badge,
                borderRadius: 14,
                width: 28,
                lineHeight: 28,
                textAlign: 'center',
                fontWeight: '700',
              }}
            >
              {style.letter}
            </Text>
            <View>
              <Text style={{ color: ink, fontSize: 12 }}>{style.title}</Text>
              <Text style={{ color: ink, fontWeight: '600' }}>
                {ends[i]?.name ?? 'İl seçin'}
              </Text>
            </View>
          </View>
        ))}
      </View>
      {to &&
        (road ? (
          <RoadDistance
            key={from.plateCode + '-' + to.plateCode}
            from={from}
            to={to}
          />
        ) : (
          <Text style={{ color: ink }}>
            Kuş uçuşu · {Math.round(distance(from, to)).toLocaleString('tr-TR')}{' '}
            km
          </Text>
        ))}
      {!!ends.length && <Action label="Yeni ölçüm" onPress={reset} />}
    </View>
  );
}
