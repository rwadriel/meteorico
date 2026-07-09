# ☄️ Operação Meteórico

Sistema de gestão da operação diária: cadastro de atividades recorrentes, checklist diário gerado automaticamente, dashboard de progresso, histórico de execução e controle de usuários por perfil.

## Como rodar

```bash
npm install
npx prisma migrate dev   # cria/atualiza o banco (SQLite)
node prisma/seed.js      # cria o admin e dados de exemplo (só na 1ª vez)
npm run dev              # abre em http://localhost:3000
```

**Login inicial:** `admin@meteorico.com` / `meteorico123`
(troque a senha criando outro usuário admin e desativando este)

## Stack

- **Next.js 16** (App Router, full-stack com Server Actions)
- **Tailwind CSS 4**
- **Prisma 6** + **SQLite** (arquivo `prisma/dev.db`)
- Autenticação própria com sessão JWT em cookie httpOnly (`jose` + `bcryptjs`)

## Estrutura

| Caminho | O que é |
|---|---|
| `prisma/schema.prisma` | Modelos: User, Category, Activity, ActivityLink, DailyChecklist, ChecklistItem |
| `src/lib/checklist.ts` | Geração automática do checklist do dia a partir das recorrências |
| `src/lib/auth.ts` | Sessão, `requireUser` / `requireAdmin` |
| `src/app/actions/` | Server Actions (login, atividades, categorias, checklist, usuários) |
| `src/app/(app)/` | Telas autenticadas: dashboard, checklist, atividades, categorias, histórico, usuários |

## Regras implementadas

- Atividade ativa e recorrente entra automaticamente no checklist do dia certo (diária, dias úteis ou dias específicos da semana). Atividades criadas depois da geração também entram no checklist do dia.
- Concluir registra usuário, data e hora; ignorar exige justificativa.
- Item pendente após o prazo aparece como **Atrasada** no dashboard e no checklist, com alerta para críticas.
- Apenas administradores excluem atividades/categorias e gerenciam usuários; o recomendado é **desativar** em vez de excluir para preservar histórico.
- Checklist é único por data (constraint no banco).

## Migrar para PostgreSQL (produção)

1. Em `prisma/schema.prisma`, troque `provider = "sqlite"` por `"postgresql"`.
2. Ajuste `DATABASE_URL` no `.env` para a connection string do Postgres.
3. Rode `npx prisma migrate dev`.

Defina também um `SESSION_SECRET` forte no `.env` de produção.

## Próximos passos sugeridos (fora do MVP)

Evidências/anexos, aprovação por supervisor, notificações (e-mail/WhatsApp), relatórios com exportação, recuperação de senha, limite de tentativas de login.
