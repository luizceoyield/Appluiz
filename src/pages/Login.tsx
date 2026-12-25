import { useState, type FormEvent } from 'react';
import { ArrowLeft, CalendarCheck, Eye, EyeOff, KeyRound, Loader2 } from 'lucide-react';
import logo from '../assets/logo-sicoob-centro.png';
import { mensagemErro, type Inicio } from '../lib/backend';

interface Props {
  entrar: (email: string, senha: string) => Promise<Inicio>;
  onEntrou: (i: Inicio) => void;
}

export default function Login({ entrar, onEntrou }: Props) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [verSenha, setVerSenha] = useState(false);
  const [esqueci, setEsqueci] = useState(false);
  const [entrando, setEntrando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setEntrando(true);
    setErro(null);
    try {
      onEntrou(await entrar(email.trim(), senha));
    } catch (err) {
      setErro(mensagemErro(err));
      setEntrando(false);
    }
  }

  return (
    <div className="flex min-h-[100dvh] bg-white">
      {/* Painel da marca (telas largas) */}
      <div className="relative hidden w-[44%] flex-col justify-end overflow-hidden bg-sicoob-noite p-12 text-white lg:flex">
        <svg className="absolute -right-24 -top-10 h-[70%] w-auto opacity-25" viewBox="0 0 100 86" aria-hidden="true">
          <path d="M0 0 L25 43 L50 0 Z" fill="#7DB61C" />
          <path d="M50 0 L75 43 L100 0 Z" fill="#00AE9D" />
          <path d="M25 43 L50 86 L75 43 Z" fill="#C9D200" />
        </svg>
        <CalendarCheck className="relative h-9 w-9 text-sicoob-lima" />
        <p className="relative mt-5 max-w-md font-display text-3xl font-semibold leading-tight">O carro certo, reservado no horário certo.</p>
        <p className="relative mt-3 max-w-sm text-white/70">Reservas de veículos do Sicoob Centro.</p>
      </div>

      <main className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <img src={logo} alt="Sicoob Centro" className="h-12 w-auto" />

          {esqueci ? (
            <div className="mt-10">
              <span className="inline-flex rounded-2xl bg-sicoob-turquesa-claro p-3 text-sicoob-escuro"><KeyRound className="h-6 w-6" /></span>
              <h1 className="mt-4 text-2xl font-bold text-sicoob-escuro">Esqueceu sua senha?</h1>
              <p className="mt-2 text-nevoa-700">
                Solicite uma nova senha para <strong className="text-sicoob-escuro">Luiz Fabiano do Setor Decoop</strong>.
              </p>
              <button type="button" className="btn-secundario mt-6 w-full py-3" onClick={() => setEsqueci(false)}>
                <ArrowLeft className="h-4 w-4" /> Voltar para o login
              </button>
            </div>
          ) : (
            <form onSubmit={enviar} className="mt-10">
              <h1 className="text-2xl font-bold text-sicoob-escuro">Reserva de veículos</h1>
              <p className="mt-1 text-nevoa-600">Entre com seu e-mail e senha.</p>

              <label className="rotulo mt-7" htmlFor="email">E-mail</label>
              <input id="email" type="email" required autoComplete="username" className="campo" value={email} onChange={(e) => setEmail(e.target.value)} />

              <div className="mt-4 flex items-baseline justify-between">
                <label className="rotulo" htmlFor="senha">Senha</label>
                <button type="button" className="-my-3 min-h-11 text-sm font-semibold text-sicoob-acao hover:underline" onClick={() => setEsqueci(true)}>
                  Esqueci minha senha
                </button>
              </div>
              <div className="relative">
                <input
                  id="senha"
                  type={verSenha ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  className="campo pr-12"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-1 my-auto flex h-11 w-11 items-center justify-center rounded-lg text-nevoa-500 hover:text-nevoa-900"
                  onClick={() => setVerSenha((v) => !v)}
                  aria-label={verSenha ? 'Esconder senha' : 'Mostrar senha'}
                >
                  {verSenha ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>

              {erro && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}

              <button type="submit" className="btn-primario mt-6 w-full py-3" disabled={entrando}>
                {entrando && <Loader2 className="h-4 w-4 animate-spin" />} {entrando ? 'Entrando…' : 'Entrar'}
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
