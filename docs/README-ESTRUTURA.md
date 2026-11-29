# Guia da estrutura do Meu App Estudos

## Páginas do aplicativo

As páginas HTML principais permanecem na raiz para preservar os endereços usados pelo GitHub Pages e pela navegação.

- `index.html`: entrada e navegação central.
- `dashboard-inicio.html`: painel inicial.
- `dashboard.html`: painel de estudos.
- `estudos-area.html`: Estudos e Foco; inclui os módulos Nutrição, Constância e Comunidade.
- `constancia.html` e `comunidade.html`: módulos acessados pela navegação.
- `edital.html`: edital e incidência.
- `banco-de-questoes.html`: carregador do Banco de Questões.
- `eu-vs-plataforma.html`: comparativo de desempenho.

## Pastas e arquivos de suporte

- `assets/`: imagens e recursos visuais, inclusive imagens auxiliares do banco.
- `4.0/banco-de-questoes (2).html`: fonte HTML carregada pelo banco atual.
- `banco-questoes/`: pacotes GZIP, manifesto, instruções e somas de verificação. Não renomear nem recomprimir os pacotes ativos.
- `database/`: scripts SQL do Supabase.
- `docs/`: manuais e relatórios técnicos.
- `ferramentas/`: diagnóstico auxiliar.
- `icons/`: ícones do PWA.
- `.github/`: automações e configurações do repositório.

## Banco de dados e segurança

Os scripts de criação, políticas e correções do Supabase ficam em `database/`. Nunca colocar senha, chave `service_role` ou segredo administrativo no código publicado. As permissões dos dados devem continuar protegidas por RLS.

## Publicação

O GitHub Pages publica a partir da raiz da branch `main`. Não mover os arquivos de entrada nem o `service-worker.js` sem revisar todos os caminhos. Acompanhe as execuções em https://github.com/doiserrer1895-dotcom/meu-app-estudos/actions e só considere a publicação concluída quando terminar com sucesso.

## Regra para alterações

Antes de mudar uma função importante, identificar o que ela lê, o que altera e onde salva os dados. Fazer mudanças pequenas e verificar os fluxos principais após a publicação.
