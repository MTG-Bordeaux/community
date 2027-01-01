# MTG Bordeaux — site de la communauté

Site statique du [Microsoft Tech Group: Bordeaux](https://www.meetup.com/mtg-bordeaux/) : événements, talks, speakers et replays. Construit avec Nuxt, Nuxt UI et Nuxt Content.

## Développement

```bash
pnpm install
pnpm dev        # serveur de développement
pnpm generate   # site statique dans .output/public
pnpm test       # tests hors ligne des outils WebMCP
```

## Contenu

| Fichier | Contenu |
| --- | --- |
| `content/meetups/events.yml` | Les événements : date, lieu, partenaires, replay, ordre des talks |
| `content/talks/<id>.<slug>.yml` | Un talk : titre, résumé, événement (`meetup`), replay |
| `content/speakers/<id>.<slug>.yml` | Un speaker : rôle, entreprise, réseaux, ids de ses `talks` |
| `public/companies`, `public/speakers` | Logos et photos |

Chaque événement, talk et speaker a sa page (`/events/<id>`, `/talks/<id>`, `/speakers/<slug>`), prérendue à la génération.

### Logos d'entreprises

Un nouveau logo est affiché sur une tuile claire dans les deux thèmes. S'il est blanc, noir, ou lisible sur fond clair comme sombre, déclarez-le dans `app/utils/logos.ts` pour qu'il s'adapte au thème. Un logo qui a une version officielle distincte pour fond clair (comme Pulumi) la déclare dans `LIGHT_MODE_VARIANTS`.

## WebMCP

Le site expose des outils en lecture seule aux agents du navigateur via [WebMCP](https://developer.chrome.com/docs/ai/webmcp) (`document.modelContext`), sans serveur ni dépendance :

| Outil | Résultat |
| --- | --- |
| `list-events`, `get-event` | Les meetups (filtres : mots, année, à venir/passés) et le détail d'un meetup |
| `search-talks`, `get-talk` | Les talks (mots du titre, du résumé, speaker, année, avec replay) et le détail d'un talk |
| `list-speakers`, `get-speaker` | Les speakers (mots, entreprise) et le détail d'un speaker |
| `get-community-info` | Présentation du groupe, liens, compteurs, prochain et dernier événement |
| `get-current-page` | La page ouverte et l'événement, le talk ou le speaker qu'elle montre |

- `server/routes/webmcp/index.json.get.ts` génère le catalogue public `/webmcp/index.json` à la construction. Tout ce qu'il contient est public : n'y ajoutez rien de privé.
- `shared/webmcp/tools.ts` définit les outils ; `app/plugins/webmcp.client.ts` ne charge ce module que si le navigateur fournit l'API native. Le catalogue n'est téléchargé qu'au premier appel d'un outil.
- Les réponses sont du JSON limité à 4 000 caractères, par pages de 5 éléments (10 au plus). Repassez `nextOffset` tel quel pour la page suivante ; `trimmed` signale une réponse raccourcie. La recherche porte sur le texte, pas sur le contenu des vidéos.

### Essayer

WebMCP est expérimental. Dans Edge ou Chrome récent, activez `edge://flags/#enable-webmcp-testing` (ou `chrome://flags/#enable-webmcp-testing`), relancez, ouvrez le site, puis dans la console :

```js
const tools = await document.modelContext.getTools()
const search = tools.find(tool => tool.name === 'search-talks')
JSON.parse(await document.modelContext.executeTool(search, { query: 'copilot', limit: 3 }))
```

Les outils apparaissent aussi dans DevTools, onglet **Application > WebMCP**.
