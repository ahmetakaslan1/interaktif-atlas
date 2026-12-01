import type { AppModule } from '../../core/modules/types';
import ScaleScreen from './ScaleScreen';
export default {
  id: 'scale',
  title: 'Ölçek',
  description: 'Atomlardan galaksilere, denizlerden gezegenlere.',
  icon: '○',
  version: 3,
  route: '/scale',
  status: 'active',
  Screen: ScaleScreen,
} satisfies AppModule;
