import { Redirect, Stack, useLocalSearchParams } from 'expo-router';
import { modules } from '../src/core/modules/registry';

export default function ModuleRoute() {
  const params = useLocalSearchParams<{ module: string }>();
  const module = modules.find((item) => item.route === `/${params.module}`);
  if (module?.status !== 'active') return <Redirect href="/" />;
  return (
    <>
      <Stack.Screen options={{ title: module.title }} />
      <module.Screen />
    </>
  );
}
