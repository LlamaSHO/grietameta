/* Los 9 juegos del sitio tal y como salen en el menú «Juegos», en la barra
   inferior del móvil y en la portada (diseño: Main.dc.html).
   El orden, las imágenes y los textos cortos están aquí; la ruta, el estado y el
   nombre salen de src/data/games.json cuando el juego existe allí. Los juegos
   que no están en games.json (Resident Evil, Rust) son «Próximamente» y no
   tienen enlace. */

import { computed } from "vue";
import data from "@/data/games.json";
import {statusKey} from "@/services/gameStatus";
export {statusKey};

const cards = [
  { slug: "lol", name: "League of Legends", small: "Tier list y builds", accent: "#D9B56E", img: "https://ddragon.leagueoflegends.com/cdn/img/champion/splash/Ahri_0.jpg" },
  { slug: "arc-raiders", name: "ARC Raiders", small: "Objetos, misiones y mapas", accent: "#FF6A3D", img: "/images/arc-raiders/bots/arc_the_queen.webp" },
  { slug: "zelda-totk", name: "Zelda: Tears of the Kingdom", small: "Mapa, semillas y santuarios", accent: "#4FE0B6", img: "/images/zelda/hyrule.jpg" },
  { slug: "pokemon", name: "Pokémon", small: "Pokédex, tipos y meta", accent: "#FFCB3D", img: "/images/home/art-25.webp", mon: true },
  { slug: "ark", name: "ARK", small: "Dinos, mapas y bases", accent: "#62B43C", img: "/images/home/hero-ark.webp" },
  { slug: "assassins-creed", name: "Assassin's Creed", small: "La saga y la guía de Unity", accent: "#E8E2D0", img: "/images/home/ac-saga.webp" },
  { slug: "cod-zombis", name: "Call of Duty", small: "Zombis de Black Ops 1 a 4", accent: "#FF7A1A", img: "/images/home/cod-bo1.webp" },
  { slug: "resident-evil", name: "Resident Evil", small: "Mapas, puzles y cajas fuertes", accent: "#E2364B", img: "/images/home/hero-re.webp", url: null, status: "soon", createdAt: "2026-11-25", short: "RE", aliases: ["resident evil", "re", "biohazard", "capcom"] },
  { slug: "rust", name: "Rust", small: "Monumentos y calculadora de raid", accent: "#CE422B", img: "/images/home/hero-rust.webp", url: null, status: "soon", createdAt: "2026-11-25", short: "Rust", aliases: ["rust", "facepunch", "raid"] },
];

// Las fechas corresponden al primer registro de la sección en Git.
export const CATALOG = cards.map(card => {
  const game = data.games.find(g => g.slug === card.slug);
  return game ? { ...game, ...card } : card;
}).sort((a, b) => {
  const order = game => game.status === "soon" ? 2 : game.status === "building" ? 1 : 0;
  return order(a) - order(b);
});

export function statusLabel(game) {
  return { live: "Disponible", new: "Nuevo", soon: "Próximamente", building: "En construcción" }[statusKey(game)];
}

export function useCatalog() {
  const games = computed(() => CATALOG);
  const available = computed(() => games.value.filter(g => g.url && g.status !== "soon").length);
  return { games, available };
}
