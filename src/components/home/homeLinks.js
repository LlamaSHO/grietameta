import { games } from '@/data/games.json'

const art={
 lol:['lol/yasuo-splash.webp','Campeones y builds','70%'],
 'arc-raiders':['arc-raiders/bots/arc_the_queen.webp','Objetos, misiones y mapas','55%'],
 'zelda-totk':['zelda/hyrule.jpg','Santuarios y semillas','50%'],
 pokemon:['home/art-10035.webp','Pokédex y tipos','50%'],
 ark:['ark/fondos/rex.webp','Criaturas y engramas','60%'],
 'assassins-creed':['home/ac-saga.webp','Saga y guía de Unity','50%'],
 'cod-zombis':['home/cod-bo1.webp','Mapas de Black Ops','22%']
}
export const list=Object.keys(art).map(slug=>{
 const g=games.find(g=>g.slug===slug), [img,desc,pos]=art[slug]
 return {...g,img:'/images/'+img,desc,pos,title:slug==='zelda-totk'?'Zelda TOTK':slug==='ark'?'ARK':slug==='cod-zombis'?'Call of Duty':g.name}
})
export const entries=[
 [0,'Yasuo','/lol/campeon/Yasuo'],[2,'Santuarios','/zelda/santuarios'],[3,'Pokédex','/pokemon/pokedex'],
 [4,'Mi primera partida','/ark/mi-primera-partida'],[1,'Objetos','/arc-raiders/objetos'],
 [0,'Builds','/lol/builds'],[0,'Tier list','/lol#tierlist'],[2,'Semillas','/zelda/semillas'],[2,'Misiones','/zelda/misiones'],
 [3,'Tipos','/pokemon/tipos'],[3,'Mapa de Kanto','/pokemon/kanto/mapa'],[3,'Habilidades','/pokemon/habilidades'],
 [4,'Criaturas','/ark/criaturas'],[4,'Engramas','/ark/engramas'],[4,'Recursos','/ark/recursos'],
 [1,'Mapas','/arc-raiders/mapas'],[1,'Misiones','/arc-raiders/misiones'],[5,'Unity','/assassins-creed/unity'],
 ...['','-2','-3','-4'].map((s,i)=>[6,'Black Ops '+(i+1),'/cod-zombis/black-ops'+s]),
 ...(import.meta.env.DEV ? [[0,'Noticias','/lol/noticias'],[0,'Esports','/lol/esports']] : []),
 [1,'Enemigos','/arc-raiders/enemigos'],
 [0,'Campeones','/lol#campeones'],[4,'Guías','/ark/guias'],
 [2,'Raíces','/zelda/raices'],[2,'Armaduras','/zelda/armaduras'],[2,'Conjuntos','/zelda/conjuntos'],
 [3,'Mecánicas','/pokemon/mecanicas'],[3,'Kanto','/pokemon/kanto'],[3,'Kanto al 100 %','/pokemon/kanto/100'],
 [3,'Competitivo','/pokemon/competitivo'],[3,'Showdown','/pokemon/competitivo/showdown'],[3,'Equipo','/pokemon/competitivo/equipo'],
 [6,'Planos de mapas','/cod-zombis/planos'],[6,'Buscar mapas','/cod-zombis#buscar'],
 [6,'Historia del Aether','/cod-zombis#historia'],[6,'Personajes clave','/cod-zombis#clave'],
 [6,'Tripulaciones','/cod-zombis#personajes'],[6,'Glosario','/cod-zombis#basico'],
 ...['','-2','-3','-4'].map((suffix,i)=>[6,'Mapas de Black Ops '+(i+1),'/cod-zombis/black-ops'+suffix+'#mapas'])
].map(([i,title,url])=>({...list[i],title,url,desc:list[i].title}))
export const all=[...list,...entries]

// Los enlaces estables permiten reabrir una guía sin descargar su contenido en portada.
export const arkGuides = {
  "primer-dia": "Tu primer día en The Island",
  "base-paja-madera": "De refugio de paja a base de madera",
  "doma-ko-pasiva": "Doma por KO o doma pasiva",
  "narcoticos-kibble": "Narcóticos, tranquilizantes y kibble",
  "ubicacion-island": "Dónde construir en The Island",
  "base-defendible": "Diseña una base defendible",
  "cultivos-fertilizante": "Bayas, cultivos e invernadero",
  "granja-metal": "Ruta eficiente para farmear metal",
  "cristal-obsidiana-petroleo": "Cristal, obsidiana y petróleo",
  "agua-electricidad": "Agua y electricidad en la base",
  "cria-impronta": "Cría: apareamiento, incubación e impronta",
  "merece-torretas": "¿Merecen la pena las torretas automáticas?",
  "merece-fabricante": "Qué automatizar y qué puedes aplazar"
}
