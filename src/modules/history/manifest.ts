import HistoryScreen from './HistoryScreen';
import type { AppModule } from '../../core/modules/types';

export default {
  id: 'history',
  title: 'Tarih Atlası',
  description: 'Bir yıl seç, Anadolu’da aynı dönemde var olan devletleri ve beylikleri keşfet.',
  icon: '⌛',
  version: 2,
  route: '/history',
  status: 'active',
  Screen: HistoryScreen,
} satisfies AppModule;

