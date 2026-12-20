// El estado editorial tiene prioridad sobre la novedad de una sección.
export const NEW_DAYS = 14;

export function statusKey(game, now = Date.now()) {
  if (game.status === "soon" || game.status === "building") return game.status;
  const age = now - Date.parse(game.createdAt);
  return age >= 0 && age < NEW_DAYS * 86400000 ? "new" : "live";
}
