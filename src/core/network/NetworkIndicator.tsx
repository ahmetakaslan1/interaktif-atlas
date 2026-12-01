import { useNetInfo } from '@react-native-community/netinfo';
import { Text } from 'react-native';

export function NetworkIndicator() {
  const { isConnected, isInternetReachable } = useNetInfo();
  const offline = isConnected === false || isInternetReachable === false;
  const online = !offline && isConnected === true;
  return <Text accessibilityLiveRegion="polite" style={{
    textAlign: 'right', paddingHorizontal: 24, paddingVertical: 4,
    color: offline ? '#9b382e' : online ? '#276541' : '#56645c',
  }}>{offline ? '✗ Çevrimdışı' : online ? '✓ Çevrimiçi' : 'Bağlantı denetleniyor'}</Text>;
}
