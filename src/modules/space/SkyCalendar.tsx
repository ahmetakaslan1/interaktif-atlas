import React, { useMemo, useState, useRef } from 'react';
import { Text, TextInput, View, Share, Platform } from 'react-native';
import {
  Body,
  Observer,
  Horizon,
  Equator,
  MoonPhase,
  SearchRiseSet,
  SearchLocalSolarEclipse,
  SearchLunarEclipse,
} from 'astronomy-engine';
import Svg, { Circle, Rect, Text as Label } from 'react-native-svg';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { ProvincePicker } from '../maps/ProvincePicker';
import { provinces } from '../maps/geography';
import { Action } from '../../core/ui/Action';
const fmt = (d: Date) =>
  d.toLocaleString('tr-TR', {
    timeZone: 'Europe/Istanbul',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
const skyColors = [
  '#e3ae8b',
  '#f6e29a',
  '#f39080',
  '#e9bf9f',
  '#b3dbeb',
  '#88e6de',
  '#9eafff',
  '#fff4db',
];
const clockFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Istanbul',
  hourCycle: 'h23',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
});
function localInstant(date: string, time: string) {
  const target = Date.parse(date + 'T' + time + ':00Z');
  let instant = new Date(target);
  for (let i = 0; i < 2; i++) {
    const v = Object.fromEntries(
      clockFormat.formatToParts(instant).map((p) => [p.type, p.value]),
    );
    instant = new Date(
      +instant +
        target -
        Date.parse(
          v.year +
            '-' +
            v.month +
            '-' +
            v.day +
            'T' +
            v.hour +
            ':' +
            v.minute +
            ':00Z',
        ),
    );
  }
  const v = Object.fromEntries(
    clockFormat.formatToParts(instant).map((p) => [p.type, p.value]),
  );
  return v.hour + ':' + v.minute === time ? instant : null;
}
const bodies = [
  Body.Mercury,
  Body.Venus,
  Body.Mars,
  Body.Jupiter,
  Body.Saturn,
  Body.Uranus,
  Body.Neptune,
  Body.Moon,
];
const names = [
  'Merkür',
  'Venüs',
  'Mars',
  'Jüpiter',
  'Satürn',
  'Uranüs',
  'Neptün',
  'Ay',
];
export default function SkyCalendar() {
  const poster = useRef<Svg>(null);
  const [exportMessage, report] = useState('');
  async function exportPoster() {
    try {
      if (Platform.OS === 'web') {
        const svg = document
          .querySelector('#atlas-sky-poster svg')
          ?.cloneNode(true) as SVGElement | undefined;
        if (!svg) throw Error();
        svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
        svg.setAttribute('width', '720');
        svg.setAttribute('height', '765');
        const url = URL.createObjectURL(
          new Blob([new XMLSerializer().serializeToString(svg)], {
            type: 'image/svg+xml',
          }),
        );
        const link = document.createElement('a');
        link.href = url;
        link.download = 'atlas-gokyuzu-' + date + '.svg';
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      } else {
        if (!poster.current || !(await Sharing.isAvailableAsync()))
          throw Error();
        const png = await new Promise<string>((resolve) =>
          poster.current!.toDataURL(resolve, { width: 720, height: 765 }),
        );
        const file = new File(Paths.cache, 'atlas-gokyuzu-' + date + '.png');
        file.create({ overwrite: true });
        file.write(png, { encoding: 'base64' });
        await Sharing.shareAsync(file.uri, { mimeType: 'image/png' });
      }
      report('');
    } catch {
      report('Poster aktarılamadı. Tekrar deneyin.');
    }
  }
  const [city, select] = useState(() =>
      provinces.find((p) => p.plateCode === 6)!,
    ),
    [date, setDate] = useState(() =>
      new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Istanbul' }),
    ),
    [hour, setHour] = useState('21:00'),
    [eclipses, setEclipses] = useState('');
  const sky = useMemo(() => {
    const validatedDate = new Date(date + 'T12:00:00Z');
    if (
      !/^\d{4}-\d\d-\d\d$/.test(date) ||
      isNaN(+validatedDate) ||
      validatedDate.toISOString().slice(0, 10) !== date ||
      +date.slice(0, 4) < 1900 ||
      +date.slice(0, 4) > 2100 ||
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(hour)
    )
      return null;
    const midnight = localInstant(date, '00:00') ?? localInstant(date, '01:00'),
      time = localInstant(date, hour);
    if (!midnight || !time) return null;
    const obs = new Observer(
        city.centroid.lat,
        city.centroid.lon,
        city.altitudeM,
      ),
      phase = MoonPhase(time);
    const points = bodies
      .map((b, i) => {
        const eq = Equator(b, time, obs, true, true),
          h = Horizon(time, obs, eq.ra, eq.dec, 'normal');
        return { name: names[i], color: skyColors[i], ...h };
      })
      .filter((h) => h.altitude > 0);
    return {
      obs,
      time,
      phase: [
        'Yeni ay',
        'Büyüyen hilal',
        'İlk dördün',
        'Büyüyen şişkin ay',
        'Dolunay',
        'Küçülen şişkin ay',
        'Son dördün',
        'Küçülen hilal',
      ][Math.round(phase / 45) % 8],
      points,
      rise: SearchRiseSet(Body.Sun, obs, 1, midnight, 1),
      set: SearchRiseSet(Body.Sun, obs, -1, midnight, 1),
    };
  }, [date, city, hour]);
  const ink = { color: 'white' };
  return (
    <View
      style={{
        backgroundColor: '#202c47',
        padding: 15,
        gap: 9,
        borderRadius: 18,
      }}
    >
      <Text style={{ ...ink, fontSize: 21, fontWeight: '700' }}>
        Ay ve Güneş takvimi
      </Text>
      <ProvincePicker
        label="Gökyüzü için il seç"
        onPick={(p) => {
          select(p);
          setEclipses('');
        }}
      />
      <Text style={ink}>{city.name} · Türkiye yerel saati</Text>
      <TextInput
        accessibilityLabel="Gökyüzü tarihi"
        placeholder="YYYY-AA-GG"
        value={date}
        onChangeText={(v) => {
          setDate(v);
          setEclipses('');
        }}
        style={{
          color: 'white',
          backgroundColor: '#344564',
          padding: 12,
          borderRadius: 10,
        }}
      />
      <TextInput
        accessibilityLabel="Gökyüzü saati"
        placeholder="SS:DD"
        maxLength={5}
        value={hour}
        onChangeText={(v) => {
          setHour(v);
          setEclipses('');
        }}
        style={{
          color: 'white',
          backgroundColor: '#344564',
          padding: 12,
          borderRadius: 10,
        }}
      />
      {sky ? (
        <>
          <Text style={ink}>
            {sky.phase} · Gündoğumu{' '}
            {sky.rise ? fmt(sky.rise.date).split(' ').at(-1) : '—'} · Günbatımı{' '}
            {sky.set ? fmt(sky.set.date).split(' ').at(-1) : '—'}
          </Text>
          <View nativeID="atlas-sky-poster">
            <Svg ref={poster} width="100%" height={255} viewBox="0 0 240 255">
              <Rect width={240} height={255} fill="#14213b" />
              <Circle
                cx={120}
                cy={105}
                r={87}
                fill="#101c35"
                stroke="#667799"
              />
              {(
                [
                  [120, 14, 'K'],
                  [222, 110, 'D'],
                  [120, 205, 'G'],
                  [18, 110, 'B'],
                ] as const
              ).map(([x, y, t]) => (
                <Label
                  key={t}
                  x={x}
                  y={y}
                  textAnchor="middle"
                  fill="white"
                  fontSize={11}
                >
                  {t}
                </Label>
              ))}
              <Circle
                cx={120}
                cy={105}
                r={43.5}
                fill="none"
                stroke="#415475"
                strokeDasharray="2 4"
              />
              <Circle cx={120} cy={105} r={2} fill="#90a3c4" />
              {sky.points.map((h, i) => {
                const r = 87 * (1 - h.altitude / 90),
                  ang = (h.azimuth * Math.PI) / 180,
                  x = 120 + r * Math.sin(ang),
                  y = 105 - r * Math.cos(ang);
                return (
                  <React.Fragment key={h.name}>
                    <Circle
                      cx={x}
                      cy={y}
                      r={h.name === 'Ay' ? 5 : 4}
                      fill={h.color}
                    />
                    <Label x={x + 6} y={y - 4} fontSize={7} fill={h.color}>
                      {i + 1}
                    </Label>
                  </React.Fragment>
                );
              })}
              <Label x={120} y={216} textAnchor="middle" fill="white">
                {city.name} · {date}
              </Label>
              <Label
                x={120}
                y={250}
                textAnchor="middle"
                fontSize={7}
                fill="#f4f4ff"
              >
                {sky.points.map((h, i) => i + 1 + ' ' + h.name).join(' · ')}
              </Label>
              <Label x={120} y={238} textAnchor="middle" fill="#ffdfb9">
                {sky.phase} · {hour}
              </Label>
            </Svg>
          </View>
          <Text style={ink}>
            Dış çember ufuk, merkez tam tependir. K kuzey, D doğu, G güney, B
            batı. Noktalar seçtiğin il, tarih ve saate göre yer değiştirir.
          </Text>
          <Text style={{ ...ink, fontSize: 13 }}>
            Poster bu görünümü il, tarih, saat ve Ay evresiyle birlikte
            kaydeder.
          </Text>
          <Action label="Gökyüzü posterini aktar" onPress={exportPoster} />
          {!!exportMessage && <Text style={ink}>{exportMessage}</Text>}
          <Text style={ink}>
            Ufkun üstünde ·{' '}
            {sky.points.map((h) => h.name).join(', ') ||
              'Ay ve gezegenler ufkun altında'}
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {sky.points.map((h, i) => (
              <Text key={h.name} style={{ color: h.color }}>
                {i + 1} · {h.name} · {Math.round(h.altitude)}° yükseklik
              </Text>
            ))}
          </View>
          <Action
            label="Sonraki tutulmaları hesapla"
            onPress={() => {
              const solar = SearchLocalSolarEclipse(sky.time, sky.obs),
                moon = SearchLunarEclipse(sky.time);
              setEclipses(
                'Yerel Güneş tutulması · ' +
                  fmt(solar.peak.time.date) +
                  '\nDünya genelinde Ay tutulması · ' +
                  fmt(moon.peak.date),
              );
            }}
          />
          {!!eclipses && <Text style={ink}>{eclipses}</Text>}
          <Action
            label="Gökyüzü özetini paylaş"
            onPress={() =>
              Share.share({
                message: [
                  date,
                  city.name,
                  sky.phase,
                  sky.points.map((h) => h.name).join(', '),
                ].join(' · '),
              }).catch(() => {})
            }
          />
        </>
      ) : (
        <Text style={ink}>
          1900–2100 arasında geçerli bir tarih ve saat girin. Örnek 1998-05-24,
          21:00.
        </Text>
      )}
    </View>
  );
}
