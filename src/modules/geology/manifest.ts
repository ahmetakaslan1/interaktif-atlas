import type { AppModule } from '../../core/modules/types';
import GeologyScreen from './GeologyScreen';
export default {
  id: 'geology',
  title: 'Jeolojik Takvim',
  description: 'Dünya tarihini bir takvim yılı içinde keşfet.',
  icon: '○',
  version: 3,
  route: '/geology',
  status: 'active',
  Screen: GeologyScreen,
} satisfies AppModule;
