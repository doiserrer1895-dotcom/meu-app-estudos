# Backup 4.0 — Caverna / Meu App Estudos

## Identificação
- Branch de restauração: `backup/4.0`
- Commit-base preservado: `776a1438c0f54348bb29c0e87dec92ff6461d15c`
- Origem: branch `main`, no estado imediatamente após a correção do filtro de banca da Incidência.
- Este backup é um snapshot Git do repositório inteiro nesse commit. Ele não altera a branch de produção `main`.

## O que está preservado
O snapshot inclui os arquivos e diretórios versionados da versão atual sincronizada, não apenas as páginas alteradas. Entre eles:
- páginas HTML e módulos do aplicativo;
- `index.html`, `service-worker.js` e `manifest.webmanifest`;
- `banco-de-questoes.html` e a fonte completa `4.0/banco-de-questoes (2).html` (aprox. 36,8 MB);
- recursos visuais e imagens em `assets/` e `icons/`;
- arquivos e pacotes do Banco de Questões que já estavam versionados;
- Dashboard atualizado e integração do progresso com o Edital/LDI;
- aba Desempenho mantida no menu com a mensagem “Em Breve”; código, gráficos, estilos, iframe e cache antigos exclusivos dessa aba removidos;
- gráficos de acompanhamento usados pela ferramenta Foco e integração de dados necessária ao Dashboard preservados.
- scripts SQL em `database/`;
- documentação, ferramentas auxiliares e configurações versionadas do repositório.

## Como baixar uma cópia
Baixe o ZIP da branch:
https://github.com/doiserrer1895-dotcom/meu-app-estudos/archive/refs/heads/backup/4.0.zip

Ou abra a branch:
https://github.com/doiserrer1895-dotcom/meu-app-estudos/tree/backup/4.0

## Alterações desta atualização
- O Banco de Questões foi mantido intacto; o arquivo `banco-de-questoes.html` foi conferido e permanece igual entre `main` e `backup/4.0`.
- A página antiga `eu-vs-plataforma.html`, que era carregada pela antiga aba Desempenho, foi removida do repositório e do pré-carregamento offline.
- O cache do service worker foi atualizado para impedir que a versão antiga da página seja reutilizada após a atualização.

## Como restaurar o site
1. Baixe e extraia o ZIP da branch `backup/4.0`.
2. Restaure o conteúdo no repositório mantendo exatamente os caminhos e nomes de arquivos.
3. Para voltar o código publicado, use a branch de backup como origem de restauração para `main` (ou faça um revert/merge controlado). Não publique a branch de backup diretamente sem revisar as configurações do Pages.
4. Em GitHub → Settings → Pages, confira a origem de publicação configurada para `main` e a pasta raiz (`/`), conforme a configuração atual do projeto.
5. Aguarde o workflow **pages build and deployment** terminar.
6. Teste login, navegação, Banco de Questões, importação/visualização de PDF, Edital/Incidência e sincronização.

## Limites importantes — o que este backup NÃO contém
Este backup preserva o conteúdo versionado no Git. Ele não é uma cópia integral dos serviços externos nem dos dados privados de cada usuário:
- registros reais do banco Supabase, Storage e dados de autenticação;
- contas, senhas, sessões, tokens e segredos de ambiente;
- configurações externas do GitHub Pages, DNS/domínio, variáveis e secrets do Actions;
- dados que estejam somente no navegador (localStorage, IndexedDB, cache local, provas/importações e preferências não exportadas).

Para proteção completa, faça também:
1. exportação/backup dos dados do Supabase pelo painel ou ferramenta de backup do próprio Supabase;
2. exportação dos dados locais do app, se houver função de exportar/importar; não limpe o navegador antes de exportá-los;
3. mantenha os segredos fora do Git e registre em local seguro quais integrações precisam ser reconfiguradas.

Os scripts SQL em `database/` ajudam a reconstruir estruturas e políticas, mas não substituem os dados reais.

## Regra de segurança
Não sobrescreva nem apague esta branch. Para cada novo marco estável, crie outro backup com nome e data próprios. Nunca armazene senhas, chaves `service_role` ou segredos administrativos no repositório.
