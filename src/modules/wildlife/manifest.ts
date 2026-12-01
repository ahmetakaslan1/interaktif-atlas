import type { AppModule } from '../../core/modules/types';
import WildlifeScreen from './WildlifeScreen';
export default {
  id: 'wildlife',
  title: 'Canlı Atlası',
  description: 'İline göre kuş, memeli ve bitki gözlemlerini keşfet.',
  icon: '○',
  version: 3,
  route: '/wildlife',
  status: 'active',
  Screen: WildlifeScreen,
} satisfies AppModule;
