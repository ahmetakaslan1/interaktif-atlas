import type { AppModule } from '../../core/modules/types';
import SpaceScreen from './SpaceScreen';
export default {
  id: 'space',
  title: 'Uzay Atlası',
  description: 'Dünya’dan Ay’a, gezegenlerden galaksilere doğru uzaklaş.',
  icon: '✦',
  version: 3,
  route: '/space',
  status: 'active',
  Screen: SpaceScreen,
} satisfies AppModule;
