/* Últimas conversas, guardadas só neste navegador. Nada sai da página. */
(function (root) {
  const KEY = 'gecx-history-v1', MAX_SESSIONS = 20, MAX_MESSAGES = 200, REVISION_MS = 1200;

  // A voz manda a mesma fala várias vezes, cada vez mais completa.
  function samePhrase(before, after) {
    const a = before.toLowerCase(), b = after.toLowerCase(), shorter = Math.min(a.length, b.length);
    let same = 0;
    while (same < shorter && a[same] === b[same]) same++;
    return same >= shorter / 2;
  }

  function create(storage, { now = Date.now } = {}) {
    let current = null, available = false;
    try { storage.setItem(KEY + '-test', '1'); storage.removeItem(KEY + '-test'); available = true; } catch { /* Bloqueado. */ }

    function list() {
      if (!available) return [];
      try {
        const saved = JSON.parse(storage.getItem(KEY));
        return Array.isArray(saved)
          ? saved.filter(s => s && s.id && Array.isArray(s.messages) && s.messages.length && s.messages.every(m => m && typeof m.text === 'string'))
          : [];
      } catch { return []; }
    }

    function save() {
      // Relê antes de gravar: outra aba pode ter guardado uma conversa.
      let sessions = [current, ...list().filter(s => s.id !== current.id)]
        .sort((a, b) => b.startedAt - a.startedAt).slice(0, MAX_SESSIONS);
      while (sessions.length) {
        try { storage.setItem(KEY, JSON.stringify(sessions)); return; }
        catch { sessions = sessions.slice(0, -1); }
      }
    }

    function add(role, text, mode) {
      const clean = String(text || '').trim();
      if (!clean) return;
      const at = now();
      current ??= { id: at + '-' + Math.random().toString(36).slice(2, 8), startedAt: at, mode, messages: [] };
      const messages = current.messages, last = messages[messages.length - 1];
      let target;
      if (mode === 'voice') {
        // A última versão da fala pode chegar depois de o outro lado começar.
        target = messages.slice(-2).reverse().find(m => m.voice && m.role === role && samePhrase(m.text, clean));
        if (!target && role === 'user' && last?.voice && last.role === role && at - last.at < REVISION_MS) target = last;
      }
      if (target) { target.text = clean; target.at = at; }
      else messages.push({ role, text: clean, at, ...(mode === 'voice' ? { voice: true } : {}) });
      if (messages.length > MAX_MESSAGES) messages.splice(0, messages.length - MAX_MESSAGES);
      // Sem armazenamento, a conversa atual vale só até fechar a página.
      if (available) save();
    }

    return {
      available, list, add, get currentId() { return current?.id ?? null; },
      get messages() { return current ? current.messages : []; },
      begin() { current = null; },
      clear() { current = null; try { storage.removeItem(KEY); } catch { /* Bloqueado. */ } },
    };
  }

  root.GecxHistory = { create };
})(typeof window === 'undefined' ? globalThis : window);
