type Tipo = 'hatch' | 'sedan' | 'suv' | 'picape' | 'van';

/** A ordem importa: "Hilux SW4" é SUV e "Corolla Cross" não é sedã. */
const MODELOS: [Tipo, RegExp][] = [
  ['suv', /\b(sw ?4|corolla cross|yaris cross|tracker|trailblazer|equinox|captiva|creta|tucson|ix ?35|santa fe|compass|renegade|commander|cherokee|wrangler|kicks|t ?cross|nivus|taos|tiguan|tera|pulse|fastback|duster|captur|kardian|boreal|hr ?v|wr ?v|zr ?v|cr ?v|rav ?4|tiggo \w+|tiggo|spin|ecosport|territory|bronco|pajero|outlander|asx|eclipse cross|sportage|sorento|seltos|vitara|jimny|aircross|basalt|2008|3008|song( plus| pro)?|yuan( plus| pro)?|haval|h6|x[1-7]|q[3578]|discovery|evoque|defender)\b/],
  ['picape', /\b(strada|toro|titano|saveiro|amarok|montana|s ?10|silverado|hilux|ranger|maverick|f ?\d{3,4}|frontier|oroch|l ?200|triton|rampage|ram|1500|2500|3500|bt ?50|courier|hoggar|shark|poer)\b/],
  ['van', /\b(fiorino|doblo|ducato|scudo|kangoo|master|trafic|partner|expert|boxer|berlingo|jumpy|jumper|kombi|sprinter|vito|transit|daily|hr|bongo|express|besta|topic)\b/],
  ['sedan', /\b(onix (plus|sedan)|hb ?20 ?s|prisma|cobalt|cruze|corolla|yaris sedan|etios sedan|civic|city|virtus|voyage|jetta|polo sedan|cronos|siena|grand siena|linea|logan|versa|sentra|ka sedan|ka plus|fusion|focus sedan|cerato|k3|elantra|azera|c3 sedan|c4 lounge|408|arrizo|king|seal|320i|a[346])\b/],
  ['hatch', /\b(onix|hb ?20|gol|polo|golf|fox|up|argo|mobi|uno|palio|punto|bravo|500e?|kwid|sandero|stepway|clio|ka|fiesta|focus|celta|corsa|agile|joy|yaris|etios|march|fit|city hatch|c3|208|207|206|dolphin( mini)?|picanto|i30|zoe|leaf)\b/],
];

/** Formato do carro pelo nome do modelo; `null` se o modelo não estiver na lista. */
export function reconhecerTipo(modelo?: string): Tipo | null {
  const nome = (modelo ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  return MODELOS.find(([, r]) => r.test(nome))?.[0] ?? null;
}

export const NOME_TIPO: Record<Tipo, string> = { hatch: 'hatch', sedan: 'sedã', suv: 'SUV', picape: 'picape', van: 'van' };

const FORMAS: Record<Tipo, { corpo: string; vidros: string[]; vinco: string }> = {
  hatch: {
    corpo: 'M16 72 C13 60 15 51 20 45 L36 25 C40 19 46 16 55 16 L112 16 C127 16 139 21 151 32 L163 42 L206 48 C220 50 227 58 227 68 V73 Q227 80 220 80 H23 Q17 80 16 72 Z',
    vidros: ['M40 43 L52 27 Q55 23 60 23 H89 V43 Z', 'M95 23 H111 C123 23 131 27 140 35 L149 43 H95 Z'],
    vinco: 'M92 46 V74 M30 56 H150',
  },
  sedan: {
    corpo: 'M12 72 C10 60 12 52 18 47 L52 41 L72 24 C77 19 83 17 91 17 H122 C136 17 147 22 158 32 L169 42 L208 48 C222 50 229 58 229 68 V73 Q229 80 222 80 H19 Q13 80 12 72 Z',
    vidros: ['M62 43 L78 28 Q82 24 88 24 H107 V43 Z', 'M113 24 H121 C132 24 140 28 148 35 L156 43 H113 Z'],
    vinco: 'M110 46 V74 M26 56 H155',
  },
  van: {
    corpo: 'M12 73 V20 Q12 9 24 9 H142 C156 9 165 15 173 27 L184 43 L214 50 C225 52 230 59 230 68 V73 Q230 80 223 80 H19 Q12 80 12 73 Z',
    vidros: ['M134 19 H143 C152 19 158 23 164 32 L171 43 H134 Z'],
    vinco: 'M78 17 V74 M128 17 V74 M22 56 H176',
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

/** Ilustração lateral do carro, na cor dele. O formato vem do nome do modelo; se não for reconhecido, usa um hatch. */
export function Carro({ modelo, cor, className = '', andando = false }: { modelo?: string; cor: string; className?: string; andando?: boolean }) {
  const f = FORMAS[reconhecerTipo(modelo) ?? 'hatch'];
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
