import TravelledScreen from './TravelledScreen';
import type { AppModule } from '../../core/modules/types';

export default {
  parentId: 'maps',
  id: 'travelled',
  title: 'Gezdiğim İller',
  description: 'Ziyaret ettiğin illeri işaretle.',
  icon: '⚑',
  version: 2,
  route: '/travelled',
  status: 'active',
  Screen: TravelledScreen,
} satisfies AppModule;
