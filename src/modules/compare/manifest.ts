import CompareScreen from './CompareScreen';
import type { AppModule } from '../../core/modules/types';

export default {
  parentId: 'maps',
  id: 'compare',
  title: 'İl Karşılaştırma',
  description: 'İlleri aynı ölçekte üst üste sürükle, alanlarını ve nüfuslarını karşılaştır.',
  icon: '⇄',
  version: 2,
  route: '/compare',
  status: 'active',
  Screen: CompareScreen,
} satisfies AppModule;
