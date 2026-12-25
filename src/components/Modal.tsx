import { useEffect, useRef, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface Props {
  aberto: boolean;
  titulo: string;
  onFechar: () => void;
  children: ReactNode;
  largura?: string;
  /** Janela pequena (confirmações): centralizada também no celular. */
  compacta?: boolean;
}

/** Janelas abertas, da mais antiga para a mais nova: só a de cima responde ao teclado. */
const pilha: symbol[] = [];
const FOCAVEIS = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled])';

export function Modal({ aberto, titulo, onFechar, children, largura = 'max-w-lg', compacta = false }: Props) {
  const painel = useRef<HTMLDivElement>(null);
  const fechar = useRef(onFechar);
  fechar.current = onFechar;
  const arraste = useRef<number | null>(null);

  useEffect(() => {
    if (!aberto) return;
    const id = Symbol();
    pilha.push(id);
    document.body.style.overflow = 'hidden';
    const antes = document.activeElement as HTMLElement | null;
    if (!painel.current?.contains(antes)) painel.current?.focus();

    const tecla = (e: KeyboardEvent) => {
      if (pilha[pilha.length - 1] !== id) return;
      if (e.key === 'Escape') return fechar.current();
      if (e.key !== 'Tab' || !painel.current) return;
      const itens = [...painel.current.querySelectorAll<HTMLElement>(FOCAVEIS)];
      const [primeiro, ultimo] = [itens[0], itens[itens.length - 1]];
      const fora = !painel.current.contains(document.activeElement) || document.activeElement === painel.current;
      if (e.shiftKey && (fora || document.activeElement === primeiro)) {
        e.preventDefault();
        ultimo?.focus();
      } else if (!e.shiftKey && (fora || document.activeElement === ultimo)) {
        e.preventDefault();
        primeiro?.focus();
      }
    };
    window.addEventListener('keydown', tecla);
    return () => {
      window.removeEventListener('keydown', tecla);
      pilha.splice(pilha.indexOf(id), 1);
      if (!pilha.length) document.body.style.overflow = '';
      if (antes?.isConnected) antes.focus({ preventScroll: true });
    };
  }, [aberto]);

  if (!aberto) return null;

  // No celular, a janela pode ser fechada arrastando o topo para baixo.
  const mover = (y: number) => {
    if (painel.current) painel.current.style.transform = y > 0 ? `translateY(${y}px)` : '';
  };
  const soltar = (e: PointerEvent) => {
    if (arraste.current === null) return;
    const desceu = e.clientY - arraste.current;
    arraste.current = null;
    if (painel.current) painel.current.style.transition = 'transform .2s ease-out';
    mover(0);
    if (desceu > 110) fechar.current();
  };

  // Renderiza direto no <body>: assim a janela fica sempre acima do menu e do botão flutuante.
  return createPortal(
    <div
      className={`fixed inset-0 z-[70] flex animate-aparecer justify-center bg-sicoob-noite/50 sm:items-center sm:p-4 ${compacta ? 'items-center p-4' : 'items-end'}`}
      onMouseDown={onFechar}
    >
      <div
        ref={painel}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
        className={`flex max-h-[94dvh] w-full flex-col overflow-hidden bg-white shadow-elevado outline-none !ring-0 sm:max-h-[90dvh] sm:animate-surgir sm:rounded-3xl ${
          compacta ? 'animate-surgir rounded-3xl' : 'animate-gaveta rounded-t-3xl'
        } ${largura}`}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div
          className={`relative flex shrink-0 items-center justify-between gap-3 px-5 pb-2 pt-4 sm:px-6 ${compacta ? '' : 'touch-none sm:touch-auto'}`}
          onPointerDown={(e) => {
            if (compacta || e.pointerType !== 'touch' || (e.target as HTMLElement).closest('button')) return;
            arraste.current = e.clientY;
            e.currentTarget.setPointerCapture(e.pointerId);
            if (painel.current) painel.current.style.transition = 'none';
          }}
          onPointerMove={(e) => arraste.current !== null && mover(e.clientY - arraste.current)}
          onPointerUp={soltar}
          onPointerCancel={soltar}
        >
          {!compacta && <span className="absolute left-1/2 top-2 h-1 w-10 -translate-x-1/2 rounded-full bg-nevoa-300 sm:hidden" />}
          <h2 className="font-display text-xl font-semibold text-sicoob-escuro">{titulo}</h2>
          <button onClick={onFechar} className="btn-icone -mr-2.5" aria-label="Fechar">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div
          className="flex-1 overflow-y-auto overscroll-contain px-5 pt-3 sm:px-6"
          style={{ '--pe': 'max(20px, calc(env(safe-area-inset-bottom, 0px) + 16px))', paddingBottom: 'var(--pe)' } as CSSProperties}
        >
          {children}
        </div>
      </div>
    </div>,
    document.body,
  );
}
