import type { AppModule } from '../../core/modules/types';
import ElementsScreen from './ElementsScreen';
export default {
  id: 'elements',
  title: 'Elementler ve Maddeler',
  description: 'Periyodik tabloyu keşfet.',
  icon: '○',
  version: 3,
  route: '/elements',
  status: 'active',
  Screen: ElementsScreen,
} satisfies AppModule;
