import Svg, { G, Line, Circle, Text as Label } from 'react-native-svg';
type Atom = [symbol: string, x: number, y: number];
export function BondDiagram({ formula }: { formula: string }) {
  let atoms: Atom[] = [],
    edges: number[][] = [];
  if (formula === 'H₂O') {
    atoms = [
      ['O', 140, 32],
      ['H', 92, 68],
      ['H', 188, 68],
    ];
    edges = [
      [0, 1],
      [0, 2],
    ];
  }
  if (formula === 'CO₂') {
    atoms = [
      ['O', 65, 50],
      ['C', 140, 50],
      ['O', 215, 50],
    ];
    edges = [
      [0, 1],
      [1, 2],
    ];
  }
  if (formula === 'NaCl') {
    atoms = Array.from({ length: 12 }, (_, i) => [
      (Math.floor(i / 6) + (i % 6)) % 2 ? 'Na⁺' : 'Cl⁻',
      50 + (i % 6) * 36,
      30 + Math.floor(i / 6) * 38,
    ]);
  }
  if (formula === 'SiO₂') {
    atoms = [
      ['Si', 143, 49],
      ['O', 85, 25],
      ['O', 202, 24],
      ['O', 106, 76],
      ['O', 180, 76],
    ];
    edges = [
      [0, 1],
      [0, 2],
      [0, 3],
      [0, 4],
    ];
  }
  return (
    <Svg width="100%" height={94} viewBox="0 0 280 100">
      {edges.map(([a, b]) => (
        <G key={b}>
          {(formula === 'CO₂' ? [-3, 3] : [0]).map((d) => (
            <Line
              key={d}
              x1={atoms[a][1]}
              x2={atoms[b][1]}
              y1={atoms[a][2] + d}
              y2={atoms[b][2] + d}
              stroke="#aec6cd"
              strokeWidth={2}
            />
          ))}
        </G>
      ))}
      {atoms.map(([s, x, y], i) => (
        <G key={i}>
          <Circle
            cx={x}
            cy={y}
            r={s === 'H' ? 10 : 15}
            fill={
              s === 'O'
                ? '#ea9287'
                : s === 'Cl⁻'
                  ? '#8ed3a9'
                  : s === 'H'
                    ? '#e2eef6'
                    : '#eec989'
            }
          />
          <Label
            x={x}
            y={y + 4}
            textAnchor="middle"
            fill="#20323a"
            fontWeight="bold"
            fontSize={12}
          >
            {s}
          </Label>
        </G>
      ))}
    </Svg>
  );
}
