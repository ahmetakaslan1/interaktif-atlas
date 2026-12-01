import { usePreferences } from '../../core/ui/preferences';
import Svg, { Path } from 'react-native-svg';
import paths from '../../data/paths.json';

export function MapCover() {
  const colors = usePreferences();
  return (
    <Svg width="100%" height="100%" viewBox="0 0 1060 510">
      {Object.entries(paths).map(([id, d]) => (
        <Path
          key={id}
          d={d}
          fill={
            Number(id) === 6
              ? colors.coverHighlight
              : colors.coverLand[Number(id) % 3]
          }
          stroke={colors.coverBorder}
          strokeWidth={1.4}
        />
      ))}
    </Svg>
  );
}
