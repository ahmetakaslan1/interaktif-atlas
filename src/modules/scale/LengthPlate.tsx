import Svg, {
  Circle,
  Ellipse,
  G,
  Line,
  Path,
  Rect,
  Text as Label,
} from 'react-native-svg';
const cyan = '#9fd9d5',
  gold = '#f6c581';
export function LengthPlate({ index, unit }: { index: number; unit: string }) {
  return (
    <Svg height={155} width="100%" viewBox="0 0 320 150">
      {index === 0 && (
        <G>
          {[45, 32, 20].map((r, i) => (
            <Circle
              key={r}
              cx={160}
              cy={56}
              r={r}
              fill={cyan}
              opacity={0.11 + i * 0.09}
            />
          ))}
          <Circle cx={160} cy={56} r={3} fill={gold} />
        </G>
      )}
      {index === 1 && (
        <G>
          {Array.from({ length: 22 }, (_, i) => {
            const x = 66 + i * 9,
              d = Math.sin((i * Math.PI) / 7) * 25;
            return (
              <G key={i}>
                <Line
                  x1={x}
                  x2={x}
                  y1={58 - d}
                  y2={58 + d}
                  stroke="#7e9bb4"
                  strokeWidth={2}
                />
                <Circle cx={x} cy={58 + d} r={4} fill={cyan} />
                <Circle cx={x} cy={58 - d} r={4} fill={gold} />
              </G>
            );
          })}
        </G>
      )}
      {index === 2 && (
        <G transform="translate(160 60) rotate(-14)">
          <Ellipse rx={68} ry={38} fill="#ac4059" />
          <Ellipse cy={-6} rx={62} ry={30} fill="#ef7d83" />
          <Ellipse cy={-6} rx={35} ry={14} fill="#ae405b" />
          <Ellipse cy={-4} rx={20} ry={6} fill="#ce5a68" />
        </G>
      )}
      {index === 3 && (
        <G transform="rotate(-14 160 55)">
          <Rect x={30} y={42} width={260} height={34} rx={12} fill="#ad8267" />
          {Array.from({ length: 17 }, (_, i) => (
            <Path
              key={i}
              d={`M${38 + i * 14} 43q24 12 0 31`}
              fill="none"
              stroke="#785d51"
            />
          ))}
        </G>
      )}
      {index === 4 && (
        <G>
          <Path
            d="M94 66L112 29L162 18L205 34L222 71L183 97L130 92Z"
            fill="#d6b68b"
          />
          <Path d="M94 66L148 52L162 18L112 29Z" fill="#edcd9c" />
          <Path d="M148 52L205 34L222 71L183 97Z" fill="#af906e" />
        </G>
      )}
      {index === 5 && (
        <G transform="translate(155 65)">
          <Ellipse cx={-13} cy={-20} rx={19} ry={24} fill="#bce8e1" />
          <Ellipse cx={10} cy={-18} rx={17} ry={22} fill="#abd7d8" />
          <Ellipse rx={39} ry={19} fill={gold} />
          {[-22, -7, 10].map((x) => (
            <Line
              key={x}
              x1={x}
              x2={x + 5}
              y1={-14}
              y2={15}
              stroke="#675543"
              strokeWidth={7}
            />
          ))}
          <Circle cx={39} cy={-3} r={12} fill="#584c40" />
        </G>
      )}
      {index === 6 && (
        <G transform="translate(160 10)">
          <Circle cy={9} r={9} fill={gold} />
          <Path
            d="M0 23V58M0 28L-20 51M0 28L20 48M0 57L-13 93M0 57L13 93"
            fill="none"
            stroke={cyan}
            strokeWidth={9}
            strokeLinecap="round"
          />
        </G>
      )}
      {index === 7 && (
        <Path
          d="M32 60Q68 30 131 43Q185 46 233 63Q251 66 270 62L285 46L285 62L300 64L276 72Q240 84 194 75L168 85L173 74Q65 87 32 66Z"
          fill="#7caabd"
        />
      )}
      {index === 8 && (
        <G>
          <Path
            d="M18 105L83 67L102 74L159 12L187 49L207 40L299 105Z"
            fill="#88989c"
          />
          <Path
            d="M125 49L159 12L187 49L170 38L162 45L156 33L144 48Z"
            fill="#eff4f4"
          />
        </G>
      )}
      {index > 12 && (
        <G>
          <Circle cx={62} cy={57} r={index === 13 ? 22 : 6} fill={gold} />
          <Line
            x1={89}
            y1={57}
            x2={250}
            y2={57}
            stroke={cyan}
            strokeDasharray="3 4"
          />
          <Circle cx={258} cy={57} r={6} fill={cyan} />
        </G>
      )}
      <Path d="M40 116v9m0 -4H280m0 -5v9" stroke={gold} fill="none" />
      <Label x={160} y={141} textAnchor="middle" fontSize={12} fill={gold}>
        {unit}
      </Label>
    </Svg>
  );
}
