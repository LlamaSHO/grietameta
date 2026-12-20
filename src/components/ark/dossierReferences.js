// Solo relaciones contrastadas en docs/ark-dosieres.md. La ilustración es de la especie base.
const parents = new Map([
  ['Chalk Golem', 'Rock Elemental'],
  ['Ice Golem', 'Rock Elemental'],
  ['Dire Polar Bear', 'Dire Bear'],
  ['Giant Queen Bee', 'Giant Bee'],
]);

export function buildDossiers(entries) {
  const sheets = new Map();
  for (const entry of entries) {
    if (!entry.v && entry.di2) sheets.set(entry.n, { tile: entry.di2, species: entry.n });
  }
  for (const [variant, base] of parents) {
    if (!sheets.has(variant) && sheets.has(base)) sheets.set(variant, sheets.get(base));
  }
  return sheets;
}

export function referenceFor(entry, sheets) {
  const shared = parents.has(entry.p) && sheets.get(entry.p);
  if (shared) return shared;
  return entry.di2 ? { tile: entry.di2, species: entry.v ? entry.b : entry.n } : sheets.get(baseName(entry)) ?? null;
}

const captures = {
  'DodoRex': '/images/ark/bestiario/ref/A_Dodorex.jpg',
  'GachaClaus': '/images/ark/bestiario/ref/GachaClaus_Image.jpg',
  'Iceworm': '/images/ark/bestiario/ref/Iceworm_Image.png',
  'Wyvern': '/images/ark/bestiario/ref/All_Wyvern.jpg',
  'Tropical Crystal Wyvern': '/images/ark/bestiario/ref/Crystal_Wyvern_Image.jpg',
  'Zombie Poison Wyvern': '/images/ark/bestiario/ref/Zombie_Poison_Wyvern_Image.jpg',
  'Zombie Lightning Wyvern': '/images/ark/bestiario/ref/Zombie_Lightning_Wyvern_Image.jpg',
  'Alpha Blood Crystal Wyvern': '/images/ark/bestiario/ref/Alpha_Blood_Crystal_Wyvern_Image.jpg',
  "Astrocetus": "/images/ark/referencias/640px-Astrocetus_Image.jpg",
  "Astrodelphis": "/images/ark/referencias/640px-Astrodelphis_image.png",
  "Bloodstalker": "/images/ark/referencias/640px-Bloodstalker_Image.jpg",
  "Crystal Wyvern": "/images/ark/referencias/640px-Ember_Crystal_Wyvern_Image.jpg",
  "Ferox": "/images/ark/referencias/640px-Ferox_Image.jpg",
  "Maewing": "/images/ark/referencias/640px-Maewing_image.png",
  "Magmasaur": "/images/ark/referencias/640px-Magmasaur_Image.jpg",
  "Noglin": "/images/ark/referencias/640px-Noglin_image.png",
  "Shadowmane": "/images/ark/referencias/640px-Shadowmane_image.png",
  "Voidwyrm": "/images/ark/referencias/640px-Voidwyrm_image.png",
  "Alpha Fire Wyvern": "/images/ark/bestiario/ref/Alpha_Fire_Wyvern_Image.jpg",
  "Blood Crystal Wyvern": "/images/ark/bestiario/ref/Blood_Crystal_Wyvern_Image.jpg",
  "Skeletal Fire Wyvern": "/images/ark/bestiario/ref/Bone_Fire_Wyvern_Image.jpg",
  "Corrupted Master Controller": "/images/ark/bestiario/ref/Corrupted_Master_Controller_Image.jpg",
  "Crystal Wyvern Queen": "/images/ark/bestiario/ref/Crystal_Wyvern_Queen_Image.jpg",
  "Forest Wyvern": "/images/ark/bestiario/ref/Forest_Wyvern_Image.jpg",
  "Ice Wyvern": "/images/ark/bestiario/ref/Ice_Wyvern.jpg",
  "Macrophage": "/images/ark/bestiario/ref/Macrophage_image.png",
  "Maeguana": "/images/ark/bestiario/ref/Maeguana_image.png",
  "Parakeet Fish School": "/images/ark/bestiario/ref/Parakeet_Fish_School_Image.jpg",
  "Summoner": "/images/ark/bestiario/ref/Summoner_image.png",
  "Tek Stryder": "/images/ark/bestiario/ref/Tek_Stryder_image.png",
  "Ember Crystal Wyvern": "/images/ark/referencias/640px-Ember_Crystal_Wyvern_Image.jpg"
};
const icons = {
  "Brute Tusoteuthis": "/images/ark/bestiario/ref/Brute_Tusoteuthis.png",
  "Khoron": "/images/ark/bestiario/ref/Khoron.png",
  "Silvanor": "/images/ark/bestiario/ref/Silvanor.png",
  "Spirit Direwolf & Spirit Dire Bear": "/images/ark/bestiario/ref/Spirit_Direwolf_&_Spirit_Dire_Bear.png",
  "Vitryon": "/images/ark/bestiario/ref/Vitryon.png",
  "Xeranox": "/images/ark/bestiario/ref/Xeranox.png",
  "Zuffin": "/images/ark/bestiario/ref/Zuffin.png"
};
const renders = {
  'Reaper King': '/images/ark/bestiario/ref/Reaper_King_Render.png',
  'X-Sabertooth Salmon': '/images/ark/bestiario/ref/X-Sabertooth_Salmon_Render.png',
};
const related = new Map([
  ['Yeti','Gigantopithecus'], ['Mobile:Eerie Yeti','Gigantopithecus'],
  ['Abominable Snowman','Gigantopithecus'], ["Santa's Big Helper",'Gigantopithecus'],
  ['Reindeer','Megaloceros'], ['Scrap Golem','Rock Elemental'], ['Reaper Prince','Reaper'],
  ['Pirate Dodo','Dodo'], ['Pirate Mesopithecus','Mesopithecus'], ['Pirate Pegomastax','Pegomastax'],
  ['Unicorn', 'Equus'], ['Polar Bear', 'Dire Bear'], ['Lava Elemental', 'Rock Elemental'],
  ['GachaClaus', 'Gacha'], ['Rhyniognatha Drone', 'Rhyniognatha'],
  ['Wandering King Titan', 'King Titan'], ['Malfunctioned Tek Stryder', 'Tek Stryder'],
  ['Mobile:Royal Griffin', 'Griffin'], ['Mobile:Eerie Diseased Leech', 'Leech'],
  ['Experimental Giganotosaurus', 'Giganotosaurus'], ['Jerboa Elf', 'Jerboa'],
  ['Pegomastax Grouch', 'Pegomastax'], ['Valentines Coelacanth', 'Coelacanth'],
  ["Slidy 'N Slippery Kairuku", 'Kairuku'], ['Rare X-Sabertooth Salmon', 'Sabertooth Salmon'],
  ['Golden Striped Megalodon', 'Megalodon'], ['Golden Striped Brute Megalodon', 'Megalodon'],
  ['Ghost Anglerfish (Summon Ghost Fish Skill)', 'Anglerfish'],
  ['Iceworm Male', 'Deathworm'], ['Iceworm Queen', 'Deathworm'],
  ['Pulmonoscorpius Monarch', 'Pulmonoscorpius'], ['Astral Pulmonoscorpius Monarch', 'Pulmonoscorpius'],
  ['Kirayli', 'Ovis'], ['Thanatos', 'King Titan'], ['Skeleton Snarer', 'Skeleton'],
  ['Skeleton Warden', 'Skeleton'], ['Abyssal Reaper Offspring', 'Reaper'],
]);

