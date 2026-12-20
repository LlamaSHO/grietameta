import { useI18n } from 'vue-i18n'

// Los enlaces guardados conservan su URL al cambiar de idioma.
const english = {
  "Campeones y builds": "Champions and builds",
  "Objetos, misiones y mapas": "Items, quests and maps",
  "Santuarios y semillas": "Shrines and seeds",
  "Pokédex y tipos": "Pokédex and types",
  "Criaturas y engramas": "Creatures and engrams",
  "Saga y guía de Unity": "Series and Unity guide",
  "Mapas de Black Ops": "Black Ops maps",
  "Santuarios": "Shrines",
  "Mi primera partida": "My first game",
  "Objetos": "Items",
  "Semillas": "Seeds",
  "Misiones": "Quests",
  "Tipos": "Types",
  "Mapa de Kanto": "Kanto map",
  "Habilidades": "Abilities",
  "Criaturas": "Creatures",
  "Engramas": "Engrams",
  "Recursos": "Resources",
  "Mapas": "Maps",
  "Noticias": "News",
  "Enemigos": "Enemies",
  "Campeones": "Champions",
  "Guías": "Guides",
  "Raíces": "Lightroots",
  "Armaduras": "Armor",
  "Conjuntos": "Armor sets",
  "Mecánicas": "Mechanics",
  "Kanto al 100 %": "100% Kanto",
  "Competitivo": "Competitive",
  "Equipo": "Team",
  "Planos de mapas": "Map layouts",
  "Buscar mapas": "Find maps",
  "Historia del Aether": "Aether story",
  "Personajes clave": "Key characters",
  "Tripulaciones": "Crews",
  "Glosario": "Glossary",
  "Runas, objetos y habilidades": "Runes, items and abilities",
  "Tipos, estadísticas y evoluciones": "Types, stats and evolutions",
  "7 etapas para empezar en The Island": "7 steps to get started on The Island",
  "Consulta las fichas de los ARC": "Browse ARC profiles",
  "Mapas de Black Ops 1": "Black Ops 1 maps",
  "Mapas de Black Ops 2": "Black Ops 2 maps",
  "Mapas de Black Ops 3": "Black Ops 3 maps",
  "Mapas de Black Ops 4": "Black Ops 4 maps"
}

export function useHomeText() {
  const { t, locale } = useI18n()
  const label = text => locale.value === 'en' && Object.hasOwn(english, text) ? english[text] : text
  return { t, label }
}
