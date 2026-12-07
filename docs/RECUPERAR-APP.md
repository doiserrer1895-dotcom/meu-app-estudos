# Recuperar o Meu App Estudos

## Pacotes de segurança

- [Baixar backup 3.0 — código completo + Banco de Questões](https://github.com/doiserrer1895-dotcom/meu-app-estudos/archive/refs/heads/backup-versao-3.0-banco-instantaneo-2026-11-15.zip)
- [Baixar versão 2.0 — reserva](https://github.com/doiserrer1895-dotcom/meu-app-estudos/archive/refs/heads/backup-versao-2.0-2026-11-11.zip)

## Backup 4.0 — cópia integral dos arquivos

- Branch preservada: [backup-4.0-copia-integral-2026-12-07](https://github.com/doiserrer1895-dotcom/meu-app-estudos/tree/backup-4.0-copia-integral-2026-12-07)
- O ZIP dessa versão inclui todos os arquivos versionados do repositório, inclusive o arquivo completo do Banco de Questões, Caderno, imagens, scripts SQL e o código-fonte de `supabase/functions/claude-pdf-analyze/index.ts`.
- O pacote do repositório **não contém os registros reais do banco Supabase, senhas/chaves secretas, nem os objetos do Storage**. Esses itens exigem cópias separadas.

## Exportar o banco Supabase (projeto gratuito)

O projeto MeuAppEstudos está no plano Free, que não oferece os backups diários descarregáveis dos planos pagos. Para obter uma cópia lógica fora da nuvem, use o Supabase CLI no computador que fará o backup.

1. Instale/atualize o Supabase CLI e o Docker Desktop.
2. No Supabase, abra o projeto MeuAppEstudos e clique em **Connect** para obter a connection string do banco. Não publique nem envie essa string a ninguém.
3. No terminal, defina a connection string localmente e gere os três arquivos:

```bash
supabase db dump --remote="$SUPABASE_DB_URL" -f roles.sql --role-only
supabase db dump --remote="$SUPABASE_DB_URL" -f schema.sql
supabase db dump --remote="$SUPABASE_DB_URL" -f data.sql --use-copy --data-only -x "storage.buckets_vectors" -x "storage.vector_indexes"
```

4. Guarde `roles.sql`, `schema.sql` e `data.sql` junto do ZIP 4.0, em local privado. O dump lógico inclui os dados e a estrutura do banco, inclusive contas de Auth; trate os arquivos como confidenciais.
5. Guarde também os segredos necessários fora do GitHub, em um cofre seguro. Para a Edge Function Claude PDF, será necessário cadastrar novamente o segredo `ANTHROPIC_API_KEY` no projeto restaurado. Nunca coloque esse segredo no ZIP público.

O projeto atual não possui buckets nem objetos no Supabase Storage. A Edge Function ativa foi preservada no repositório, mas seus segredos e configurações privadas precisam ser recadastrados na restauração.

> O CLI v3 passou a usar o ambiente local como padrão. O parâmetro `--remote="$SUPABASE_DB_URL"` aponta explicitamente para o banco hospedado. Confira `supabase db dump --help` na versão instalada. Não execute comandos de alteração de banco durante o backup.

## Se o site sair do ar

1. Baixe e extraia o ZIP completo.
2. Restaure os arquivos no repositório mantendo a estrutura de pastas.
3. As páginas HTML principais ficam na raiz; os pacotes do banco ficam em `banco-questoes/`, imagens auxiliares em `assets/banco-questoes/` e scripts SQL em `database/`.
4. Em Settings → Pages, confira a publicação pela branch `main` e raiz (`/`).
5. Aguarde o workflow **pages build and deployment** terminar com sucesso.
6. Abra o app e confira login, navegação, Banco de Questões e sincronização.

Não renomeie, separe ou recomprima `banco-questoes/questoes-banco-01.gz` até `banco-questoes/questoes-banco-09.gz`: são partes do mesmo arquivo.

## Banco de dados e contas

O ZIP do GitHub guarda código e arquivos do site, mas não é uma cópia dos registros reais do Supabase nem das contas. Mantenha também um backup do banco pelo painel do Supabase. Os scripts SQL em `database/` ajudam a reconstruir a estrutura e as políticas, mas não substituem uma exportação dos dados.

Nunca coloque senha, chave `service_role` ou segredo administrativo no repositório.

## Versões preservadas

- `backup-versao-3.0-banco-instantaneo-2026-11-15`: ponto de restauração com o Banco de Questões.
- `backup-versao-2.0-2026-11-11`: versão 2.0 mantida como reserva.
