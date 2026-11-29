# Meu App Estudos

Aplicativo web pessoal para organizar estudos, acompanhar desempenho e acessar áreas complementares.

- **Aplicativo:** https://doiserrer1895-dotcom.github.io/meu-app-estudos/
- **Repositório:** https://github.com/doiserrer1895-dotcom/meu-app-estudos

## Estrutura

| Local | Conteúdo |
|---|---|
| Arquivos HTML na raiz | Páginas e módulos principais do aplicativo. |
| `assets/` | Imagens e recursos visuais, inclusive imagens do banco. |
| `4.0/banco-de-questoes (2).html` | Fonte HTML carregada pelo Banco de Questões. |
| `banco-questoes/` | Pacotes GZIP, manifesto, instruções e auditoria do banco. |
| `database/` | Scripts SQL do Supabase. |
| `docs/` | Manuais e relatórios técnicos. |
| `ferramentas/` | Diagnóstico auxiliar. |
| `icons/` | Ícones do PWA. |
| `.github/` | Configurações e automações do GitHub. |

## Páginas e módulos

- `index.html`: entrada e navegação central.
- `dashboard-inicio.html`: painel inicial.
- `dashboard.html`: painel de estudos.
- `estudos-area.html`: Estudos e Foco; inclui acesso aos módulos Nutrição, Constância e Comunidade.
- `constancia.html` e `comunidade.html`: módulos acessados pela navegação.
- `edital.html`: edital e incidência.
- `banco-de-questoes.html`: carregador do Banco de Questões.
- `eu-vs-plataforma.html`: comparativo de desempenho.
- `service-worker.js` e `manifest.webmanifest`: cache e instalação.

**Importante:** não mover nem renomear páginas ou pacotes do banco sem revisar as referências e o carregamento do aplicativo.

## Manutenção e segurança

1. Preservar os arquivos GZIP ativos e atualizar o manifesto/hashes quando houver alterações.
2. Nunca publicar senha, chave `service_role` ou segredo administrativo.
3. Só considerar uma publicação concluída após o GitHub Pages terminar com sucesso e os fluxos principais serem verificados.

## Documentação

- [Guia da estrutura](docs/README-ESTRUTURA.md)
- [Como recuperar o aplicativo](docs/RECUPERAR-APP.md)
- [Relatório de check-up](docs/CHECKUP-2026-11-12.md)

Os scripts SQL ficam em `database/`.
