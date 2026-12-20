# GrietaMeta

Web de guías y estadísticas de videojuegos (League of Legends, ARC Raiders y
Zelda: Tears of the Kingdom), hecha con **Vue 3 + Vite + Vue Router** y
desplegada en Vercel. Los usuarios irán en **Firebase** (Authentication +
Cloud Firestore).

## Puesta en marcha

Antes de nada, copia `.env.example` como `.env` y rellena la configuración de
Firebase (Consola de Firebase → Configuración del proyecto → Tus apps). El
`.env` no se sube al repositorio. En Vercel, las mismas variables
`VITE_FIREBASE_*` van en **Settings → Environment Variables**.

```bash
npm install
npm run dev       # servidor de desarrollo en http://localhost:5173
npm run build     # genera la web en dist/
npm run preview   # sirve dist/ para probar el build
```

## Estructura

```
├── index.html                 # entrada de Vite (fuentes, AdSense, <div id="app">)
├── src/
│   ├── main.js                # arranca Vue + router
│   ├── App.vue                # nav + <RouterView> + footer, navegación sin recargar
│   ├── router/index.js        # rutas, títulos y redirecciones de URLs antiguas
│   ├── views/                 # una vista por página
│   │   ├── HomeView.vue       #   /             portada: elige tu juego
│   │   ├── LolView.vue        #   /lol          League of Legends (hub)
│   │   ├── lol/               #   /lol/campeon/:id  ficha de campeón
│   │   ├── arc-raiders/       #   /arc-raiders (hub), /arc-raiders/{objetos,misiones,enemigos},
│   │   │                      #   /arc-raiders/mapas/:mapa
│   │   ├── ZeldaView.vue      #   /zelda        hub con mapa interactivo e información
│   │   ├── zelda/             #   /zelda/{santuarios,semillas,misiones,armaduras,conjuntos}
│   │   ├── premium/, account/ #   /premium, /cuenta, /cuenta/premium
│   │   ├── legal/             #   /privacidad, /publicidad
│   │   ├── LoginView.vue      #   /login        iniciar sesión, crear cuenta, recuperar contraseña
│   │   ├── ContactView.vue    #   /contacto
│   │   └── CheckoutSuccessView.vue  # /exito (vuelta de Stripe)
│   ├── components/            # piezas reutilizables (una carpeta por zona: home, lol, arc, zelda…)
│   │   ├── nav/               #   nav central (SiteNav) + cuenta + nav de cada juego (games/)
│   │   ├── maps/PanZoomMap.vue #  visor de mapas con arrastre y zoom (Zelda y ARC)
│   │   ├── brand/GmMark.vue   #   marca GM (mini y animada)
│   │   └── SiteFooter.vue     #   footer común
│   ├── composables/           # lógica Vue reutilizable (sesión, datos de LoL, progreso de Zelda)
│   ├── services/              # todo lo que se consume de fuera
│   │   ├── firebase/          #   app, auth (usuarios), users (perfiles) y progreso de Zelda
│   │   ├── riotStats.js, lol/ #   estadísticas de LoL + Data Dragon
│   │   ├── arcRaiders.js      #   datos e imágenes de ARC Raiders
│   │   ├── arcMaps.js         #   puntos de misión y zonas de enemigos por mapa
│   │   ├── games.js           #   catálogo de juegos
│   │   ├── contact.js         #   formulario de contacto (api/contact)
│   │   └── premium.js         #   Stripe, vía las funciones de /api
│   ├── data/                  # datos que van dentro del código (Zelda: guía y mapa)
│   └── assets/styles/         # CSS global y uno por vista (styles/views/)
├── public/                    # se sirve tal cual
│   ├── data/                  # JSON (games.json, champion-stats.json, arc-raiders/)
│   └── images/                # games/, arc-raiders/{items,bots,maps}/, zelda/
├── api/                       # funciones serverless de Vercel (ver abajo)
├── tools/                     # scripts de mantenimiento (Riot, ARC, Firebase)
├── data/raw-stats.json.gz     # estado interno del Action de Riot (no se sirve)
├── firebase.json, firestore.rules, .firebaserc
└── vercel.json
```

### Cómo están hechas las vistas