const aliases = new Map([
  ['Ankylo', 'Ankylosaurus'], ['Bronto','Brontosaurus'], ['Carno','Carnotaurus'],
  ['Stego','Stegosaurus'], ['Trike','Triceratops'], ['Dire Wolf','Direwolf'],
  ['Mosasaur','Mosasaurus'], ['T-Rex','Rex'], ['Megapiranha','Piranha'],
  ['Woolly Rhinoceros','Woolly Rhino'], ['Dunkeosteus','Dunkleosteus'],
  ['Salmon','Sabertooth Salmon'], ['Fire Wyvern','Wyvern'], ['Poison Wyvern','Wyvern'],
  ['Lightning Wyvern','Wyvern'], ['Titanomyrma Drone','Titanomyrma'], ['Titanomyrma Soldier','Titanomyrma'],
]);

function baseName(entry) {
  if (/Reaper King( Ghost)?$/.test(entry.p)) return 'Reaper';
  if (/^(Alpha|Beta|Gamma) Corrupted Master Controller$/.test(entry.p)) return 'Corrupted Master Controller';
  const name = entry.b.replace(/^(Lost |Astral |Revenant |Succumbed Revenant |Lightning (Infused )?|Malfunctioned )/, '').replace(/ Ghost$/, '');
  return related.get(entry.p) ?? parents.get(entry.p) ?? aliases.get(name) ?? name;
}

export function buildVisuals(entries) {
  const sheets = buildDossiers(entries);
  // Un mismo recorte puede aparecer en varias variantes con nombres distintos.
  const ant = entries.find(c => c.p === 'Titanomyrma Drone');
  if (ant?.di2) sheets.set('Titanomyrma', { tile: ant.di2, species: 'Titanomyrma' });
  const owner = new Map([...sheets.values()].map(sheet => [sheet.tile.join('/'), sheet]));
  const byPage = new Map(entries.map(c => [c.p, c]));
  return entries.map(entry => {
    const base = baseName(entry);
    const iconUrl = icons[entry.p];
    const borrowed = entry.ii < 0 && !iconUrl;
    const source = borrowed ? byPage.get(base) : entry;
    const family = /^Iceworm (Male|Queen)$/.test(entry.p) ? 'Iceworm' : base;
    const capture = captures[entry.p] || captures[family];
    const renderName = /Reaper King( Ghost)?$/.test(entry.p) ? 'Reaper King'
      : entry.p === 'Rare X-Sabertooth Salmon' ? 'X-Sabertooth Salmon' : null;
    const captureName = capture === captures['Crystal Wyvern'] ? 'Ember Crystal Wyvern'
      : entry.p === 'Tropical Crystal Wyvern' ? 'Crystal Wyvern'
      : captures[entry.p] ? entry.p : family;
    return {
      ...entry, n: entry.p.replace(/^Mobile:/, 'Móvil · '),
      reference: owner.get(entry.di2?.join('/')) ?? referenceFor(entry, sheets),
      capture, captureName, renderName, render: renders[renderName],
      ii: source?.ii ?? -1, iconUrl, iconName: borrowed ? base : entry.p,
    };
  });
}
