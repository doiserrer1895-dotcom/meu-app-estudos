# Auditoria técnica — Backup 4.0

Data: 07/12/2026
Base: branch main, commit 1ccd0bd00da07f19241909614ff546a423ef6e13

## Preservação
- Branch de backup criada separadamente da main: backup-4.0-2026-12-07.
- Snapshot organizado por abas em BACKUP-4.0/.
- Arquivo-fonte do banco preservado sem recompressão: 4.0/banco-de-questoes (2).html (36.789.783 bytes).
- JSON-base e imagens de questões preservados.
- Arquivos principais de shell, barra lateral, service worker e scripts SQL preservados.

## Achados concretos
1. O banco de questões mantém importações locais no IndexedDB `bq-extra`. O exportador existente aparece dentro do fluxo de importação e exporta apenas o objeto local `X` (questões importadas), não o banco completo mesclado com as questões-base.
2. A tabela Supabase `public.question_bank_data` existe, tem RLS habilitado e apresentou 0 linhas na consulta de estrutura. Isso não comprova a existência de cópia das importações locais na nuvem.
3. O HTML-fonte do banco tem aproximadamente 36,8 MB e é carregado pelo arquivo `banco-de-questoes.html` via fetch e srcdoc. É um ponto de atenção para tempo de carregamento e uso de memória, mas não foi medido em navegador nesta auditoria.
4. `service-worker.js` usa cache-first para recursos estáticos e network-first para navegação. Isso pode deixar recursos estáticos antigos até atualização do cache; não foi reproduzido um bug de cache nesta auditoria.
5. O README atual menciona a pasta `banco-questoes/` com pacotes GZIP, mas essa pasta não aparece na árvore da branch main consultada. A documentação está desalinhada com os arquivos versionados atuais.
6. O Banco de Questões está dentro de iframes e usa mensagens postMessage entre módulos. Alterações no canal de mensagens podem afetar sincronização, filtros, gabaritos e salvamento; evitar refatoração ampla sem teste real.

## Limite de acesso
Não foi possível ler o IndexedDB ou localStorage do navegador do usuário. Os registros privados do Supabase não são exportados por um backup GitHub. O snapshot de código não deve ser confundido com backup de dados pessoais.

## Próximas ações seguras
- Adicionar exportação completa do banco (Q, IMG, PROVAS e TREE) acessível na interface principal.
- Validar importação de retorno com deduplicação e conferência de contagens.
- Confirmar sincronização autenticada de question_bank_data após login.
- Só então analisar otimizações do carregamento pesado, sem alterar a main até validação.
- Testar navegação, iframe, relógio, recolhimento da barra, carregamento das abas e comportamento offline em navegador real.

Nenhum arquivo da main foi alterado nesta auditoria.
