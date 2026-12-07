# Caderno — preparação de sincronização

A interface do Caderno permanece **Em breve** neste snapshot, conforme a decisão anterior de não publicar uma tela incompleta.

A camada de nuvem já está preparada no Supabase:

- Tabela `public.caderno_notes`, com uma linha por anotação.
- RLS para que cada conta leia e altere somente suas próprias anotações.
- Soft delete via `deleted_at`, permitindo propagar exclusões entre dispositivos.
- Supabase Realtime habilitado para mudanças de anotações.

A página do Caderno deve carregar `cloud-sync.js` pelo shell principal e usar a API `window.parent.CavernaCloud`:

- `await CavernaCloud.loadCadernoNotes()`
- `await CavernaCloud.saveCadernoNote({ id, title, content, subject, created_at })`
- `await CavernaCloud.deleteCadernoNote(id)`
- `CavernaCloud.subscribeCadernoNotes(callback)`

Não gravar o conteúdo do Caderno somente em `localStorage` ou IndexedDB. Se houver cache local para uso offline, manter fila de alterações pendentes e reconciliar com as linhas do Supabase antes de marcar como sincronizado.

A tabela e as políticas estão documentadas em `database/20261207_cloud_sync_foundation.sql`.
