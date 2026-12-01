import { ElementModel } from './ElementModel';
import { useState, useRef } from 'react';
import { ScrollView, Text, View, Pressable, Linking } from 'react-native';
import elements from '../../data/elements.json';
import { usePreferences } from '../../core/ui/preferences';
const examples: Record<string, string> = {
  H: 'Suyun yapısında bulunur. Amonyak üretiminde kullanılır.',
  He: 'Doğal gaz yataklarından elde edilir. Çok düşük sıcaklıklarda soğutucu olarak kullanılır.',
  Si: 'Kum ve silikat minerallerinde bulunur. Elektronik çiplerin temel malzemelerindendir.',
  Fe: 'Demir cevherlerinden elde edilir. Çeliğin ana bileşenidir.',
  Cu: 'Cevherlerde ve doğal metal hâlinde bulunur. Elektrik kablolarında kullanılır.',
  O: 'Havada ve suda bulunur. Tıbbi oksijen ve çelik üretiminde kullanılır.',
  C: 'Grafit, elmas ve organik bileşiklerde bulunur. Grafit elektrot yapımında kullanılır.',
};
export default function ElementsScreen() {
  const c = usePreferences(),
    [e, pick] = useState(elements[0]);
  const page = useRef<React.ComponentRef<typeof ScrollView>>(null),
    detailY = useRef(0);
  return (
    <ScrollView
      ref={page}
      style={{ backgroundColor: c.bg }}
      contentContainerStyle={{ padding: 14, gap: 10 }}
    >
      <Text style={{ color: c.ink }}>
        Tabloyu yana kaydır, bir elemente dokun.
      </Text>
      <ScrollView horizontal>
        <View style={{ width: 18 * 46, height: 10 * 48 }}>
          {elements.map((el) => (
            <Pressable
              key={el.n}
              accessibilityRole="button"
              accessibilityLabel={el.name}
              accessibilityState={{ selected: el === e }}
              onPress={() => {
                pick(el);
                page.current?.scrollTo({ y: detailY.current, animated: true });
              }}
              style={{
                position: 'absolute',
                left: (el.x - 1) * 46,
                top: (el.y - 1) * 48,
                width: 44,
                height: 46,
                borderRadius: 7,
                paddingLeft: 4,
                backgroundColor:
                  el === e ? '#a26534' : el.x > 12 ? '#245569' : '#345849',
              }}
            >
              <Text style={{ color: 'white', fontSize: 10 }}>{el.n}</Text>
              <Text style={{ color: 'white', fontWeight: '700' }}>{el.s}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
      <Text
        onLayout={(event) => {
          detailY.current = event.nativeEvent.layout.y;
        }}
        style={{ color: c.ink, fontSize: 24, fontWeight: '700' }}
      >
        {e.name} · {e.s}
      </Text>
      <Text style={{ color: c.ink }}>
        Atom numarası {e.n} · Atom kütlesi {e.m} u
      </Text>
      <ElementModel key={e.n} n={e.n} s={e.s} />
      {!!examples[e.s] && <Text style={{ color: c.ink }}>{examples[e.s]}</Text>}
      <Text
        accessibilityRole="link"
        style={{ color: c.ink, textDecorationLine: 'underline' }}
        onPress={() => Linking.openURL(e.source)}
      >
        Element hakkında
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={() => page.current?.scrollTo({ y: 0, animated: true })}
        style={{ padding: 14, backgroundColor: c.card, borderRadius: 10 }}
      >
        <Text style={{ color: c.ink }}>Periyodik tabloya dön</Text>
      </Pressable>
    </ScrollView>
  );
}
