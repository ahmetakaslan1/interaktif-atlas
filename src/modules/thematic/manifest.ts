import type { AppModule } from '../../core/modules/types';
import ThematicScreen from './ThematicScreen';
export default {
  parentId: 'maps',
  id: 'thematic',
  title: 'Veri Haritaları',
  description: 'Nüfus, rakım ve alanı karşılaştır.',
  icon: '○',
  version: 3,
  route: '/thematic',
  status: 'active',
  Screen: ThematicScreen,
} satisfies AppModule;
