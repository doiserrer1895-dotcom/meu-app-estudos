# Backup 4.1 — Meu App de Estudos

**Data:** 29/11/2026  
**Versão do código:** snapshot exato do commit `2825117564d72dca4182abcd328263014be6a449` da branch `main`.  
**Branch de backup:** `backup/4.1-2026-11-29`  
**Projeto:** `doiserrer1895-dotcom/meu-app-estudos`

## O que este backup preserva

- Todos os arquivos rastreados pelo GitHub no commit indicado, incluindo páginas HTML, JavaScript/CSS incorporados, assets, ícones, manifesto, service worker, documentação e demais diretórios versionados.
- A alteração mais recente do Dashboard para ler o progresso da LDI (`edital-tab-v3`), com a integração salva em `dashboard.html`.
- Uma cópia dos tipos TypeScript gerados a partir do schema público atual do Supabase em `docs/supabase/database.types.ts`.
- O código-fonte da Edge Function ativa `claude-pdf-analyze` em `docs/supabase/functions/claude-pdf-analyze/index.ts`.
- Este inventário e as instruções de restauração.

## Downloads

- ZIP completo do snapshot Git: https://github.com/doiserrer1895-dotcom/meu-app-estudos/archive/refs/heads/backup/4.1-2026-11-29.zip
- Navegar pelos arquivos: https://github.com/doiserrer1895-dotcom/meu-app-estudos/tree/backup/4.1-2026-11-29
- Commit congelado: https://github.com/doiserrer1895-dotcom/meu-app-estudos/commit/2825117564d72dca4182abcd328263014be6a449

## Estado do Supabase verificado em 29/11/2026

- Projeto: `MeuAppEstudos`
- Região: `ca-central-1`
- PostgreSQL: versão 17.11.0.018
- Estado consultado: `ACTIVE_HEALTHY`
- URL do projeto: `https://nwwwydwevgftbpjuasgz.supabase.co`
- Tabelas públicas identificadas: `estudos`, `estudos_backups`, `app_area_data`, `community_profiles`, `community_daily_totals`, `community_sessions`, `community_friend_requests`, `community_friendships`, `community_notifications`, `constancia_data`, `sleep_data`, `question_bank_data`.
- Migrations registradas no projeto: `20261109205755_secure_estudos_daily_backups_20261109`, `20261109210221_add_manual_estudos_cloud_snapshots_20261109`, `20261109210240_fix_daily_estudos_backup_conflict_target_20261109`, `20261109214002_allow_multiple_manual_estudos_backups_20261109`, `20261112154306_add_nutrition_constancy_cloud_sync`.
- Edge Function ativa: `claude-pdf-analyze`, versão 4. Seu código-fonte está incluído neste backup.
- A consulta identificou 27 registros em `estudos_backups` no momento da verificação. Esses registros continuam armazenados no projeto Supabase; este backup Git não os exporta para um arquivo independente.
- A listagem de Storage não identificou buckets de arquivos do usuário; não foi feito download de objetos de Storage.

## O que NÃO está dentro deste ZIP (atenção)

Este é um backup integral do **código versionado**, não um clone completo da infraestrutura em nuvem. Não contém:
- Dump completo dos dados PostgreSQL (linhas das tabelas, dados de usuários, histórico e backups JSON).
- Senhas, sessões, usuários/credenciais do Supabase Auth.
- Secrets/variáveis de ambiente, incluindo `ANTHROPIC_API_KEY`, tokens e chaves privadas.
- Configurações do painel Supabase, políticas/roles e configurações de Auth/Realtime.
- Estado local do navegador de cada dispositivo (`localStorage`, IndexedDB, cache e arquivos que só existam no aparelho).
- Exportação de objetos binários do Storage.

**Nunca coloque chaves secretas ou service_role em repositórios ou ZIPs públicos.** O arquivo de tipos contém apenas estrutura tipada do schema, não chaves.

## Como restaurar o código

1. Baixe o ZIP do snapshot.
2. Extraia os arquivos.
3. Para voltar a publicar exatamente esta versão, use o commit `2825117564d72dca4182abcd328263014be6a449` ou a branch `backup/4.1-2026-11-29` como origem.
4. Não substitua o projeto Supabase por outro sem configurar URL, chave pública e secrets necessários no ambiente de hospedagem.
5. Após publicar, abra o app e valide login, sincronização, banco de questões, LDI e Dashboard.

## Como completar um backup independente do Supabase

Para ter uma cópia realmente recuperável dos dados em nuvem, faça também:
1. Exportação PostgreSQL com Supabase CLI/pg_dump, incluindo schema e dados, guardada em local privado fora do GitHub.
2. Exportação separada dos arquivos do Storage, se houver buckets/objetos.
3. Registro seguro das configurações necessárias e dos nomes dos secrets (nunca dos valores em repositório público); mantenha os valores em gerenciador de senhas.
4. Guarde pelo menos duas cópias em locais diferentes (por exemplo, computador e armazenamento privado externo).

As ferramentas conectadas nesta sessão permitiram inspecionar tabelas, migrations, tipos e a Edge Function, mas não forneceram um arquivo de dump PostgreSQL/Storage pronto para download. Portanto, não considere a parte de dados do Supabase como concluída por este ZIP.
