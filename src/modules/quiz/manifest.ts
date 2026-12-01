import QuizScreen from './QuizScreen';
import type { AppModule } from '../../core/modules/types';

export default {
  parentId: 'maps',
  id: 'quiz',
  title: 'Quiz',
  description: 'İller hakkındaki bilgini sına.',
  icon: '?',
  version: 2,
  route: '/quiz',
  status: 'active',
  Screen: QuizScreen,
} satisfies AppModule;
