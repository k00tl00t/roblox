1. Micro-checks rapides (pour être sûr qu’on est sync)

Je pars sur ces hypothèses pour le blueprint :

Type de RPG 2D

Style RPG Maker-like :

tuiles 16x16 / 32x32,

map tile-based (bureau vu du dessus, personnages qui se déplacent case par case).

On utilise des templates open-source / gratuits (itch.io, opengameart, etc.) comme premier tileset + sprites.

Moteur / techno front

Front = React + TypeScript (shell SaaS, UI, panneaux, login, etc.)

Le jeu 2D = canvas avec Phaser 3 intégré dans le front (un composant <GameCanvas />).

Donc pas juste du CSS : vrai rendu 2D mais minimaliste.

“L’outil va trouver des templates RPG sur internet”

Pour le MVP, je suppose :

pas d’auto-scraping magique de tout le web,

mais soit :

un champ où tu colles une URL d’un pack de tiles,

soit quelques templates préconfigurés que tu as choisis à la main après recherche.

Plus tard, tu pourras automatiser la recherche via ton web_search.

Je construis le blueprint avec ça en tête.

2. Vue d’ensemble du MVP (version avec vrai RPG 2D)

Objectif MVP :

Un écran de jeu :

Map RPG 2D (bureau / petite zone).

Agents = personnages qui se déplacent.

Ils parlent entre eux via bulles + log.

En backend :

Boucle d’agent (LLM via OpenRouter),

Un seul tool : web_search (appel Google / SerpAPI / autre),

RAG simple (mémoire par agent),

Système d’énergie (crédits).

Architecture globale :

Frontend

React + TypeScript

Composant Phaser <GameCanvas /> pour la map + agents

UI overlay pour :

liste d’agents,

énergie,

logs de conversation,

debug / “pensées internes”.

Backend

Node.js + TypeScript + Express

PostgreSQL (+ pgvector pour RAG)

Services :

AgentEngine (boucle d’agent),

LLMService (OpenRouter),

WebSearchService (appel moteur de recherche),

RagService,

EnergyService.

3. Frontend : jeu RPG 2D minimal avec Phaser
3.1 Stack front

Framework : React + TypeScript.

UI : Tailwind (vite fait, pas obligatoire).

Jeu : Phaser 3 (top-down 2D, facile à intégrer, parfait pour tilesets et sprites).

Organisation :

/src
  /components
    GameCanvas.tsx        <-- contient Phaser
    SidebarAgents.tsx
    LogPanel.tsx
  /game
    config.ts             <-- config Phaser
    scenes/MainScene.ts   <-- la scène du bureau
    assets/               <-- tileset, sprites, map JSON

3.2 Chargement des templates RPG existants

Tu prends un template de map existant (par ex. fait avec Tiled ou récupéré d’un pack RPG).

Phaser sait charger :

un tileset (image),

un tilemap (JSON / .tmx exporté de Tiled).

Pour le MVP :

Tu définis dans la DB ou dans un fichier de config :

tilesetUrl

tilemapUrl

Phaser, au lancement de la MainScene, charge ces URLs.

Plus tard, tu pourras utiliser ton web_search pour suggérer / pré-remplir ces URLs.

3.3 Représentation des agents dans Phaser

Chaque agent = un sprite avec :

une texture tirée d’un spritesheet RPG (template trouvé sur internet).

éventuellement une petite animation de marche.

Phaser side :

AgentSprite (classe / helper) qui :

connaît l’agentId du backend,

connaît sa position sur la map (tileX, tileY),

gère les déplacement smooth (lerp entre deux tiles),

peut afficher une bulle de dialogue au-dessus (soit avec Phaser, soit en overlay HTML).

3.4 Mise à jour des positions

Deux options pour le MVP (choix simple) :

Le backend décide des positions

Le backend stocke (x, y) de chaque agent.

Le front fait un polling toutes les X secondes (ou WebSocket) pour récupérer l’état.

Phaser anime chaque sprite de l’ancienne position à la nouvelle.

Le front s’occupe juste des déplacements visuels

Le backend gère surtout les dialogues / logique.

Le front déplace les agents aléatoirement en mode idle lorsqu’ils ne parlent pas.

Pour un premier MVP, tu peux faire :

positions contrôlées côté backend,

mais avec mouvement auto léger côté front quand aucun update n’arrive (genre petite animation idle).

3.5 Affichage des dialogues dans le jeu

Quand le backend envoie un message du type :

{
  "type": "dialogue",
  "speakerId": "agent_1",
  "targetId": "agent_2",
  "text": "As-tu déjà cherché des infos sur X ?"
}


Le front :

Trouve le sprite de speakerId.

Affiche une bulle au-dessus du sprite (durée 3–4 sec max).

Ajoute la ligne dans un LogPanel (UI React) en bas de l’écran.

4. Backend : agents, LLM, web_search, RAG, énergie
4.1 Stack back

Node.js + TypeScript.

Express pour l’API REST.

DB : PostgreSQL.

Vector : pgvector.

4.2 Modèles principaux
Agent

id

world_id

name

role ("dev", "researcher", "strategist", etc.)

