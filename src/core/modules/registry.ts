import * as manifests from './manifests';
import type { AppModule } from './types';

export const modules: readonly AppModule[] = Object.values(manifests)
  .sort((first, second) => first.version - second.version);
