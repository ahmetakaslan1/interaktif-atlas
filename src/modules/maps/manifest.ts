import type { AppModule } from '../../core/modules/types';
import MapMenu from './MapMenu';

import { MapCover } from './MapCover';

export default {
  Cover: MapCover,
  id: 'maps',
  title: 'Haritalar',
  description: 'Türkiye’nin illerini harita üzerinde keşfet.',
  icon: '⌖',
  version: 1,
  route: '/maps',
  status: 'active',
  Screen: MapMenu,
} satisfies AppModule;
