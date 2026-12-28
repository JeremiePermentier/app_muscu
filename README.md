# Muscu — PWA

Application de suivi de musculation (programmes, séance en cours, minuteur de repos, progression), installable sur iPhone sans l'App Store.

Aucun outil de build : HTML, CSS et JavaScript sans dépendance. Les données sont stockées uniquement sur le téléphone (localStorage) : aucun serveur, aucun compte. L'app ne fait aucune requête externe, car les polices (licence SIL OFL) sont incluses dans `fonts/`.

L'onglet **Programmes → Mon split** permet de répartir tes programmes sur la semaine (un programme ou repos pour chaque jour), à partir d'un modèle (Push Pull Legs, Full body, Haut / Bas, split classique…) ou de zéro. L'accueil propose alors la séance prévue le jour même, sinon la prochaine, et la semaine affiche le planning.

Dans l'éditeur de programme, **+ Enchaîner en superset** relie un exercice au suivant : pendant la séance, tu passes de l'un à l'autre sans repos, et la pause (celle du dernier exercice du superset) ne démarre qu'à la fin du tour.

L'onglet **Exercices** propose une bibliothèque de plus de 130 exercices illustrés (animation, muscles, conseils), que tu peux ajouter à un programme depuis sa fiche ou depuis l'éditeur de programme (**+ Depuis la bibliothèque**). L'illustration s'affiche aussi pendant la séance.

Les exercices tenus en secondes (gainage, planche latérale…) ont un bouton **Chrono** : 5 secondes pour se placer, puis le décompte jusqu'à l'objectif. À la fin, un signal sonne, la série est validée et le repos démarre. L'arrêter avant enregistre les secondes tenues.

Pendant la séance, **Changer** remplace l'exercice affiché par un autre, sans toucher au programme : les séries déjà validées sont gardées. Le même bouton, dans le bilan de fin de séance et dans le détail d'une séance de l'historique, corrige un exercice après coup, avec ses charges et ses répétitions.

La carte **Récupération** de l'accueil conseille le meilleur jour pour refaire une séance ou en enchaîner une autre, pauses comprises. Le calcul (dans `app.js`, section « Récupération ») part des séries faites par muscle : de 1 à 3 jours de repos selon le volume (toujours au moins un jour complet pour un muscle ciblé), un peu plus si un muscle est retravaillé trop tôt ou si les performances baissent, et un jour de pause après 3 jours d'affilée (ou plus si le split actif le prévoit). C'est une estimation : les exercices libres, absents de la bibliothèque, ne sont pas comptés.

L'écran **Coach** (carte de l'accueil) compare les séries par muscle des 4 dernières semaines à un repère de 10 par semaine, signale les muscles délaissés et propose quoi faire : refaire une séance, compléter un programme ou en créer un. Il explique aussi quand et combien travailler les abdos, et la séance propose de finir par eux quand ils sont en retard. Le code et les seuils sont dans `coach.js`.

**Profil → Ma salle** enregistre les horaires de la salle (semaine, samedi, dimanche), le trajet, le temps de vestiaire et l'heure du travail. L'accueil conseille alors une heure de départ, d'après la durée moyenne des 3 dernières fois et l'habitude d'y aller le matin ou non, et la séance prévient si les séries restantes ne tiennent plus dans le temps. Tout est calculé sur le téléphone, sans position ni réseau (`gym.js`). Le **mode vacances**, avec ou sans dates, ignore l'heure du travail. Une séance de moins de 25 minutes (des abdos par exemple) est proposée à la suite d'une autre séance prête, pour ne pas se déplacer pour si peu.

**Copier pour Alimentation** (à la fin d'une séance ou dans **Profil**) copie les séances et les pesées, à coller dans le journal de l'application Alimentation pour ajouter la dépense au budget du jour.

Quatre thèmes sont proposés dans **Profil → Thème** : Volt (sombre, jaune-vert), Craie (clair, orange), Abysse (bleu nuit, cyan) et Brut (néo-brutaliste). Leurs couleurs sont définies en haut de `styles.css`. Sur iPhone, la couleur de la barre d'état (heure, batterie) ne se met à jour qu'au prochain lancement de l'app. Pense à les exporter de temps en temps depuis **Profil → Exporter mes données**.

Les effets (particules, confettis, sons, compteurs) sont dans `juice.js` et en bas de `styles.css`. Les sons se coupent dans **Profil → Sons d’effet** ; les animations suivent le réglage « Réduire les animations » du téléphone.

## Mettre en ligne (GitHub Pages, gratuit)

Il faut une adresse en HTTPS pour qu'iOS installe l'app.

1. Crée un dépôt GitHub (par exemple `muscu`) et envoie-y le contenu de ce dossier.
2. Sur GitHub, va dans **Settings → Pages**, choisis *Deploy from a branch*, puis la branche `main` et le dossier `/ (root)`.
3. Après une minute, l'app est en ligne à l'adresse `https://<ton-pseudo>.github.io/muscu/`.

Netlify Drop (https://app.netlify.com/drop) marche aussi : il suffit d'y glisser le dossier.

## Installer sur l'iPhone

1. Ouvre l'adresse dans **Safari**.
2. Appuie sur **Partager** (carré avec une flèche), puis sur **Sur l'écran d'accueil**.
3. Lance l'app depuis l'icône : elle s'ouvre en plein écran et fonctionne hors ligne.

## Mettre à jour

Modifie les fichiers, change `VERSION` dans `sw.js` (`muscu-v8`, etc.), puis pousse sur GitHub. Une fois le déploiement terminé (environ une minute), l'app télécharge la nouvelle version dès qu'elle revient au premier plan, et au plus tard au bout de 15 minutes. Un bandeau « Nouvelle version disponible » apparaît alors : appuie sur **Mettre à jour**. Tu peux aussi lancer la vérification depuis **Profil → Rechercher une mise à jour**, où s'affiche aussi la version installée.

## Limites connues (iOS)

- L'écran reste allumé pendant une séance. Si tu verrouilles le téléphone, aucun son ne te prévient à la fin du repos ; le décompte, lui, continue et se met à jour quand tu reviens dans l'app.
- Pas de vibration sur iPhone (Safari ne la propose pas).

## Tester en local

```bash
python3 -m http.server 8765
```

Puis ouvre http://localhost:8765.
