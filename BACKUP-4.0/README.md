# BACKUP 4.0 — CAVERNA

Snapshot do repositório na versão publicada em 07/12/2026, organizado por áreas. A raiz da branch também mantém a cópia integral do projeto no estado original do snapshot.

## Abas preservadas
- Início: dashboard-inicio.html
- Dashboard de estudos: dashboard.html
- Edital: edital.html
- Banco de Questões: carregador, fonte HTML de 36,8 MB, JSON-base e imagens
- Desempenho: desempenho.html
- Estudos: estudos-area.html
- Caderno: reservado como Em breve; não havia módulo funcional de Caderno no snapshot

## Infraestrutura
A pasta infra reúne o shell principal, barra lateral, service worker, manifesto e scripts SQL. A pasta documentacao preserva relatórios e instruções existentes.

## Limites importantes
Este backup do GitHub preserva código e arquivos versionados. Ele não inclui automaticamente IndexedDB/localStorage do navegador, sessões/contas, nem os registros privados do Supabase. A tabela public.question_bank_data foi encontrada com 0 linhas no momento da auditoria; portanto, importações locais ainda precisam ser exportadas pelo aplicativo para um arquivo JSON e guardadas pelo usuário.

## Restauração
Para restaurar o código, use a branch completa `backup-4.0-2026-12-07`. Não copie apenas os arquivos de BACKUP-4.0 para a raiz sem revisar os caminhos originais.
