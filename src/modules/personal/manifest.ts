import type { AppModule } from '../../core/modules/types';
import PersonalScreen from './PersonalScreen';
export default {
  id: 'personal',
  title: 'Benim Atlasım',
  description: 'Gezdiğin iller, favorilerin ve anıların.',
  icon: '○',
  version: 3,
  route: '/personal',
  status: 'active',
  Screen: PersonalScreen,
} satisfies AppModule;
