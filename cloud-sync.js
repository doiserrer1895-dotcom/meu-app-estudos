(function () {
  'use strict';

  const SUPABASE_URL = 'https://nwwwydwevgftbpjuasgz.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_7-zqJxrp67zBzWZcwUmlQw_wLpb-Gqc';
  const PREFS_KEY = 'caverna-cloud-preferences-v1';
  const FONT_BUCKET = 'app-fonts';

  if (!window.supabase || !window.supabase.createClient) {
    console.warn('[CavernaCloud] Supabase SDK não carregado.');
    return;
  }

  const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  let user = null;
  let preferences = {};
  let channel = null;
  let ready = false;
  let lastLocalWrite = 0;
  let initPromise = null;

  const clone = value => JSON.parse(JSON.stringify(value));
  const parse = (value, fallback) => {
    try { return value == null ? fallback : JSON.parse(value); } catch (_) { return fallback; }
  };
  const cacheKey = () => PREFS_KEY + (user && user.id ? ':' + user.id : ':guest');
  const cacheRead = () => parse(localStorage.getItem(cacheKey()), null);
  const guestCacheRead = () => parse(localStorage.getItem(PREFS_KEY + ':guest'), null);
  const cacheWrite = data => {
    try {
      localStorage.setItem(cacheKey(), JSON.stringify({
        data,
        updatedAt: new Date().toISOString(),
        pending: true
      }));
    } catch (error) { console.warn('[CavernaCloud] Não foi possível guardar preferências locais:', error); }
  };
  const dispatch = (name, detail) => {
    try { window.dispatchEvent(new CustomEvent(name, { detail })); } catch (_) {}
  };

  async function applyFontAssets() {
    const assets = Array.isArray(preferences.fonts) ? preferences.fonts : [];
    const rules = [];
    for (const asset of assets) {
      if (!asset || !asset.path || !asset.family) continue;
      try {
        const { data, error } = await client.storage.from(FONT_BUCKET).createSignedUrl(asset.path, 3600);
        if (error || !data || !data.signedUrl) continue;
        const ext = String(asset.format || asset.path.split('.').pop() || '').toLowerCase();
        const format = ({ woff2: 'woff2', woff: 'woff', ttf: 'truetype', otf: 'opentype' })[ext] || 'woff2';
        const family = String(asset.family).replace(/[^a-zA-Z0-9 _-]/g, '').slice(0, 60);
        rules.push('@font-face{font-family:"' + family + '";src:url("' + data.signedUrl + '") format("' + format + '");font-display:swap}');
      } catch (error) {
        console.warn('[CavernaCloud] Falha ao preparar fonte:', error);
      }
    }
    const css = rules.join('\n');
    const applyTo = doc => {
      if (!doc || !doc.head) return;
      let style = doc.getElementById('caverna-cloud-fonts');
      if (!style) {
        style = doc.createElement('style');
        style.id = 'caverna-cloud-fonts';
        doc.head.appendChild(style);
      }
      style.textContent = css;
      if (preferences.fontFamily) {
        const family = String(preferences.fontFamily).replace(/[^a-zA-Z0-9 _-]/g, '').slice(0, 60);
        doc.documentElement.style.setProperty('--caverna-user-font', '"' + family + '", system-ui, sans-serif');
        if (doc.body) doc.body.style.fontFamily = 'var(--caverna-user-font)';
      } else {
        doc.documentElement.style.removeProperty('--caverna-user-font');
        if (doc.body) doc.body.style.fontFamily = '';
      }
      for (const nested of doc.querySelectorAll('iframe')) {
        if (!nested.__cavernaFontHook) {
          nested.__cavernaFontHook = true;
          nested.addEventListener('load', () => { try { applyTo(nested.contentDocument); } catch (_) {} });
        }
        try { applyTo(nested.contentDocument); } catch (_) {}
      }
    };
    applyTo(document);
  }

  function applyPreferences(next, fromCloud) {
    preferences = next && typeof next === 'object' ? clone(next) : {};
    try {
      const cached = cacheRead();
      localStorage.setItem(PREFS_KEY, JSON.stringify({
        data: preferences,
        updatedAt: fromCloud && cached && cached.updatedAt ? cached.updatedAt : new Date().toISOString(),
        pending: false
      }));
    } catch (_) {}

    if (preferences.theme === 'dark' || preferences.theme === 'light') {
      try { localStorage.setItem('app-theme-evolucao', preferences.theme); } catch (_) {}
      if (typeof window.applyTheme === 'function') window.applyTheme(preferences.theme);
      else document.documentElement.setAttribute('data-theme', preferences.theme);
    }

    if (typeof preferences.sidebarCollapsed === 'boolean') {
      try { localStorage.setItem('caverna-sidebar-collapsed', preferences.sidebarCollapsed ? '1' : '0'); } catch (_) {}
      const layout = document.getElementById('appLayout');
      const sidebar = document.getElementById('sidebar');
      if (layout) layout.classList.toggle('cav-collapsed', preferences.sidebarCollapsed);
      if (sidebar) sidebar.classList.toggle('cav-collapsed', preferences.sidebarCollapsed);
      const sideFrame = document.getElementById('cavSidebarFrame');
      try {
        if (sideFrame && sideFrame.contentWindow) sideFrame.contentWindow.postMessage({
          type: 'caverna-sidebar-apply-preferences',
          preferences: { collapsed: preferences.sidebarCollapsed }
        }, location.origin);
      } catch (_) {}
    }

    applyFontAssets();
    dispatch('caverna:preferences-changed', { preferences: clone(preferences), fromCloud: !!fromCloud });
  }

  async function loadPreferences() {
    if (!user) return preferences;
    const { data, error } = await client.from('app_user_data')
      .select('data,updated_at')
      .eq('user_id', user.id)
      .eq('data_key', 'preferences')
      .maybeSingle();
    if (error) throw error;

    const cached = cacheRead() || guestCacheRead();
    const localData = cached && cached.data && typeof cached.data === 'object' ? cached.data : {};
    const localTime = cached && Date.parse(cached.updatedAt || '') || 0;
    const cloudTime = data && Date.parse(data.updated_at || '') || 0;

    if (cached && cached.pending && localTime > cloudTime) {
      preferences = localData;
      await savePreferences(preferences);
      try { localStorage.removeItem(PREFS_KEY + ':guest'); } catch (_) {}
    } else if (data && data.data && typeof data.data === 'object') {
      applyPreferences(data.data, true);
      try { localStorage.removeItem(PREFS_KEY + ':guest'); } catch (_) {}
    } else if (Object.keys(localData).length) {
      preferences = localData;
      await savePreferences(preferences);
      try { localStorage.removeItem(PREFS_KEY + ':guest'); } catch (_) {}
    } else {
      preferences = {
        theme: localStorage.getItem('app-theme-evolucao') === 'light' ? 'light' : 'dark',
        sidebarCollapsed: localStorage.getItem('caverna-sidebar-collapsed') === '1'
      };
      await savePreferences(preferences);
    }
    return preferences;
  }

  async function savePreferences(patch) {
    preferences = Object.assign({}, preferences, patch || {});
    cacheWrite(preferences);
    lastLocalWrite = Date.now();
    dispatch('caverna:preferences-changed', { preferences: clone(preferences), fromCloud: false });
    applyFontAssets();
    if (!user || !ready) return false;

    const stamp = new Date().toISOString();
    const { error } = await client.from('app_user_data').upsert({
      user_id: user.id,
      data_key: 'preferences',
      data: preferences,
      updated_at: stamp
    }, { onConflict: 'user_id,data_key' });
    if (error) {
      cacheWrite(preferences);
      console.error('[CavernaCloud] Preferências pendentes de sincronização:', error);
      return false;
    }
    try {
      localStorage.setItem(cacheKey(), JSON.stringify({ data: preferences, updatedAt: stamp, pending: false }));
    } catch (_) {}
    return true;
  }

  async function loadData(key) {
    if (!user || !ready) return null;
    const { data, error } = await client.from('app_user_data')
      .select('data,updated_at')
      .eq('user_id', user.id)
      .eq('data_key', key)
      .maybeSingle();
    if (error) throw error;
    return data || null;
  }

  async function saveData(key, value) {
    if (!user || !ready) return false;
    const { error } = await client.from('app_user_data').upsert({
      user_id: user.id,
      data_key: String(key).slice(0, 80),
      data: value,
      updated_at: new Date().toISOString()
    }, { onConflict: 'user_id,data_key' });
    if (error) throw error;
    return true;
  }

  function subscribeData(key, callback) {
    if (typeof callback !== 'function') return () => {};
    const handler = event => {
      const detail = event && event.detail;
      if (detail && detail.key === key) callback(detail);
    };
    window.addEventListener('caverna:app-data-changed', handler);
    return () => window.removeEventListener('caverna:app-data-changed', handler);
  }

  async function loadCadernoNotes() {
    if (!user || !ready) return [];
    const { data, error } = await client.from('caderno_notes')
      .select('id,user_id,title,content,subject,created_at,updated_at,deleted_at')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false });
    if (error) throw error;
    return data || [];
  }

  async function saveCadernoNote(note) {
    if (!user || !ready) return false;
    const stamp = new Date().toISOString();
    const row = {
      id: note.id || ((window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()) + '-' + Math.random().toString(36).slice(2)),
      user_id: user.id,
      title: String(note.title || '').slice(0, 200),
      content: String(note.content || ''),
      subject: String(note.subject || '').slice(0, 100),
      created_at: note.created_at || stamp,
      updated_at: stamp,
      deleted_at: null
    };
    const { error } = await client.from('caderno_notes').upsert(row, { onConflict: 'id' });
    if (error) throw error;
    return row.id;
  }

  async function deleteCadernoNote(id) {
    if (!user || !ready) return false;
    const stamp = new Date().toISOString();
    const { error } = await client.from('caderno_notes')
      .update({ deleted_at: stamp, updated_at: stamp })
      .eq('id', id)
      .eq('user_id', user.id);
    if (error) throw error;
    return true;
  }

  function subscribeCadernoNotes(callback) {
    if (!user || !ready || typeof callback !== 'function') return null;
    const sub = client.channel('caderno-notes-' + user.id + '-' + Date.now())
      .on('postgres_changes', {
        event: '*', schema: 'public', table: 'caderno_notes', filter: 'user_id=eq.' + user.id
      }, payload => callback(payload))
      .subscribe();
    return sub;
  }

  function ownedPath(path) {
    if (!user || typeof path !== 'string' || !path.startsWith(user.id + '/')) {
      throw new Error('Caminho de arquivo inválido para esta conta.');
    }
    return path;
  }

  async function uploadPrivateAsset(bucket, path, file, contentType) {
    if (!user || !ready) throw new Error('Entre na sua conta para enviar arquivos à nuvem.');
    if (!['app-fonts', 'app-user-files'].includes(bucket)) throw new Error('Armazenamento não permitido.');
    ownedPath(path);
    const { error } = await client.storage.from(bucket).upload(path, file, {
      upsert: true,
      contentType: contentType || file.type || 'application/octet-stream'
    });
    if (error) throw error;
    return path;
  }

  async function downloadPrivateAsset(bucket, path) {
    if (!user || !ready) throw new Error('Entre na sua conta para baixar arquivos da nuvem.');
    if (!['app-fonts', 'app-user-files'].includes(bucket)) throw new Error('Armazenamento não permitido.');
    ownedPath(path);
    const { data, error } = await client.storage.from(bucket).download(path);
    if (error) throw error;
    return data;
  }

  async function removePrivateAsset(bucket, path) {
    if (!user || !ready) throw new Error('Entre na sua conta para remover arquivos da nuvem.');
    if (!['app-fonts', 'app-user-files'].includes(bucket)) throw new Error('Armazenamento não permitido.');
    ownedPath(path);
    const { error } = await client.storage.from(bucket).remove([path]);
    if (error) throw error;
    return true;
  }

  function subscribeCadernoItems(callback) {
    if (!user || !ready || typeof callback !== 'function') return null;
    return client.channel('caderno-items-' + user.id + '-' + Date.now())
      .on('postgres_changes', {
        event: '*', schema: 'public', table: 'caderno_items', filter: 'user_id=eq.' + user.id
      }, payload => callback(payload))
      .subscribe();
  }

  async function uploadFont(file, family) {
    if (!user || !ready) throw new Error('Entre na sua conta para enviar fontes à nuvem.');
    if (!file) throw new Error('Selecione um arquivo de fonte.');
    const ext = String(file.name || '').split('.').pop().toLowerCase();
    if (!['woff2', 'woff', 'ttf', 'otf'].includes(ext)) throw new Error('Formato não suportado. Use WOFF2, WOFF, TTF ou OTF.');
    if (file.size > 10 * 1024 * 1024) throw new Error('A fonte ultrapassa o limite de 10 MB.');
    const id = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()) + '-' + Math.random().toString(36).slice(2);
    const path = user.id + '/' + id + '.' + ext;
    const { error } = await client.storage.from(FONT_BUCKET).upload(path, file, {
      upsert: false,
      contentType: file.type || 'application/octet-stream'
    });
    if (error) throw error;
    const asset = {
      id,
      name: String(file.name || 'Fonte').slice(0, 120),
      family: String(family || file.name.replace(/\.[^.]+$/, '')).replace(/[^a-zA-Z0-9 _-]/g, '').slice(0, 60),
      path,
      format: ext
    };
    const fonts = Array.isArray(preferences.fonts) ? preferences.fonts.slice() : [];
    fonts.push(asset);
    const saved = await savePreferences({ fonts });
    if (!saved) throw new Error('A fonte foi enviada, mas os dados de sincronização ficaram pendentes. Tente novamente.');
    await applyFontAssets();
    return asset;
  }

  async function removeFont(id) {
    if (!user || !ready) throw new Error('Entre na sua conta para gerenciar fontes.');
    const fonts = Array.isArray(preferences.fonts) ? preferences.fonts.slice() : [];
    const asset = fonts.find(item => item && item.id === id);
    if (!asset) return false;
    const { error } = await client.storage.from(FONT_BUCKET).remove([asset.path]);
    if (error) throw error;
    await savePreferences({ fonts: fonts.filter(item => item.id !== id), fontFamily: preferences.fontFamily === asset.family ? '' : preferences.fontFamily });
    await applyFontAssets();
    return true;
  }

  async function startRealtime(owner) {
    if (channel) { try { await client.removeChannel(channel); } catch (_) {} channel = null; }
    channel = client.channel('caverna-user-data-' + owner)
      .on('postgres_changes', {
        event: '*', schema: 'public', table: 'app_user_data', filter: 'user_id=eq.' + owner
      }, payload => {
        const row = payload && (payload.new || payload.old);
        if (!row) return;
        dispatch('caverna:app-data-changed', {
          key: row.data_key,
          data: row.data || null,
          updatedAt: row.updated_at || null,
          eventType: payload.eventType
        });
        if (row.data_key !== 'preferences') return;
        const stamp = Date.parse(row.updated_at || '') || 0;
        if (stamp && stamp <= lastLocalWrite) return;
        if (payload.eventType === 'DELETE') return;
        applyPreferences(row.data || {}, true);
      })
      .subscribe((status, error) => {
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          console.warn('[CavernaCloud] Realtime indisponível:', error || status);
        }
      });
  }

  async function init() {
    const { data, error } = await client.auth.getSession();
    if (error) throw error;
    user = data.session && data.session.user || null;
    if (user) {
      ready = true;
      lastLocalWrite = 0;
      await loadPreferences();
      await startRealtime(user.id);
    } else {
      const cached = cacheRead();
      if (cached && cached.data) applyPreferences(cached.data, false);
    }
    client.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_OUT') {
        user = null;
        ready = false;
        preferences = {};
        if (channel) { try { client.removeChannel(channel); } catch (_) {} channel = null; }
        dispatch('caverna:cloud-auth-changed', { user: null });
      } else if (session && session.user && (!user || user.id !== session.user.id)) {
        user = session.user;
        ready = true;
        lastLocalWrite = 0;
        try { await loadPreferences(); await startRealtime(user.id); } catch (e) { console.error('[CavernaCloud] Erro ao carregar preferências:', e); }
        dispatch('caverna:cloud-auth-changed', { user });
      }
    });
    dispatch('caverna:cloud-ready', { user, ready });
    return { user, ready };
  }

  window.addEventListener('online', () => {
    if (!user || !ready) return;
    const cached = cacheRead();
    if (cached && cached.pending && cached.data) savePreferences(cached.data).catch(error => console.warn('[CavernaCloud] Nova tentativa de sincronização falhou:', error));
  });

  initPromise = init().catch(error => {
    console.warn('[CavernaCloud] Inicialização da nuvem falhou:', error);
    const cached = cacheRead();
    if (cached && cached.data) applyPreferences(cached.data, false);
    return { user: null, ready: false, error };
  });

  window.CavernaCloud = {
    client,
    ready: async () => { await initPromise; return { user, ready }; },
    getUser: () => user,
    getPreferences: () => clone(preferences),
    savePreferences,
    loadData,
    saveData,
    subscribeData,
    loadCadernoNotes,
    saveCadernoNote,
    deleteCadernoNote,
    subscribeCadernoNotes,
    uploadFont,
    removeFont,
    uploadPrivateAsset,
    downloadPrivateAsset,
    removePrivateAsset,
    subscribeCadernoItems,
    refreshFonts: applyFontAssets
  };
  document.querySelectorAll('iframe').forEach(frame => frame.addEventListener('load', applyFontAssets));
})();