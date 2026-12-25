import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, CalendarDays, CalendarPlus, Car, Sparkles, type LucideIcon } from 'lucide-react';
import { useData } from '../lib/DataContext';
import { Carro } from './Carro';
import { Modal } from './Modal';

/** Troque a versão para mostrar o tutorial de novo, uma vez por pessoa, em uma próxima atualização. */
const VERSAO = '2026-12-foco-em-reservas';

const passos: { icone: LucideIcon; titulo: string; texto: string; destaque?: string }[] = [
  {
    icone: Sparkles,
    titulo: 'O app está de cara nova',
    texto: 'Agora ele é focado em reservar carros, e você não precisa mais informar KM. Suas reservas, veículos e motoristas continuam todos aqui.',
  },
  {
    icone: Car,
    titulo: 'Reserve em segundos',
    texto: 'Toque em "Reservar", escolha o dia e use "Manhã", "Tarde" ou "Dia todo". O app já mostra quais carros estão livres.',
  },
  {
    icone: CalendarPlus,
    titulo: 'Salve a reserva na sua agenda',
    texto: 'Depois de reservar, toque em "Outlook / Teams". O compromisso abre preenchido, é só salvar. Também funciona com o Google.',
    destaque: 'Outlook / Teams',
  },
  {
    icone: CalendarDays,
    titulo: 'Compare os carros na semana',
    texto: 'No Calendário, a visão "Semana" mostra os carros lado a lado. Para sair da conta ou rever este tutorial, vá em Motoristas.',
  },
];

const Ctx = createContext<() => void>(() => {});
/** Abre o tutorial de novidades de novo. */
export const useNovidades = () => useContext(Ctx);

export function NovidadesProvider({ children }: { children: ReactNode }) {
  const { backend, carregando, erro } = useData();
  const [aberto, setAberto] = useState(false);
  const [passo, setPasso] = useState(0);
  const { conta } = backend;

  // Abre sozinho só na primeira vez que a pessoa entra depois da atualização.
  useEffect(() => {
    if (carregando || erro || !conta || conta.viuNovidades(VERSAO)) return;
    setPasso(0);
    setAberto(true);
    conta.marcarNovidades(VERSAO).catch(() => {}); // sem internet: fica marcado neste aparelho
  }, [carregando, erro, conta]);

  const fechar = useCallback(() => setAberto(false), []);
  const abrir = useCallback(() => {
    setPasso(0);
    setAberto(true);
  }, []);

  const { icone: Icone, titulo, texto, destaque } = passos[passo];
  const ultimo = passo === passos.length - 1;

  return (
    <Ctx.Provider value={abrir}>
      {children}
      <Modal aberto={aberto} titulo="Novidades" onFechar={fechar} largura="max-w-md" compacta>
        <div className="flex h-36 flex-col items-center justify-center overflow-hidden rounded-2xl bg-sicoob-noite">
          {passo === 1 ? (
            <Carro key="carro" modelo="Onix" cor="#00AE9D" andando className="w-44 animate-chegar" />
          ) : (
            <Icone key={passo} className="h-14 w-14 animate-surgir text-sicoob-lima" strokeWidth={1.5} aria-hidden="true" />
          )}
          {destaque && <span className="mt-3 animate-surgir rounded-full bg-sicoob-lima px-4 py-1 text-sm font-semibold text-sicoob-noite" aria-hidden="true">{destaque}</span>}
        </div>
        <div className="min-h-[150px] pt-5" aria-live="polite">
          <h3 className="text-xl font-semibold text-sicoob-escuro">{titulo}</h3>
          <p className="mt-2 leading-relaxed text-nevoa-700">{texto}</p>
        </div>
        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="num text-sm text-nevoa-500">{passo + 1} de {passos.length}</p>
          <div className="flex gap-2">
            {passo > 0 ? (
              <button className="btn-secundario" onClick={() => setPasso(passo - 1)}><ArrowLeft className="h-4 w-4" /> Voltar</button>
            ) : (
              <button className="btn-secundario" onClick={fechar}>Pular</button>
            )}
            <button className="btn-primario" onClick={() => (ultimo ? fechar() : setPasso(passo + 1))}>
              {ultimo ? 'Começar a usar' : <>Próximo <ArrowRight className="h-4 w-4" /></>}
            </button>
          </div>
        </div>
      </Modal>
    </Ctx.Provider>
  );
}
