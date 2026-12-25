/**
 * Identidade: paleta institucional Sicoob Centro (extraída da logo).
 * Tipografia: Sora (títulos, geométrica como os triângulos da marca),
 * IBM Plex Sans (texto) e IBM Plex Mono (só nas placas).
 */
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        sicoob: {
          escuro: '#003641', // verde-petróleo (texto "SICOOB")
          'escuro-2': '#0b4a56',
          noite: '#00262e', // fundo do menu lateral
          turquesa: '#00AE9D',
          'turquesa-claro': '#e0f5f3',
          verde: '#7DB61C',
          lima: '#C9D200',
          acao: '#007A6E', // ação principal: turquesa da marca escurecido para o texto branco ficar legível
          'acao-2': '#00665c',
          livre: '#466f0b', // texto "livre"
        },
        nevoa: {
          50: '#f4f7f7', // fundo da página (cinza com leve viés petróleo)
          100: '#e9efef',
          200: '#d7e0e1',
          300: '#b9c7c9',
          400: '#8a9ea1',
          500: '#61777b',
          600: '#4a5e62',
          700: '#33464a',
          800: '#22363a',
          900: '#14262a',
        },
        placa: { azul: '#003399' },
      },
      fontFamily: {
        display: ['Sora', 'system-ui', 'sans-serif'],
        sans: ['"IBM Plex Sans"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        cartao: '0 1px 2px rgba(0,38,46,.06), 0 4px 16px -8px rgba(0,38,46,.12)',
        elevado: '0 2px 4px rgba(0,38,46,.06), 0 16px 32px -12px rgba(0,38,46,.25)',
      },
      keyframes: {
        'subir': { from: { opacity: '0', transform: 'translateY(6px)' }, to: { opacity: '1' } },
        'surgir': { from: { opacity: '0', transform: 'scale(.97)' }, to: { opacity: '1' } },
        'revelar': { from: { clipPath: 'inset(0 100% 0 0)' }, to: { clipPath: 'inset(0 0 0 0)' } },
        'estrada': { from: { backgroundPosition: '0 0' }, to: { backgroundPosition: '48px 0' } },
        'pulsar': { '0%,100%': { opacity: '1' }, '50%': { opacity: '.35' } },
        'gaveta': { from: { transform: 'translateY(100%)' } },
        'chegar': { from: { transform: 'translateX(-130%)' }, '75%': { transform: 'translateX(3%)' }, to: { transform: 'none' } },
        'girar': { from: { transform: 'rotate(0)' }, to: { transform: 'rotate(720deg)' } },
        'frear': { from: { backgroundPosition: '0 0' }, to: { backgroundPosition: '-192px 0' } },
        'avancar': { from: { transform: 'translateX(36px)', opacity: '0' } },
        'recuar': { from: { transform: 'translateX(-36px)', opacity: '0' } },
        'encher': { from: { width: '0' } },
        'aparecer': { from: { opacity: '0' } },
        'carregar': { from: { transform: 'scaleX(0)' }, to: { transform: 'scaleX(1)' } },
      },
      animation: {
        subir: 'subir .35s ease-out backwards',
        surgir: 'surgir .2s ease-out backwards',
        revelar: 'revelar .5s cubic-bezier(.65,0,.35,1) backwards',
        estrada: 'estrada .6s linear infinite',
        pulsar: 'pulsar 1.6s ease-in-out infinite',
        gaveta: 'gaveta .28s cubic-bezier(.2,.7,.2,1) backwards',
        chegar: 'chegar .8s cubic-bezier(.2,.8,.3,1) backwards',
        girar: 'girar .8s cubic-bezier(.2,.8,.3,1)',
        frear: 'frear .8s cubic-bezier(.2,.8,.3,1)',
        avancar: 'avancar .22s cubic-bezier(.2,.8,.3,1)',
        recuar: 'recuar .22s cubic-bezier(.2,.8,.3,1)',
        encher: 'encher .6s cubic-bezier(.2,.8,.3,1)',
        aparecer: 'aparecer .25s ease-out backwards',
        carregar: 'carregar 1.2s cubic-bezier(.65,0,.35,1) both',
      },
    },
  },
  plugins: [],
};
