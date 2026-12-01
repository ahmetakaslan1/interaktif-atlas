import { useEffect, useMemo, useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import zones from '../../data/worldTimeZones.json';
import countries from '../../data/countries.json';
import { Action } from '../../core/ui/Action';
import { usePreferences } from '../../core/ui/preferences';
import { WorldCanvas } from './WorldCanvas';
import { clockAt, worldLight } from './clock';
const cities = {
  '792': [39.93, 32.86],
  '840': [38.9, -77.04],
  '818': [30.04, 31.24],
  '826': [51.5, -0.12],
  '392': [35.69, 139.69],
  '276': [52.52, 13.4],
  '156': [39.9, 116.4],
  '036': [-33.87, 151.21],
  '076': [-23.55, -46.63],
  '250': [48.86, 2.35],
  '356': [28.61, 77.21],
  '124': [45.42, -75.7],
  '032': [-34.6, -58.38],
  '484': [19.43, -99.13],
  '710': [-25.75, 28.23],
  '554': [-41.29, 174.78],
} as Record<string, [number, number]>;
const zoneCities: Record<string, string> = {
  '036': 'Sidney',
  '076': 'São Paulo',
};
const timeZones = zones as Record<string,{zone:string;lat:number;lon:number}>;
const cards = countries.filter(c=>c.id in timeZones);
const quick = cards.filter(c=>c.zone);
const matching=(query:string)=>cards.filter(c=>c.name.toLocaleLowerCase('tr').includes(query.trim().toLocaleLowerCase('tr'))).slice(0,12);
function zoneLabel(card:typeof cards[number]){
 return zoneCities[card.id]??(card.zone?card.capital:timeZones[card.id].zone.split('/').at(-1)?.replace(/_/g,' '));
}
const storage = 'atlas.worldClock.reference';
export default function WorldScreen() {
  const c = usePreferences(),
    [now, time] = useState(() => new Date()),
    [id, pick] = useState('792'),
    [reference, setReference] = useState('792');
  const [choosing, choose] = useState(false),
    [moving, move] = useState(false),
    [loaded, load] = useState(false),
    [query, search] = useState(''),[baseQuery,searchBase]=useState('');
  const [quiz, ask] = useState(false),
    [guess, answer] = useState('');
  useEffect(() => {
    let live = true;
    AsyncStorage.getItem(storage)
      .then((value) => {
        if (live && cards.some((c) => c.id === value)) setReference(value!);
      })
      .catch(() => {})
      .finally(() => {
        if (live) load(true);
      });
    return () => {
      live = false;
    };
  }, []);
  useEffect(() => {
    const timer = setInterval(() => time(new Date()), 15000);
    return () => clearInterval(timer);
  }, []);
  function setBase(key: string) {
    setReference(key);
    choose(false);
    searchBase('');
    AsyncStorage.setItem(storage, key).catch(() => {});
  }
  function select(key: string) {
    if (cards.some((c) => c.id === key)) {
      pick(key);
      answer('');
      search('');
    }
  }
  const card = cards.find(c=>c.id===id)!,
    base = cards.find((c) => c.id === reference)!;
  function reading(card: typeof base) {
    const {zone,lat,lon}=timeZones[card.id];
    const [a,b]=cities[card.id]??[lat,lon];
    return clockAt(now,zone,a,b);
  }
  const here = reading(base),
    there = reading(card),
    minutes = there.offset - here.offset,
    abs = Math.abs(minutes),
    hours = Math.floor(abs / 60),
    remainder = abs % 60;
  const night = useMemo(() => worldLight(now), [now]);
  return (
    <ScrollView
      scrollEnabled={!moving}
      keyboardShouldPersistTaps="handled"
      style={{ backgroundColor: c.bg }}
      contentContainerStyle={{
        padding: 16,
        gap: 12,
        maxWidth: 1100,
        width: '100%',
        alignSelf: 'center',
      }}
    >
      <WorldCanvas id={id} onPick={select} onGesture={move} night={night} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
        <Text style={{ color: c.ink }}>☀ Gündüz</Text>
        <Text style={{ color: c.ink }}>◐ Koyu alan · Gece</Text>
      </View>
      <TextInput
        accessibilityLabel="Saat için ülke ara"
        placeholder="Saat için ülke ara"
        value={query}
        onChangeText={search}
        style={{
          color: c.ink,
          backgroundColor: c.card,
          padding: 12,
          borderRadius: 12,
        }}
      />
      <ScrollView horizontal keyboardShouldPersistTaps="handled">
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {(query.trim()?matching(query):quick)
            .map((p) => (
              <Action
                key={p.id}
                label={p.name}
                selected={p.id === id}
                onPress={() => select(p.id)}
              />
            ))}
        </View>
      </ScrollView>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {[
          { p: base, clock: here, title: 'Referans' },
          { p: card, clock: there, title: 'Seçilen ülke' },
        ].map(({ p, clock, title }) => (
          <View
            key={title}
            style={{
              flex: 1,
              minWidth: 135,
              padding: 13,
              borderRadius: 14,
              backgroundColor: clock.phase === 'Gündüz' ? '#554328' : '#1b2b50',
              gap: 4,
            }}
          >
            <Text style={{ color: '#dce6ef' }}>
              {title} · {zoneLabel(p)}
            </Text>
            <Text style={{ color: 'white', fontWeight: '700' }}>{p.name}</Text>
            <Text style={{ color: '#fff1ce', fontSize: 30, fontWeight: '800' }}>
              {clock.time}
            </Text>
            <Text style={{ color: 'white' }}>
              {clock.date} · {clock.phase}
            </Text>
          </View>
        ))}
      </View>
      <Text
        accessibilityLiveRegion="polite"
        style={{ color: c.ink, fontSize: 17, fontWeight: '700' }}
      >
        {minutes
          ? `${base.name} saatine göre ${[hours && hours + ' saat', remainder && remainder + ' dakika'].filter(Boolean).join(' ')} ${minutes > 0 ? 'ileri' : 'geri'}`
          : `${base.name} ile saat farkı yok`}
      </Text>
      <Action
        label="Referans ülkeyi değiştir"
        disabled={!loaded}
        selected={choosing}
        onPress={() => choose(!choosing)}
      />
      {choosing && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 5 }}>
          <TextInput accessibilityLabel="Referans ülkeyi ara" placeholder="Referans ülkeyi ara" value={baseQuery} onChangeText={searchBase} style={{width:'100%',color:c.ink,backgroundColor:c.card,padding:12,borderRadius:12}}/>
          {(baseQuery.trim()?matching(baseQuery):quick).map((p) => (
            <Action
              key={p.id}
              label={p.name + ' referans olsun'}
              selected={p.id === reference}
              onPress={() => setBase(p.id)}
            />
          ))}
        </View>
      )}
      <Action
        label="Başkent sorusu"
        selected={quiz}
        onPress={() => {
          ask(!quiz);
          answer('');
        }}
      />
      {quiz ? (
        <>
          <Text style={{ color: c.ink }}>Bu ülkenin başkenti hangisi?</Text>
          {[
            card,
            ...quick.filter(p=>p.capital&&p.capital!==card.capital).slice(0,2),
          ]
            .sort((a, b) => a.capital.localeCompare(b.capital))
            .map((p) => (
              <Action
                key={p.id}
                label={p.capital}
                onPress={() => answer(p.capital)}
              />
            ))}
          {!!guess && (
            <Text style={{ color: c.ink }}>
              {guess === card.capital
                ? 'Doğru!'
                : 'Doğru cevap · ' + card.capital}
            </Text>
          )}
        </>
      ) : (
        <Text style={{ color: c.ink }}>Başkent · {card.capital}</Text>
      )}
      <Text style={{ color: c.ink }}>
        Para birimi · {card.currency} · Dil · {card.languages}
      </Text>
    </ScrollView>
  );
}