personality (json : “curieux”, “prudent”, etc.)

energy_current

energy_max

tile_x, tile_y

created_at

Message

id

world_id

speaker_agent_id

target_agent_id (nullable)

content

created_at

Memory

id

agent_id

type ("thought", "web_result", "dialogue", "plan", etc.)

content

embedding (vector)

created_at

EnergyLog

id

agent_id

type ("llm", "web_search")

amount

created_at

4.3 LLM via OpenRouter

LLMService :

méthode generateAgentAction(agentId: string).

pipeline :

Charger l’agent (role, personnalité, énergie).

Récupérer quelques mémoires pertinentes (RAG).

Récupérer quelques messages récents des autres agents (pour contexte).

Construire prompt système + user :

“Tu es un agent dans un bureau RPG. Tu dois avancer tes objectifs en posant des questions utiles et ciblées aux autres agents, ou en cherchant sur internet via l’outil web_search…”

Appeler OpenRouter.

Parser la réponse en une action structurée :

talk_to_agent

web_search

internal_thought

(plus tard : move_to, etc.)

Réponse JSON attendue (par ex.) :

{
  "action": "talk_to_agent",
  "targetAgentName": "Bob",
  "message": "Tu peux me résumer ce que tu as trouvé sur X ?"
}

4.4 Tool web_search (MVP ultra simple)

WebSearchService :

méthode search(query: string).

Pour le MVP :

soit tu utilises une API type SerpAPI / Google Custom Search côté backend,

soit tu stubbes avec une fausse réponse hardcodée (si tu veux juste la boucle, sans payer un service tout de suite).

Usage dans l’agent loop :

LLM répond avec action: "web_search", query: "..."

Backend appelle WebSearchService.search(query)

Il obtient une liste de résultats (titre + snippet).

Il stocke :

une entrée Memory de type "web_result".

Optionnel : il fait un second appel LLM avec les snippets pour produire un résumé.

4.5 RAG simple

RagService :

storeMemory(agentId, type, content) :

génère l’embedding,

insère dans memories.

retrieveRelevantMemories(agentId, query, limit) :

génère embedding pour la query,

fait une recherche vectorielle sur memories de cet agent.

À chaque tick :

on prend :

3–5 memories pertinentes,

on les met dans le prompt pour l’agent :
“Voici ce que tu te rappelles récemment : …”

4.6 Énergie = crédits

EnergyService :

Au début :

chaque agent a energy_max (par exemple 100).

Chaque action coûte :

appel LLM : 5 points,

web_search : 10 points (chiffres arbitraires pour MVP).

Sur chaque action, tu :

décrémentes energy_current,

log dans energy_logs.

Affichage :

Le front récupère energy_current et energy_max dans l’API GET /world/:id/state.

Il calcule un pourcentage et affiche une barre / couleur.

Ensuite tu pourras calculer “par minute” en agrégeant energy_logs.

Si energy_current <= 0 :

l’agent passe en status: "tired",

la boucle d’agent le saute,

visuellement, son sprite peut :

rester assis,

ou afficher une icône 😴.

4.7 Boucle des agents (scheduler)

Process (cron simple, ou un worker Node tournant en fond) :

Toutes les X secondes (ex : 3–5 s) :

récupérer la liste des agents actifs dans le monde.

Pour chacun (ou un sous-ensemble, pour limiter les coûts) :

si energy_current > seuil :

appeler generateAgentAction(agentId).

Selon action :

talk_to_agent :

trouver l’agent cible par nom / id,

créer Message,

stocker dans Memory (type "dialogue"),

envoyer un event (WebSocket / queue) au front.

web_search :

appeler WebSearchService,

stocker Memory de type "web_result".

internal_thought :

ajouter une Memory de type "thought" (non visible dans la vue publique).

Mettre à jour l’énergie et éventuellement la position (si plus tard tu veux des actions move_to).

5. “Outil qui trouve des templates de RPG” (idée pour s’aligner avec ton envie)

Même si dans le MVP c’est simple, tu peux déjà penser comme ça :

Tu gardes le même mécanisme d’outil web_search,

Mais tu crées un mode spécial “asset search” pour développeur/admin :

L’agent “World Designer” pourrait :

utiliser web_search("free top-down rpg office tileset"),

retourner une liste de liens,

tu choisis manuellement celui que tu utilises comme tilesetUrl.

Donc dès le début, ta logique d’agent + search est la même pour :

le vrai travail (genre recherche d’infos),

et la recherche de templates RPG à intégrer visuellement.

6. Ce que donne ton MVP, en pratique

Quand tu le lances, tu as :

Un écran avec :

un petit bureau RPG 2D (tileset d’un template),

3–5 agents qui se baladent,

des bulles qui pop quand ils se parlent,

un panneau à droite avec :

liste d’agents + énergie,

possibilité de cliquer sur un agent pour voir ses pensées récentes.

Sous le capot :

Les agents :

ont un objectif + personnalité,

se posent des questions entre eux pour avancer,

parfois déclenchent web_search (MVP : juste un call simple),

remplissent leur RAG avec ce qu’ils apprennent,

consomment de l’énergie.
