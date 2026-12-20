// Los pares observados proceden de timelines. Las ideas editoriales no llevan métricas.
const malphite = {
  armor: ['Tanque físico', [3068, 3075, 3110], 3047, 'Para aguantar ataques básicos y reducir las curaciones del rival.'],
  magic: ['Resistencia mixta', [3068, 2504, 3110], 3111, 'Combina armadura y resistencia mágica frente a daño mixto.'],
  ap: ['Ráfaga AP', [3118, 4645, 3157], 3020, 'Busca una entrada con la definitiva y reserva Zhonya para sobrevivir después.'],
  haste: ['AP y utilidad', [3118, 3157, 3135], 3158, 'Para iniciar peleas y ganar tiempo mientras llega tu equipo.'],
  hit: ['AP al impacto', [3115, 2510, 3157], 3020, 'Prueba intercambios largos con la W. Sacrificas resistencia por daño sostenido.'],
  peel: ['Protección', [3050, 3190, 3109], 3158, 'Juega cerca de tu tirador y guarda la definitiva para frenar una entrada.'],
};
const byLane = {
  TOP: ['armor','magic','ap'], JUNGLE: ['hit','haste','armor'], MIDDLE: ['ap','haste','magic'],
  UTILITY: ['peel','armor','ap'], BOTTOM: ['ap','hit','armor'],
};

// Guía editorial por posición. Solo se proponen objetos del propio campeón.
const preferences = {
  TOP: [3153,3075,3053,6333,3068,3110,2504,3157,3135],
  MIDDLE: [3118,4645,3089,3157,3031,3153,3135,3142],
  BOTTOM: [3031,3036,3033,3094,3089,3135,3153],
  JUNGLE: [6631,3748,3074,3073,3153,3152,3118,3068,3157],
  UTILITY: [3190,3107,3109,3050,4005,3504,3116,3157,3118]
};

export function buildRoutes(base, raw, id, lane, catalog) {
  if (!base) return [];
  const routes = [];
  function add(name, core, note, extra = {}) {
    if (!core.length || core.some(i => !i)) return;
    const key = core.slice(0,2).map(i => i.id).join('-');
    if (routes.some(r => (r.key === key && (r.observed || extra.experimental)) || (extra.experimental && r.key === 'idea-'+key))) return;
    routes.push({ ...base, key: extra.experimental ? 'idea-'+key : key, name, core, note, ...extra });
  }
  for (const pair of raw?.routes?.[lane] || []) {
    const items = pair.items.map(item => catalog.get(Number(item.id)));
    add(pair.items[0].name, items, 'Primeros dos objetos completados en esta posición, sin contar botas. Inicio y botas son globales.', {
      observed: pair, situational: base.situational.filter(i => !pair.items.some(p => p.id === i.id))
    });
  }
  if (id === 'malphite' && byLane[lane]) {
    for (const key of byLane[lane]) {
      const [name, ids, boots, note] = malphite[key];
      const starter = lane === 'JUNGLE' ? [catalog.get(1102)].filter(Boolean) : lane === 'UTILITY' ? [] : base.starter;
      add(name, ids.map(n => catalog.get(n)), note, { experimental:true, starter, boots:[catalog.get(boots)].filter(Boolean), situational:[] });
    }
  }
  if (id !== 'malphite' && preferences[lane]) {
    const pool = [...base.core.slice(2), ...base.situational];
    const focus = preferences[lane].map(n => pool.find(i => Number(i.id) === n)).find(Boolean);
    const jungle = [1101,1102,1103];
    let starter = base.starter.filter(i => jungle.includes(Number(i.id)) === (lane === 'JUNGLE'));
    if (!starter.length && lane === 'JUNGLE') starter = [catalog.get(1102)].filter(Boolean);
    if (lane === 'UTILITY') starter = [];
    if (focus || lane === 'JUNGLE' || lane === 'UTILITY') {
      const core = focus ? [base.core[0],focus] : base.core;
      add(focus?.name || 'Inicio adaptado',core,'Selección editorial a partir de las compras globales del campeón.', {
        experimental:true, starter, situational:base.situational.filter(i => i !== focus)
      });
    }
  }
  add('Más comprados', base.core, 'Objetos frecuentes de todas las posiciones. El orden es una estimación.');
  for (const choice of base.situational) {
    add(choice.name, [base.core[0], choice], 'Variante con un objeto situacional. No hay una muestra conjunta para esta combinación.', {
      experimental:true, situational:base.situational.filter(i => i.id !== choice.id)
    });
  }
  if (routes.length < 3 && base.core.length >= 3) {
    for (const [first, second] of [[0,2],[1,2]]) {
      const pair = [base.core[first], base.core[second]];
      add(pair[0].name+' + '+pair[1].name, pair, 'Variante de dos objetos frecuentes para adelantar la tercera compra.', { experimental:true });
      if (routes.length >= 3) break;
    }
  }
  return routes.slice(0, 4);
}
