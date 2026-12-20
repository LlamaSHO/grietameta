// Estos conjuntos alimentan únicamente las vistas de desarrollo de LoL.
const developmentOnly = new Set(['lol/esports', 'lol/noticias']);
export const isPublicDataset = id => !developmentOnly.has(id);
