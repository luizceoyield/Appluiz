# Reserva de Veículos — Sicoob Centro

App para reservar os carros da frota, com **bloqueio real de conflito de horário** e calendário em tempo real.

Stack: React + Vite + TypeScript + Tailwind · FullCalendar · Recharts · Supabase (PostgreSQL + login).

## Funcionalidades

- **Nova reserva**: primeiro o período; o app mostra quais carros estão livres ou ocupados.
- **Sem double-booking**: conferido na tela, de novo ao salvar e, por último, no banco (constraint `EXCLUDE`).
- **Calendário mensal** com o nome do carro e a placa; o clique no dia mostra reservas e carros livres.
- **Conclusão** com um toque. **Não há controle de KM**: as colunas antigas continuam no banco e no backup, mas o app não as usa.
- **Login** por e-mail e senha. "Sair da conta" fica só na aba Motoristas e pede confirmação.
- **Novidades**: tutorial exibido uma única vez por conta (`src/components/Novidades.tsx`; troque `VERSAO` para exibir outro).
- Pode ser instalado na tela inicial do celular.

## Proteção contra perda de dados

| Camada | O que faz |
| --- | --- |
| Banco relacional (Supabase/PostgreSQL) | Todos os dados ficam no servidor, nada fica só no navegador. |
| Exclusão controlada | Motoristas são **desativados** e reservas são **canceladas**. Só carros podem ser excluídos: mantendo as reservas (o carro recebe `excluido_em`) ou apagando-as, pela função `excluir_veiculo_e_reservas`, que confere a quantidade confirmada. `DELETE` direto não é permitido a quem usa o app. |
| Histórico | Cada registro guarda as versões anteriores na coluna `historico` (até 40). |
| Integridade | Fim > início, sem reservas sobrepostas, placa única entre os carros não excluídos. |
| Backup manual | Botão **Exportar backup** baixa um JSON com todas as tabelas. |
| Backup do Supabase | **Recomendado:** ative *Point-in-Time Recovery* em *Project Settings → Add-ons* (plano Pro) para restaurar o banco em qualquer momento. |

## Versão publicada no claude.ai (sem Supabase)

O app também roda como página do claude.ai, usando o banco de dados embutido da própria página:

```bash
npm run build:claude   # gera dist-claude/frota.html (arquivo único)
```

Nessa versão:
- quem acessa precisa estar logado no claude.ai e ter a página compartilhada com nível **Colaborador**
  (quem tem nível **Leitor** só visualiza);
- nada é apagado pelo app: veículos e motoristas são desativados, reservas são canceladas, e cada
  registro guarda o histórico das versões anteriores;
- a prevenção de conflito usa uma trava curta por veículo: quem salva relê as reservas do veículo no
  banco antes de gravar, então duas pessoas não conseguem reservar o mesmo horário ao mesmo tempo;
- o botão **Exportar backup** baixa um JSON com todos os dados.

## Link público (GitHub Pages + Supabase)

O site fica em **https://luizceoyield.github.io/Appluiz/** e o acesso é por e-mail e senha. Publicação automática pelo workflow `.github/workflows/publicar-site.yml`.

1. Crie o projeto no Supabase e rode os arquivos de `supabase/migrations/` em ordem (passos abaixo).
2. No GitHub: **Settings → Secrets and variables → Actions → New repository secret** e crie
   `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.
3. No GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. Em **Actions → Publicar site → Run workflow** (ou faça qualquer push). Em ~2 minutos o link funciona.

## Como colocar no ar (versão Supabase)

1. Crie um projeto em [supabase.com](https://supabase.com).
2. Em **SQL Editor**, execute os arquivos de `supabase/migrations/` em ordem (pelo nome).
   O script pode ser executado de novo sem perder dados.
3. Copie `.env.example` para `.env` e preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`
   (Supabase → *Project Settings → API*).
4. Rode localmente:
   ```bash
   npm install
   npm run dev
   ```
5. Para publicar: `npm run build` e hospede a pasta `dist/` (Vercel, Netlify ou Lovable).
   Configure as mesmas duas variáveis de ambiente na hospedagem.

## Publicação na Vercel

O projeto `frota-sicoob` recebe a pasta `dist/` pronta (não está ligado ao GitHub).
Publique sempre uma prévia antes de promover para produção.

> **Atenção:** as políticas da primeira migração liberam acesso sem login. Em uma instalação nova,
> restrinja-as a `authenticated`. Nunca coloque backups neste repositório: ele é público.