Las páginas son componentes Vue. Cada vista se apoya en componentes de su zona en
`src/components/<zona>/` con sus estilos en `<style scoped>`. Los pocos CSS
que quedan en `src/assets/styles/views/<vista>.css` (listas de ARC) se
encierran solos en `.view-<vista>` gracias a `postcss.config.js`, para que no
afecten a otras páginas.

### Nav y footer

`App.vue` pinta en todas las páginas el nav central
(`components/nav/SiteNav.vue`: logo · buscador de juegos · Premium y cuenta) y
el footer (`components/SiteFooter.vue`). Cada ruta indica su juego en
`meta.game`; con eso el nav añade debajo la barra de ese juego
(`components/nav/games/`) y el footer pone su aviso legal. Para un juego
nuevo: crea su componente en `components/nav/games/`, regístralo en
`games/index.js` y pon `meta.game` en sus rutas.

Para añadir un juego basta con añadirlo a `public/data/games.json` (y crear
su vista y su ruta en `src/router/index.js`).

### `services/` y `api/`

`src/services/` es lo que la web consume de fuera: Firebase, los JSON de
datos, Data Dragon de Riot y las funciones de `/api`.

`api/` son las **funciones serverless de Vercel** (proxy de MetaForge para
ARC Raiders y Stripe). Tienen que llamarse `api/` porque es la carpeta que
Vercel convierte en funciones; guardan las claves secretas, así que no pueden
ir en el navegador.

## Usuarios con Firebase

- `src/services/firebase/app.js`: conexión con Firebase; lee la configuración
  de las variables `VITE_FIREBASE_*` del `.env`.
- `src/services/firebase/auth.js`: `register`, `login`, `logout`,
  `resetPassword`, `onUserChange`.
- `src/services/firebase/users.js`: perfil en Firestore, colección `users`
  (un documento por usuario, con el mismo id que su cuenta).
- `src/composables/useAuth.js`: estado de sesión compartido (usuario, perfil,
  `isPremium`). Firebase se carga en segundo plano.
- **Premium:** un usuario es premium si su perfil tiene `is-premium` con al
  menos un elemento (da igual cuál). Si el campo no existe o la lista está
  vacía, no lo es (`src/services/userStatus.js`).
- `firestore.rules`: cada usuario solo lee y edita su perfil y no puede
  ponerse ni cambiarse `role` ni `is-premium`. Se publican con
  `firebase deploy --only firestore:rules`.

Usuarios de prueba: `npm run seed:users` crea varias cuentas (Auth +
perfil). Las credenciales se guardan en `tools/seed/test-users.local.json`,
que no se sube al repositorio.

## Estadísticas reales de Riot Games

La vista de LoL intenta cargar `/data/champion-stats.json` al entrar. Si
existe, usa esos winrate/pickrate/banrate reales; si no existe, se queda con
los datos ilustrativos de siempre. **La web nunca se rompe por esto.**

`public/data/champion-stats.json` lo genera y actualiza solo el GitHub
Action `.github/workflows/update-riot-stats.yml` (cada 6 horas), ejecutando
`tools/fetch-riot-stats.mjs`. Para activarlo:

1. Consigue una clave en <https://developer.riotgames.com> (inicia sesión
   con tu cuenta de Riot). La "Development API Key" caduca cada 24h; para no
   tener que tocarla nunca, solicita una **Personal API Key** desde
   "REGISTER PRODUCT" en el mismo panel.
2. En GitHub: **Settings → Secrets and variables → Actions → New repository
   secret**, nombre `RIOT_API_KEY`, pega tu clave.
3. Listo. El Action hace commit de `public/data/champion-stats.json` y
   `data/raw-stats.json.gz` si hay cambios, y Vercel redespliega solo.
4. Para forzar una ejecución manual: pestaña **Actions** del repo →
   "Actualizar estadísticas de Riot" → **Run workflow**.
5. Para probarlo en tu máquina:
   ```
   RIOT_API_KEY=RGAPI-tu-clave npm run stats:riot
   ```

**Qué son realmente estos datos:** una muestra de partidas clasificatorias
de EUW, no el 100% de las partidas del juego (eso requeriría una
"Production Key" de Riot). Es el mismo enfoque que usan la mayoría de sitios
de estadísticas no oficiales. Los campeones con poca muestra conservan el
dato ilustrativo hasta que el Action acumule suficientes partidas suyas.

