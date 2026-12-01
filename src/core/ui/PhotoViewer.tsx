import { useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  Text,
  View,
  type ImageSourcePropType,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PhotoLens } from './PhotoLens';
import { Action } from './Action';
export function PhotoViewer({
  image,
  caption,
  height,
  onError,
}: {
  image: ImageSourcePropType;
  caption: string;
  height: number;
  onError?: () => void;
}) {
  const [open, setOpen] = useState(false),
    [heightAvailable, setHeight] = useState(420);
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={caption + ' · Görseli büyüt'}
        onPress={() => setOpen(true)}
      >
        <Image
          source={image}
          onError={onError}
          resizeMode="contain"
          style={{ width: '100%', height, backgroundColor: '#0c1820' }}
        />
        <Text
          style={{
            position: 'absolute',
            right: 9,
            bottom: 9,
            color: 'white',
            backgroundColor: '#10212b',
            padding: 7,
            borderRadius: 9,
          }}
        >
          Büyüt ↗
        </Text>
      </Pressable>
      <Modal
        visible={open}
        onRequestClose={() => setOpen(false)}
        animationType="fade"
        supportedOrientations={['portrait', 'landscape']}
      >
        <SafeAreaView
          style={{ flex: 1, backgroundColor: '#08151d', paddingHorizontal: 12 }}
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              paddingVertical: 6,
            }}
          >
            <Text
              accessibilityRole="header"
              style={{ color: 'white', flex: 1, fontSize: 17 }}
            >
              {caption}
            </Text>
            <Action label="Görseli kapat" onPress={() => setOpen(false)} />
          </View>
          <View
            style={{ flex: 1, justifyContent: 'center' }}
            onLayout={(e) => setHeight(e.nativeEvent.layout.height)}
          >
            {open && (
              <PhotoLens
                image={image}
                caption={caption}
                height={Math.max(80, heightAvailable - 58)}
              />
            )}
          </View>
        </SafeAreaView>
      </Modal>
    </>
  );
}
