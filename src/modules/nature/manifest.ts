import NatureScreen from './NatureScreen';
import type { AppModule } from '../../core/modules/types';

export default {
  parentId: 'maps',
  id: 'nature',
  title: 'Doğal Katmanlar',
  description: 'Dağları, gölleri ve nehirleri keşfet.',
  icon: '△',
  version: 3,
  route: '/nature',
  status: 'active',
  Screen: NatureScreen,
} satisfies AppModule;
