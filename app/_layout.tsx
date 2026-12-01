import { Platform, View } from 'react-native';
import { Action } from '../src/core/ui/Action';
import { router, Stack, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NetworkIndicator } from '../src/core/network/NetworkIndicator';
import links from '../config/links.json';
import {
  PreferencesProvider,
  usePreferences,
} from '../src/core/ui/preferences';

function Navigation() {
  const pathname = usePathname();
  const p = usePreferences();
  return (
    <SafeAreaView
      edges={['top', 'left', 'right', 'bottom']}
      style={{ flex: 1, backgroundColor: p.bg }}
    >
      <StatusBar style={p.dark ? 'light' : 'dark'} />
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'flex-end',
          paddingHorizontal: 12,
          flexWrap: 'wrap',
          gap: 6,
        }}
      >
        <NetworkIndicator />
        {Platform.OS === 'web' && (
          <a
            href={links.androidDownloadPath}
            download
            style={{
              backgroundColor: p.accent,
              color: p.onAccent,
              fontWeight: '700',
              padding: '10px 12px',
              fontSize: 14,
              textDecoration: 'none',
              borderRadius: 10,
            }}
          >
            Android için indir
          </a>
        )}
        {pathname !== '/settings' && (
          <Action label="Ayarlar" onPress={() => router.push('/settings')} />
        )}
      </View>
      <Stack
        screenOptions={{
          headerBackButtonDisplayMode: 'minimal',
          headerTintColor: p.ink,
          contentStyle: { backgroundColor: p.bg },
          headerStyle: { backgroundColor: p.bg },
        }}
      >
        <Stack.Screen
          name="index"
          options={{ headerShown: false, title: 'Ana menü' }}
        />
      </Stack>
    </SafeAreaView>
  );
}
export default function Layout() {
  return (
    <PreferencesProvider>
      <Navigation />
    </PreferencesProvider>
  );
}
