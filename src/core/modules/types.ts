import type { ComponentType } from 'react';

type Manifest = {
  parentId?: string;
  Cover?: ComponentType;
  id: string;
  title: string;
  description: string;
  icon: string;
  version: 1 | 2 | 3;
  route: `/${string}`;
};

export type AppModule = Manifest & (
  | { status: 'active'; Screen: ComponentType }
  | { status: 'coming-soon' }
);
