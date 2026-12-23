type Tipo = 'hatch' | 'picape' | 'suv';

const PICAPES = /strada|toro|saveiro|montana|hilux|ranger|s10|frontier|amarok|oroch|l200|triton|rampage|maverick/i;
const SUVS = /tracker|creta|compass|renegade|kicks|t-?cross|nivus|pulse|fastback|duster|captur|hr-?v|wr-?v|corolla cross|tiggo|sw4|spin|commander|taos|ecosport/i;
const tipoDe = (modelo?: string): Tipo => (PICAPES.test(modelo ?? '') ? 'picape' : SUVS.test(modelo ?? '') ? 'suv' : 'hatch');

const FORMAS: Record<Tipo, { corpo: string; vidros: string[]; vinco: string }> = {
  hatch: {
    corpo: 'M16 72 C13 60 15 51 20 45 L36 25 C40 19 46 16 55 16 L112 16 C127 16 139 21 151 32 L163 42 L206 48 C220 50 227 58 227 68 V73 Q227 80 220 80 H23 Q17 80 16 72 Z',
    vidros: ['M40 43 L52 27 Q55 23 60 23 H89 V43 Z', 'M95 23 H111 C123 23 131 27 140 35 L149 43 H95 Z'],
    vinco: 'M92 46 V74 M30 56 H150',
  },
  picape: {
    corpo: 'M12 73 V46 Q12 41 17 41 H90 L98 23 Q101 16 109 16 H140 C152 16 161 21 169 32 L177 42 L212 48 C224 50 230 58 230 68 V73 Q230 80 223 80 H19 Q12 80 12 73 Z',
    vidros: ['M100 42 L107 27 Q109 23 113 23 H129 V42 Z', 'M135 23 H141 C149 23 156 27 161 34 L167 42 H135 Z'],
    vinco: 'M96 44 V74 M132 46 V74 M20 50 H90',
  },
  suv: {
    corpo: 'M14 73 L16 42 C17 24 24 12 42 12 H120 C135 12 147 18 157 30 L166 41 L208 47 C222 49 229 57 229 67 V73 Q229 80 222 80 H21 Q14 80 14 73 Z',
    vidros: ['M30 41 C31 27 36 19 46 19 H88 V41 Z', 'M94 19 H119 C131 19 140 24 148 33 L154 41 H94 Z'],
    vinco: 'M91 44 V74 M26 55 H156',
  },
};

/** Ilustração lateral do carro, na cor dele. O formato vem do modelo (hatch, picape ou SUV). */
export function Carro({ modelo, cor, className = '', andando = false }: { modelo?: string; cor: string; className?: string; andando?: boolean }) {
  const f = FORMAS[tipoDe(modelo)];
  return (
    <svg viewBox="0 0 240 102" className={className} aria-hidden="true">
      <ellipse cx="121" cy="97" rx="104" ry="4" fill="#14262a" opacity=".12" />
      <path d={f.corpo} fill={cor} />
      <path d={f.corpo} fill="url(#brilho-carro)" />
      <path d={f.vinco} stroke="#fff" strokeOpacity=".28" strokeWidth="1.5" fill="none" />
      {f.vidros.map((d) => <path key={d} d={d} fill="#dcebec" />)}
      <path d="M214 54 q10 2 12 9 h-10 z" fill="#fff6cf" />
      <path d="M15 52 h7 v9 h-8 z" fill="#d6455d" />
      {[58, 186].map((x) => (
        <g key={x}>
          <circle cx={x} cy="80" r="19.5" fill="#fff" fillOpacity=".0" />
          <circle cx={x} cy="80" r="17" fill="#1b2b2f" />
          <g className={andando ? 'animate-girar' : ''} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
            <circle cx={x} cy="80" r="9.5" fill="#d7e0e1" />
            <path d={`M${x} 71 V89 M${x - 9} 80 H${x + 9}`} stroke="#61777b" strokeWidth="2" />
          </g>
        </g>
      ))}
      <defs>
        <linearGradient id="brilho-carro" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".2" />
          <stop offset=".55" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".18" />
        </linearGradient>
      </defs>
    </svg>
  );
}
