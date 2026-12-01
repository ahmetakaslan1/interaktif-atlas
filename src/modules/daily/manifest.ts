import type { AppModule } from '../../core/modules/types';
import DailyScreen from './DailyScreen';
export default {
  parentId: 'maps',
  id: 'daily',
  title: 'Günün İli',
  description: 'Altı tahminde bugünün gizli ilini bul.',
  icon: '○',
  version: 3,
  route: '/daily',
  status: 'active',
  Screen: DailyScreen,
} satisfies AppModule;
