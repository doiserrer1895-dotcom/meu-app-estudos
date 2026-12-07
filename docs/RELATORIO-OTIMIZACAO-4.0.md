# Relatório de otimização 4.0 — CAVERNA

Data: 07/12/2026

## Branches
- `backup-4.0-2026-12-07`: snapshot original, com cópia integral do projeto na raiz e arquivo organizado em `BACKUP-4.0/`.
- `otimizacao-4.0-2026-12-07`: trabalho isolado de correção; ainda não publicado na `main`.

## Alterações nesta branch de trabalho
1. `banco-de-questoes.html`: botão visível **Exportar banco completo** no próprio módulo. O botão solicita a exportação ao iframe e baixa JSON com questões, imagens, provas e taxonomia.
2. A função de exportação é injetada dentro do escopo interno do Banco de Questões para ler corretamente o IndexedDB `bq-extra`, reunir dados importados com as questões e provas-base e evitar exportação parcial.
3. O JSON mantém os campos `Q`, `IMG`, `PROVAS` e `TREE`, compatíveis com o fluxo de importação JSON já existente.
4. `estudos-area.html`: os backups JSON baixados e as cópias manuais privadas na tabela `estudos_backups` passam a incluir também o banco de questões importadas. A restauração e a importação de backups reencaminham esse banco para a sincronização privada `question_bank_data`.

## Preservação e achados
- O arquivo-fonte de 36.789.783 bytes em `4.0/banco-de-questoes (2).html` não foi editado, movido ou recomprimido.
- O carregamento em lotes de 36 questões por vez e as imagens com `loading=lazy` e `decoding=async` já existiam no carregador; foram preservados.
- A tabela `public.question_bank_data` existe com RLS habilitado e políticas de SELECT/INSERT/UPDATE limitadas a `auth.uid() = user_id`. A contagem retornada durante a auditoria foi 0 linhas; isso não lê nem prova o conteúdo do IndexedDB local.
- A tabela de cópias privadas `public.estudos_backups` tinha 27 linhas no momento da auditoria. Não foi feita leitura nem exportação dos dados privados de contas.
- A fonte do banco permanece grande e usa iframe/srcdoc; o tamanho é um ponto de atenção de memória e carregamento. Nenhuma métrica real de desempenho foi medida nesta sessão.
- O Service Worker usa network-first em navegação e cache-first em recursos estáticos. Não foi reproduzido um defeito de cache em navegador.
- O relatório de saúde do Supabase também listou alertas gerais de segurança (proteção contra senhas vazadas desativada e quatro funções SECURITY DEFINER executáveis por usuários autenticados). Não foram alterados porque são componentes separados e exigem revisão própria.

## Verificações estáticas executadas
- Script principal do carregador: parse sintático JavaScript aprovado.
- Código de exportação injetado no escopo interno: parse sintático aprovado.
- Código do bridge de mensagens: parse sintático aprovado.
- Scripts inline de `estudos-area.html`: parse sintático aprovado.
- Presença dos campos de exportação, leitura do IndexedDB, download JSON e restauração/sincronização conferida por inspeção de código.
- Após a renovação do cache, o script principal do carregador, o código do bridge, o código injetado no escopo interno e os quatro scripts inline de `estudos-area.html` passaram novamente pela verificação sintática JavaScript.

## Pendências antes de publicar
1. Abrir o aplicativo em navegador real, entrar na conta e aguardar o Banco de Questões carregar.
2. Clicar em **Exportar banco completo** e conferir que o JSON foi baixado e contém as contagens esperadas de questões e provas.
3. Fazer um teste de restauração em ambiente seguro ou com uma cópia, sem sobrescrever dados atuais.
4. Confirmar que a cópia privada aparece em `question_bank_data` depois de autenticar e sincronizar.
5. Testar Dashboard, Edital, Banco de Questões, Desempenho, Configurações, navegação entre iframes, relógio, barra lateral e atualização/offline.

**Importante:** os testes estáticos não substituem teste funcional no navegador do usuário. A branch `main` não foi alterada e a otimização ainda não deve ser considerada publicada.