### Builds y runas reales

Además de winrate/pickrate/banrate, el script calcula por campeón: objeto
inicial, botas, núcleo en el **orden real de compra** y objetos
situacionales, usando el *Timeline* de cada partida (se descuenta si el
jugador deshizo una compra). También calcula la combinación de runas más
usada. Los nombres se piden en español (`es_ES`) a Data Dragon.

Un campeón solo recibe build real si aparece en al menos 5 partidas de la
muestra; si no, conserva el build ilustrativo en esa parte concreta.

### Acumulación entre ejecuciones

El script no empieza de cero cada vez: guarda sus contadores en
`data/raw-stats.json.gz` (el Action lo sube junto a `champion-stats.json`)
y en cada ejecución suma las partidas nuevas. Cuando detecta un parche nuevo
(por el `gameVersion` de las partidas) reinicia el acumulado, porque mezclar
metas distintos daría estadísticas falsas.

Para forzar un reinicio manual, borra `data/raw-stats.json.gz` del repo y
vuelve a lanzar el workflow.

## Datos de ARC Raiders

`tools/build-arc-data.py` regenera `public/data/arc-raiders/*.json` y las
imágenes de `public/images/arc-raiders/` a partir del
[Proyecto de datos ARC](https://github.com/RaidTheory/arcraiders-data)
(licencia MIT). Instrucciones dentro del propio script.

## Despliegue en Vercel

### Preview con Supabase

1. En local, usa `.env.production.local` para el catálogo. En Vercel configura
   **Preview** con `VITE_DATOS=supabase`, `VITE_SUPABASE_URL`,
   `VITE_SUPABASE_PUBLISHABLE_KEY` y la configuración web `VITE_FIREBASE_*`
   de `.env.example`. Firebase sigue gestionando cuentas y progreso. No pongas
   credenciales administrativas en variables VITE ni habilites pagos reales.
2. Ejecuta `npm run build:preview`. Comprueba todos los contenidos y versiones
   de `catalogo_juegos` y compila sin publicar. Revisa la SPA con `npm run preview`.
   Las funciones de api/ necesitan una prueba adicional en Vercel.
3. Confirma el proyecto que sirve el dominio en el equipo llama-sho. Hay varios
   proyectos conectados al mismo repositorio. Usa `vercel link --team llama-sho --project NOMBRE_CONFIRMADO`
   una sola vez. Comprueba el destino en `.vercel/project.json`.
4. Ejecuta `vercel deploy --target=preview --scope llama-sho`. El prebuild
   repite la verificación cuando VERCEL_ENV vale preview. Comprueba las rutas
   directas, las funciones y el inicio de sesión antes de considerar producción.

El esquema está en `supabase/migrations/`. Cuando cambien los JSON, sincroniza
el catálogo antes de la preview. El proceso de Riot aún publica en Firestore.

### Comprobación del índice

Antes de publicar, ejecuta `npm run build` y `npm run check:catalogo` desde
la raíz. El segundo comando valida los JSON y compara sus versiones con el índice
del proveedor elegido como visitante, sin escribir ni usar una cuenta de servicio.
Usa las variables VITE del entorno de producción local. Confirma que el proyecto
coincide con el configurado en Vercel. Un 403 requiere revisar la lectura de
`datos/_indice` y las reglas activas antes de publicar. La comprobación no
descarga cada documento ni valida sus permisos individuales.
Para validar únicamente los JSON sin red usa `npm run check:catalogo -- --local`.

`vercel.json` ya indica que es un proyecto Vite (`npm run build`, salida en
`dist/`), redirige las URLs antiguas (`/juegos`, `/index.html`,
`/privacidad.html`…) y envía el resto de rutas a la SPA.

- **Con GitHub:** cada `git push` a la rama principal redespliega solo.
- **Con la CLI:** `npm install -g vercel`, `vercel` (preview) y
  `vercel --prod` (producción).

Para un dominio propio: **Settings → Domains → Add** en el panel del
proyecto en Vercel.

## AdSense

El script de AdSense se carga una vez en `index.html` para todo el sitio.
Los bloques de anuncio están en `src/views/LolView.vue` (`data-ad-slot`).
