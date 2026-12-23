import { useState, type FormEvent } from 'react';
import { Download, Loader2, Pencil, Plus, Power, RotateCcw, Trash2 } from 'lucide-react';
import { Modal } from '../components/Modal';
import { Carro, NOME_TIPO, reconhecerTipo } from '../components/Carro';
import { Placa } from '../components/Placa';
import { emUso } from '../components/StatusBadge';
import { useAgora } from '../lib/agora';
import { useConfirmar } from '../components/Confirmar';
import { mensagemErro, PlacaDuplicadaError } from '../lib/backend';
import { CORES_VEICULO } from '../lib/cores';
import { useData } from '../lib/DataContext';
import { nomeVeiculo } from '../lib/format';
import { useToast } from '../lib/toast';
import type { Veiculo } from '../lib/types';

export default function Veiculos() {
  const { backend, veiculos, reservas, recarregar, somenteLeitura, corDe } = useData();
  const toast = useToast();
  const confirmar = useConfirmar();
  const agora = useAgora();
  const [editando, setEditando] = useState<Veiculo | 'novo' | null>(null);
  const [mostrarInativos, setMostrarInativos] = useState(false);

  const [excluindo, setExcluindo] = useState<Veiculo | null>(null);

  const cadastrados = veiculos.filter((v) => !v.excluido_em);
  const lista = cadastrados.filter((v) => mostrarInativos || v.ativo);

  async function alternarAtivo(v: Veiculo) {
    if (v.ativo) {
      const futuras = reservas.filter((r) => r.veiculo_id === v.id && r.status === 'agendada' && new Date(r.fim) > new Date()).length;
      const aviso = futuras ? `\n\nAtenção: este veículo tem ${futuras} reserva(s) agendada(s), que continuarão valendo.` : '';
      const ok = await confirmar({
        titulo: 'Desativar veículo',
        mensagem: `Desativar ${nomeVeiculo(v)} (${v.placa})? O histórico é mantido e é possível reativar depois.${aviso}`,
        confirmar: 'Desativar',
        perigo: true,
      });
      if (!ok) return;
    }
    try {
      await backend.definirAtivo('veiculos', v.id, !v.ativo);
    } catch (e) {
      return toast('erro', mensagemErro(e));
    }
    toast('sucesso', v.ativo ? 'Veículo desativado.' : 'Veículo reativado.');
    recarregar();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="titulo-pagina">Veículos</h1>
        {!somenteLeitura && lista.length > 0 && <button className="btn-secundario" onClick={() => setEditando('novo')}><Plus className="h-4 w-4" /> Novo veículo</button>}
      </div>

      {lista.length === 0 ? (
        <div className="py-12 text-center">
          <p className="font-semibold text-sicoob-escuro">Nenhum veículo cadastrado</p>
          {!somenteLeitura && <button className="btn-primario mt-4" onClick={() => setEditando('novo')}><Plus className="h-4 w-4" /> Cadastrar veículo</button>}
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
          {lista.map((v) => {
            const ocupado = reservas.some((r) => r.veiculo_id === v.id && emUso(r, agora));
            const situacao = !v.ativo ? ['Inativo', 'text-nevoa-600'] : ocupado ? ['Em uso agora', 'text-sicoob-acao-2'] : ['Livre agora', 'text-sicoob-livre'];
            return (
              <li key={v.id} className="card flex flex-col p-5">
                <Carro modelo={v.modelo} cor={corDe(v.id)} className={`mx-auto w-full max-w-[230px] ${v.ativo ? '' : 'opacity-40 grayscale'}`} />
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-semibold text-sicoob-escuro">{nomeVeiculo(v)}</h2>
                  <Placa placa={v.placa} />
                </div>
                <p className="mt-1 text-sm text-nevoa-600">
                  <span className={`font-semibold ${situacao[1]}`}>{situacao[0]}</span>
                  {v.ano ? ` · ${v.ano}` : ''}
                </p>
                {!somenteLeitura && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button className="btn-secundario flex-1" onClick={() => setEditando(v)}><Pencil className="h-4 w-4" /> Editar</button>
                    <button className="btn-secundario flex-1" onClick={() => alternarAtivo(v)}>
                      {v.ativo ? <Power className="h-4 w-4" /> : <RotateCcw className="h-4 w-4" />} {v.ativo ? 'Desativar' : 'Reativar'}
                    </button>
                    <button className="btn-secundario flex-1 text-red-700" onClick={() => setExcluindo(v)}><Trash2 className="h-4 w-4" /> Excluir</button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {cadastrados.some((v) => !v.ativo) && (
        <label className="flex min-h-11 w-fit items-center gap-2.5 text-sm text-nevoa-700">
          <input type="checkbox" className="h-5 w-5 accent-sicoob-acao" checked={mostrarInativos} onChange={(e) => setMostrarInativos(e.target.checked)} /> Mostrar inativos
        </label>
      )}

      <Modal aberto={excluindo !== null} titulo="Certeza de excluir?" onFechar={() => setExcluindo(null)} largura="max-w-md">
        {excluindo && (
          <ExcluirVeiculo
            veiculo={excluindo}
            onExcluido={() => {
              setExcluindo(null);
              recarregar();
            }}
            onCancelar={() => setExcluindo(null)}
          />
        )}
      </Modal>

      <Modal aberto={editando !== null} titulo={editando === 'novo' ? 'Novo veículo' : 'Editar veículo'} onFechar={() => setEditando(null)}>
        {editando !== null && (
          <FormVeiculo
            veiculo={editando === 'novo' ? undefined : editando}
            corSugerida={CORES_VEICULO.find((c) => !veiculos.some((v) => v.cor === c)) ?? CORES_VEICULO[0]}
            onSalvo={() => {
              setEditando(null);
              recarregar();
            }}
            onCancelar={() => setEditando(null)}
          />
        )}
      </Modal>
    </div>
  );
}

function ExcluirVeiculo({ veiculo, onExcluido, onCancelar }: { veiculo: Veiculo; onExcluido: () => void; onCancelar: () => void }) {
  const { backend, reservas, corDe } = useData();
  const toast = useToast();
  const agora = useAgora();
  const [manter, setManter] = useState(true);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const dele = reservas.filter((r) => r.veiculo_id === veiculo.id);
  const futuras = dele.filter((r) => r.status === 'agendada' && new Date(r.fim) > agora).length;
  const n = (q: number) => `${q} ${q === 1 ? 'agenda' : 'agendas'}`;
  const apagar = dele.length === 0 || !manter;

  async function executar(acao: () => Promise<void>, aoFim: () => void) {
    setOcupado(true);
    setErro(null);
    try {
      await acao();
      aoFim();
    } catch (e) {
      setErro(mensagemErro(e));
    } finally {
      setOcupado(false);
    }
  }

  const excluir = () =>
    executar(
      () => (apagar ? backend.excluirVeiculoEReservas(veiculo.id, dele.length) : backend.excluirVeiculo(veiculo.id)),
      () => {
        toast('sucesso', dele.length === 0 ? 'Carro excluído.' : apagar ? `Carro e ${n(dele.length)} excluídos.` : 'Carro excluído. As agendas foram mantidas.');
        onExcluido();
      },
    );

  const opcoes = [
    {
      valor: true,
      titulo: 'Manter agendas',
      texto: `O carro sai da lista e não pode mais ser reservado. ${dele.length === 1 ? 'A agenda dele continua' : `As ${n(dele.length)} dele continuam`} no app.${
        futuras ? ` Atenção: ${futuras === 1 ? '1 ainda não terminou e continua valendo' : `${futuras} ainda não terminaram e continuam valendo`}.` : ''
      }`,
    },
    {
      valor: false,
      titulo: 'Excluir agendas',
      texto: `Apaga o carro e ${dele.length === 1 ? 'a agenda dele' : `as ${n(dele.length)} dele`}, inclusive o histórico. Não dá para desfazer.`,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <Carro modelo={veiculo.modelo} cor={corDe(veiculo.id)} className="w-24 shrink-0" />
        <div>
          <p className="font-semibold text-nevoa-900">{nomeVeiculo(veiculo)}</p>
          <Placa placa={veiculo.placa} tamanho="sm" />
        </div>
      </div>

      {dele.length === 0 ? (
        <p className="text-sm text-nevoa-700">Este carro não tem nenhuma agenda. Ele será apagado do cadastro.</p>
      ) : (
        <fieldset className="space-y-2">
          <legend className="rotulo">O que fazer com as agendas deste carro?</legend>
          {opcoes.map((o) => (
            <label
              key={o.titulo}
              className={`flex cursor-pointer gap-3 rounded-2xl border-2 p-4 transition-colors focus-within:ring-2 focus-within:ring-sicoob-acao focus-within:ring-offset-2 ${
                manter !== o.valor ? 'border-nevoa-200 hover:border-nevoa-300' : o.valor ? 'border-sicoob-acao bg-sicoob-turquesa-claro' : 'border-red-600 bg-red-50'
              }`}
            >
              <input type="radio" name="agendas" className={`mt-0.5 h-5 w-5 shrink-0 ${o.valor ? 'accent-sicoob-acao' : 'accent-red-600'}`} checked={manter === o.valor} onChange={() => setManter(o.valor)} />
              <span>
                <span className="block font-semibold text-nevoa-900">{o.titulo}</span>
                <span className="mt-0.5 block text-sm text-nevoa-700">{o.texto}</span>
              </span>
            </label>
          ))}
        </fieldset>
      )}

      {dele.length > 0 && apagar && (
        <button type="button" className="btn-secundario w-full" disabled={ocupado} onClick={() => executar(() => backend.exportarBackup(), () => toast('sucesso', 'Backup baixado.'))}>
          <Download className="h-4 w-4" /> Baixar um backup antes
        </button>
      )}
      {erro && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" className="btn-secundario" onClick={onCancelar}>Voltar</button>
        <button type="button" className="btn-perigo" disabled={ocupado} onClick={excluir}>
          {ocupado && <Loader2 className="h-4 w-4 animate-spin" />} {dele.length === 0 ? 'Excluir carro' : apagar ? `Excluir carro e ${n(dele.length)}` : 'Excluir e manter agendas'}
        </button>
      </div>
    </div>
  );
}

function FormVeiculo({ veiculo, corSugerida, onSalvo, onCancelar }: { veiculo?: Veiculo; corSugerida: string; onSalvo: () => void; onCancelar: () => void }) {
  const toast = useToast();
  const { backend, reservas } = useData();
  const [placa, setPlaca] = useState(veiculo?.placa ?? '');
  const [modelo, setModelo] = useState(veiculo?.modelo ?? '');
  const [marca, setMarca] = useState(veiculo?.marca ?? '');
  const [ano, setAno] = useState(veiculo?.ano ? String(veiculo.ano) : '');
  const [cor, setCor] = useState(veiculo?.cor ?? corSugerida);
  const tipo = reconhecerTipo(modelo);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  // Trocar a placa muda o carro em todas as reservas antigas dele.
  const trocouPlaca = veiculo && placa.trim().toUpperCase() !== veiculo.placa.toUpperCase() && reservas.some((r) => r.veiculo_id === veiculo.id);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setSalvando(true);
    setErro(null);
    const linha = {
      placa: placa.trim().toUpperCase(),
      modelo: modelo.trim(),
      marca: marca.trim() || null,
      ano: ano ? Number(ano) : null,
      cor,
    };
    try {
      await backend.salvarVeiculo(linha, veiculo?.id);
    } catch (err) {
      return setErro(err instanceof PlacaDuplicadaError ? err.message : `Não foi possível salvar: ${mensagemErro(err)}`);
    } finally {
      setSalvando(false);
    }
    toast('sucesso', veiculo ? 'Veículo atualizado.' : 'Veículo cadastrado.');
    onSalvo();
  }

  return (
    <form onSubmit={enviar} className="space-y-4">
      <div className="rounded-2xl bg-nevoa-50 p-4 text-center">
        <Carro modelo={modelo} cor={cor} className="mx-auto w-44" />
        <p className="mt-2 text-sm text-nevoa-600" aria-live="polite">
          {!modelo.trim() ? 'O desenho muda conforme o modelo.' : tipo ? `Reconhecido como ${NOME_TIPO[tipo]}.` : 'Modelo não reconhecido: usamos um desenho comum.'}
        </p>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="rotulo" htmlFor="placa">Placa *</label>
          <input id="placa" className="campo uppercase" required maxLength={8} placeholder="ABC1D23" value={placa} onChange={(e) => setPlaca(e.target.value)} />
        </div>
        <div>
          <label className="rotulo" htmlFor="ano">Ano</label>
          <input id="ano" type="number" className="campo" min={1950} max={2100} value={ano} onChange={(e) => setAno(e.target.value)} />
        </div>
        <div>
          <label className="rotulo" htmlFor="marca">Marca</label>
          <input id="marca" className="campo" placeholder="Ex.: Fiat" value={marca} onChange={(e) => setMarca(e.target.value)} />
        </div>
        <div>
          <label className="rotulo" htmlFor="modelo">Modelo *</label>
          <input id="modelo" className="campo" required placeholder="Ex.: Strada" value={modelo} onChange={(e) => setModelo(e.target.value)} />
        </div>
      </div>
      {trocouPlaca && (
        <p className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">
          As reservas antigas deste veículo vão aparecer com a nova placa. Se o carro foi trocado por outro, volte, exclua este mantendo as agendas e cadastre o novo.
        </p>
      )}
      <div>
        <span className="rotulo">Cor no app</span>
        <div className="flex flex-wrap gap-1">
          {[...new Set([...CORES_VEICULO, ...(veiculo ? [veiculo.cor] : [])])].map((c, i) => (
            <button type="button" key={c} onClick={() => setCor(c)} aria-pressed={cor === c} aria-label={`Cor ${i + 1}`} className="flex h-11 w-11 items-center justify-center rounded-full">
              <span className={`h-8 w-8 rounded-full ring-offset-2 ${cor === c ? 'ring-2 ring-sicoob-escuro' : ''}`} style={{ background: c }} />
            </button>
          ))}
        </div>
        <p className="mt-1 text-sm text-nevoa-600">Se ficar parecida com a de outro carro, o app mostra uma cor diferente.</p>
      </div>
      {erro && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" className="btn-secundario" onClick={onCancelar}>Cancelar</button>
        <button type="submit" className="btn-primario" disabled={salvando}>{salvando && <Loader2 className="h-4 w-4 animate-spin" />} Salvar</button>
      </div>
    </form>
  );
}
