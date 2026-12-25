import { useEffect, useState } from 'react';
import logo from '../assets/logo-sicoob-centro.png';

/** Tela de abertura: some assim que os dados chegam, sem tempo mínimo de espera. */
export function Splash({ pronto }: { pronto: boolean }) {
  const [demorando, setDemorando] = useState(false);
  const [fim, setFim] = useState(false);
  const saindo = pronto;

  useEffect(() => {
    const t = setTimeout(() => setDemorando(true), 2500);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!pronto) return;
    const t = setTimeout(() => setFim(true), 250);
    return () => clearTimeout(t);
  }, [pronto]);

  if (fim) return null;
  return (
    <div
      role="status"
      aria-label="Carregando as reservas"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-white px-6 transition-opacity duration-200 ${
        saindo ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {/* Desenho de fundo: triângulos sutis na geometria da marca */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full"
        style={{ maskImage: 'radial-gradient(circle at center, transparent 0 240px, #000 520px)', WebkitMaskImage: 'radial-gradient(circle at center, transparent 0 240px, #000 520px)' }}
        aria-hidden="true"
      >
        <defs>
          <pattern id="tri" width="56" height="48" patternUnits="userSpaceOnUse">
            <path d="M0 0 L28 48 L56 0 Z" fill="#003641" fillOpacity="0.035" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#tri)" />
      </svg>

      <div className={`relative flex flex-col items-center transition-transform duration-200 ${saindo ? 'scale-[1.04]' : ''}`}>
        <img src={logo} alt="Sicoob Centro" className="w-[min(300px,70vw)] animate-revelar" />
        <p className="mt-5 text-sm font-medium text-nevoa-600">Reserva de veículos</p>

        <div className="mt-8 w-[min(260px,64vw)] ">
          <div className="relative h-2 overflow-hidden rounded-full bg-nevoa-100">
            <div className="absolute inset-y-0 left-0 flex w-full origin-left animate-carregar">
              <span className="h-full flex-1 bg-sicoob-verde" />
              <span className="h-full flex-1 bg-sicoob-turquesa" />
              <span className="h-full flex-1 bg-sicoob-lima" />
            </div>
            <div className="faixa-estrada absolute inset-0 opacity-60" />
          </div>
          <p className="mt-3 text-center text-sm text-nevoa-600">
            {demorando ? 'Sincronizando reservas…' : 'Abrindo as reservas…'}
          </p>
        </div>
      </div>
    </div>
  );
}
