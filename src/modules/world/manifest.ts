import type { AppModule } from '../../core/modules/types';
import WorldScreen from './WorldScreen';
export default {
  id: 'world',
  title: 'Dünya Saati ve Ülkeler',
  description: 'Gece ve gündüzü gör, ülkeleri tanı.',
  icon: '○',
  version: 3,
  route: '/world',
  status: 'active',
  Screen: WorldScreen,
} satisfies AppModule;
