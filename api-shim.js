// Reemplaza preload.js de Electron: misma interfaz window.electronAPI, ahora vía fetch
(() => {
  const cb = { upd: [], err: [], inv: [], reg: [] };
  const post = async (url, body, ok) => {
    try {
      const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'Error');
      ok(j);
    } catch (e) { cb.err.forEach(f => f(e.message)); }
  };
  window.electronAPI = {
    sendScannedData: d => post('/api/scan', d, () => cb.upd.forEach(f => f(d))),
    deleteProduct: d => post('/api/delete', d, () => cb.upd.forEach(f => f({ ...d, action: 'deleted' }))),
    sendRegistroUnidades: d => post('/api/registro', d, () => cb.reg.forEach(f => f(d))),
    requestInventarioData: async () => {
      try { const r = await fetch('/api/inventario'); if (!r.ok) throw 0; const j = await r.json(); cb.inv.forEach(f => f(j)); }
      catch { cb.err.forEach(f => f('Error al cargar el inventario')); }
    },
    onUpdateScannedData: f => cb.upd.push(f),
    onScanError: f => cb.err.push(f),
    onRegistroUnidadesError: f => cb.err.push(f),
    onUpdateRegisteredUnidades: f => cb.reg.push(f),
    onInventarioData: f => cb.inv.push(f),
    openResultadoWindow: () => window.open('resultado.html', '_blank'),
    openLotesWindow: () => window.open('lotes.html', '_blank'),
    loadIndex: () => { location.href = 'index.html'; }
  };
})();
