import type { ComponentProps } from 'react';
import { AtlasMap } from './AtlasMap';

export function ToolMap(props: Partial<ComponentProps<typeof AtlasMap>>) {
  return (
    <AtlasMap
      named={false}
      searching={false}
      filtered={false}
      highlighted={[]}
      distances={new Map()}
      onPick={() => {}}
      {...props}
    />
  );
}
