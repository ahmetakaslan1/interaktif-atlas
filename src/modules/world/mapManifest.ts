import type { AppModule } from '../../core/modules/types';
import WorldMap from './WorldMap';
export default {
  id: 'worldmap',
  title: 'Dünya Haritası',
  description: 'Ülkeye dokun, kartını aç ve gerçek alanını karşılaştır.',
  icon: '◎',
  version: 3,
  route: '/worldmap',
  status: 'active',
  Screen: WorldMap,
} satisfies AppModule;
