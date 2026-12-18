'use strict';
/* Bibliothèque d'exercices + pictogrammes animés (SVG généré, aucune image externe).
   Chaque scène décrit deux positions (a = départ, b = arrivée) d'une silhouette vue de profil :
   S épaule, E coude, W poignet, P hanche, K genou, A cheville (E2/W2/K2/A2 : 2e membre, T : pointe du pied).
   Repère : x 0→200, y -24→136, sol à y = 130. */

const STAND = { S: [100, 30], E: [100, 52], W: [100, 74], P: [100, 68], K: [100, 98], A: [100, 128] };
const pose = (o) => Object.assign({}, STAND, o);

// Éléments fixes réutilisables
const BENCH = '<rect class="prop-fill" x="40" y="102" width="78" height="6" rx="2"/><line class="prop" x1="48" y1="108" x2="48" y2="130"/><line class="prop" x1="110" y1="108" x2="110" y2="130"/>';
const PULLUP = '<line class="prop" x1="54" y1="-16" x2="146" y2="-16"/><line class="prop" x1="60" y1="-16" x2="60" y2="-24"/><line class="prop" x1="140" y1="-16" x2="140" y2="-24"/>';
// Pupitre (banc Larry Scott) : coussin incliné sous le bras, siège et pied
const PREACHER = '<line class="prop" x1="100" y1="88" x2="100" y2="130"/><rect class="prop-fill" x="76" y="100" width="34" height="6" rx="2"/>';
const PREACHER_PAD = '<polygon class="pad-fill" points="98,68 116,88 107,96 89,76"/>'; // dessiné entre le buste et le bras
const PREACHER_POSE = { P: [92, 98], S: [98, 60], E: [114, 77], W: [129, 93], K: [120, 98], A: [122, 128] };
const SEAT = (x, y, w) => `<rect class="prop-fill" x="${x}" y="${y}" width="${w}" height="6" rx="2"/><line class="prop" x1="${x + w / 2}" y1="${y + 6}" x2="${x + w / 2}" y2="130"/>`;

const EXERCISES = [
  /* ---------- Pecs ---------- */
  { name: 'Développé couché', group: 'Pecs', muscles: ['Pecs', 'Triceps', 'Épaules'], equip: 'Barre', sets: 4, reps: 8, rest: 120,
    tips: ['Omoplates serrées et plaquées sur le banc', 'Descends la barre au bas des pecs, coudes à 45°', 'Pieds ancrés au sol, fessiers sur le banc'],
    scene: { props: BENCH, moving: [{ t: 'plate', at: 'W' }],
      a: { S: [62, 98], P: [100, 98], K: [126, 94], A: [132, 126], E: [64, 76], W: [64, 54] },
      b: { S: [62, 98], P: [100, 98], K: [126, 94], A: [132, 126], E: [44, 108], W: [62, 88] } } },
  { name: 'Développé incliné haltères', group: 'Pecs', muscles: ['Haut des pecs', 'Épaules', 'Triceps'], equip: 'Haltères', sets: 3, reps: 10, rest: 90,
    tips: ['Banc incliné à 30-45°', 'Descends les haltères sur les côtés du haut des pecs', 'Pousse en rapprochant les haltères sans les cogner'],
    scene: { props: '<line class="prop" x1="44" y1="62" x2="92" y2="106"/>' + SEAT(80, 104, 32), moving: [{ t: 'db', at: 'W' }],
      a: { S: [64, 70], P: [92, 100], K: [120, 98], A: [124, 128], E: [78, 52], W: [86, 32] },
      b: { S: [64, 70], P: [92, 100], K: [120, 98], A: [124, 128], E: [54, 86], W: [68, 72] } } },
  { name: 'Pompes', group: 'Pecs', muscles: ['Pecs', 'Triceps', 'Gainage'], equip: 'Poids du corps', sets: 3, reps: 15, rest: 60,
    tips: ['Corps gainé, de la tête aux talons', 'Mains un peu plus larges que les épaules', 'Poitrine près du sol, sans creuser le dos'],
    scene: { props: '', moving: [],
      a: { A: [40, 126], K: [70, 116], P: [100, 106], S: [138, 92], E: [140, 110], W: [140, 128] },
      b: { A: [40, 126], K: [70, 120], P: [100, 114], S: [138, 108], E: [122, 116], W: [140, 128] } } },
  { name: 'Dips', group: 'Pecs', muscles: ['Pecs', 'Triceps', 'Épaules'], equip: 'Barres parallèles', sets: 3, reps: 10, rest: 90,
    tips: ['Buste légèrement penché vers l’avant pour les pecs', 'Descends jusqu’à ce que les épaules passent sous les coudes', 'Remonte bras tendus sans verrouiller brutalement'],
    scene: { props: '<line class="prop" x1="84" y1="74" x2="136" y2="74"/><line class="prop" x1="130" y1="74" x2="130" y2="130"/>', moving: [],
      a: { S: [100, 28], E: [102, 50], W: [102, 72], P: [98, 66], K: [90, 92], A: [70, 104] },
      b: { S: [104, 50], E: [84, 58], W: [102, 72], P: [96, 88], K: [88, 114], A: [66, 124] } } },
  { name: 'Écarté à la poulie', group: 'Pecs', muscles: ['Pecs'], equip: 'Poulie', sets: 3, reps: 12, rest: 60,
    tips: ['Coudes légèrement fléchis et fixes', 'Ramène les mains devant la poitrine en serrant les pecs', 'Contrôle le retour, sans laisser les bras partir en arrière'],
    scene: { props: '<circle class="prop" cx="30" cy="-6" r="4"/><circle class="prop" cx="170" cy="-6" r="4"/>', moving: [{ t: 'cable', at: 'W', to: [30, -6] }, { t: 'cable', at: 'W2', to: [170, -6] }],
      a: { S: [100, 30], P: [100, 68], K: [92, 98], A: [90, 128], K2: [108, 98], A2: [110, 128], E: [80, 26], W: [60, 22], E2: [120, 26], W2: [140, 22] },
      b: { S: [100, 30], P: [100, 68], K: [92, 98], A: [90, 128], K2: [108, 98], A2: [110, 128], E: [86, 46], W: [98, 58], E2: [114, 46], W2: [102, 58] } } },

  { name: 'Butterfly', group: 'Pecs', muscles: ['Pecs'], equip: 'Machine (pec deck)', sets: 3, reps: 12, rest: 60,
    tips: ['Dos plaqué au dossier, coudes à hauteur d’épaules', 'Rapproche les bras devant toi en serrant les pecs', 'Reviens lentement sans laisser les coudes partir trop loin en arrière'],
    scene: { props: '<line class="prop" x1="56" y1="10" x2="56" y2="130"/><line class="prop" x1="144" y1="10" x2="144" y2="130"/><line class="prop" x1="56" y1="10" x2="144" y2="10"/>' + SEAT(82, 100, 36), proj: true, moving: [{ t: 'pad', at: 'W', from: 'E' }, { t: 'pad', at: 'W2', from: 'E2' }],
      a: { S: [100, 60], P: [100, 98], K: [90, 106], A: [88, 128], K2: [110, 106], A2: [112, 128], E: [70, 66], W: [70, 47], E2: [130, 66], W2: [130, 47] },
      b: { S: [100, 60], P: [100, 98], K: [90, 106], A: [88, 128], K2: [110, 106], A2: [112, 128], E: [93, 69], W: [95, 50], E2: [107, 69], W2: [105, 50] } } },
  { name: 'Développé couché haltères', group: 'Pecs', muscles: ['Pecs', 'Triceps', 'Épaules'], equip: 'Haltères', sets: 3, reps: 10, rest: 90,
    tips: ['Omoplates serrées, pieds bien ancrés', 'Descends les haltères au niveau de la poitrine, coudes à 45°', 'Pousse en rapprochant légèrement les haltères'],
    scene: { props: BENCH, moving: [{ t: 'db', at: 'W' }],
      a: { S: [62, 98], P: [100, 98], K: [126, 94], A: [132, 126], E: [64, 76], W: [64, 54] },
      b: { S: [62, 98], P: [100, 98], K: [126, 94], A: [132, 126], E: [46, 106], W: [62, 90] } } },
  { name: 'Pull-over', group: 'Pecs', muscles: ['Pecs', 'Dos'], equip: 'Haltère', sets: 3, reps: 12, rest: 60,
    tips: ['Bras presque tendus, coudes légèrement fléchis', 'Descends l’haltère derrière la tête en gardant le bassin bas', 'Ramène-le au-dessus de la poitrine sans plier les coudes'],
    scene: { props: BENCH, moving: [{ t: 'dbv', at: 'W' }],
      a: { S: [62, 98], P: [100, 98], K: [126, 94], A: [132, 126], E: [62, 76], W: [62, 54] },
      b: { S: [62, 98], P: [100, 98], K: [126, 94], A: [132, 126], E: [41, 100], W: [20, 104] } } },
  { name: 'Écarté poulie basse', group: 'Pecs', muscles: ['Haut des pecs', 'Épaules'], equip: 'Poulie', sets: 3, reps: 12, rest: 60,
    tips: ['Poulies en bas, un pas en avant, buste droit', 'Monte les mains en arc jusqu’à hauteur du haut des pecs', 'Coudes légèrement fléchis, redescends lentement'],
    scene: { props: '<circle class="prop" cx="26" cy="124" r="4"/><circle class="prop" cx="174" cy="124" r="4"/>', proj: true, moving: [{ t: 'cable', at: 'W', to: [26, 124] }, { t: 'cable', at: 'W2', to: [174, 124] }],
      a: { S: [100, 30], P: [100, 68], K: [92, 98], A: [90, 128], K2: [108, 98], A2: [110, 128], E: [80, 48], W: [66, 62], E2: [120, 48], W2: [134, 62] },
      b: { S: [100, 30], P: [100, 68], K: [92, 98], A: [90, 128], K2: [108, 98], A2: [110, 128], E: [90, 46], W: [97, 36], E2: [110, 46], W2: [103, 36] } } },
  { name: 'Crossover poulie haute', group: 'Pecs', muscles: ['Bas des pecs'], equip: 'Poulie', sets: 3, reps: 12, rest: 60,
    tips: ['Poulies en haut, buste légèrement penché en avant', 'Descends les mains en arc et croise-les devant les hanches', 'Garde les coudes fixes et remonte sous contrôle'],
    scene: { props: '<circle class="prop" cx="28" cy="-14" r="4"/><circle class="prop" cx="172" cy="-14" r="4"/>', proj: true, moving: [{ t: 'cable', at: 'W', to: [28, -14] }, { t: 'cable', at: 'W2', to: [172, -14] }],
      a: { S: [100, 30], P: [100, 68], K: [92, 98], A: [90, 128], K2: [108, 98], A2: [110, 128], E: [78, 22], W: [60, 10], E2: [122, 22], W2: [140, 10] },
      b: { S: [100, 30], P: [100, 68], K: [92, 98], A: [90, 128], K2: [108, 98], A2: [110, 128], E: [88, 50], W: [104, 70], E2: [112, 50], W2: [96, 70] } } },
  { name: 'Développé à la poulie', group: 'Pecs', muscles: ['Pecs', 'Triceps', 'Épaules'], equip: 'Poulie', sets: 3, reps: 10, rest: 75,
    tips: ['Dos aux poulies, un pied devant, gainé', 'Pousse les poignées devant toi à hauteur de poitrine', 'Ramène les mains près des pecs sans laisser les épaules partir en arrière'],
    scene: { props: '<line class="prop" x1="30" y1="-4" x2="30" y2="130"/><circle class="prop" cx="34" cy="34" r="4"/>', proj: true, moving: [{ t: 'cable', at: 'W', to: [34, 34] }, { t: 'handle', at: 'W' }],
      a: { S: [106, 32], P: [98, 68], K: [114, 98], A: [120, 128], K2: [88, 98], A2: [76, 128], E: [88, 42], W: [104, 36] },
      b: { S: [106, 32], P: [98, 68], K: [114, 98], A: [120, 128], K2: [88, 98], A2: [76, 128], E: [126, 34], W: [146, 32] } } },
  { name: 'Développé incliné à la poulie', group: 'Pecs', muscles: ['Haut des pecs', 'Épaules', 'Triceps'], equip: 'Poulie', sets: 3, reps: 10, rest: 75,
    tips: ['Banc incliné entre deux poulies basses', 'Pousse vers le haut en rapprochant les mains', 'Descends jusqu’à hauteur du haut des pecs, coudes à 45°'],
    scene: { props: '<line class="prop" x1="44" y1="62" x2="92" y2="106"/>' + SEAT(80, 104, 32) + '<circle class="prop" cx="30" cy="124" r="4"/>', moving: [{ t: 'cable', at: 'W', to: [30, 124] }, { t: 'handle', at: 'W' }],
      a: { S: [64, 70], P: [92, 100], K: [120, 98], A: [124, 128], E: [54, 86], W: [68, 72] },
      b: { S: [64, 70], P: [92, 100], K: [120, 98], A: [124, 128], E: [78, 52], W: [86, 32] } } },
  { name: 'Chest press', group: 'Pecs', muscles: ['Pecs', 'Triceps', 'Épaules'], equip: 'Machine', sets: 3, reps: 10, rest: 90,
    tips: ['Règle le siège pour que les poignées soient à hauteur du milieu des pecs', 'Dos plaqué au dossier, pousse sans verrouiller les coudes', 'Reviens lentement jusqu’à sentir l’étirement des pecs'],
    scene: { props: '<line class="prop" x1="82" y1="40" x2="85" y2="98"/>' + SEAT(78, 98, 36) + '<line class="prop" x1="156" y1="20" x2="156" y2="130"/><line class="prop" x1="156" y1="30" x2="138" y2="30"/>', proj: true, moving: [{ t: 'dbv', at: 'W' }],
      a: { S: [94, 58], P: [92, 96], K: [122, 96], A: [124, 128], E: [76, 64], W: [96, 61] },
      b: { S: [94, 58], P: [92, 96], K: [122, 96], A: [124, 128], E: [114, 60], W: [134, 60] } } },

  /* ---------- Dos ---------- */
  { name: 'Tractions', group: 'Dos', muscles: ['Dos', 'Biceps'], equip: 'Barre fixe', sets: 4, reps: 8, rest: 120,
    tips: ['Prise un peu plus large que les épaules', 'Tire les coudes vers les hanches, poitrine vers la barre', 'Descends bras tendus à chaque répétition'],
    scene: { props: PULLUP, moving: [],
      a: { W: [100, -14], E: [100, 8], S: [100, 30], P: [100, 68], K: [96, 96], A: [80, 118] },
      b: { W: [96, -14], E: [82, 6], S: [100, 2], P: [100, 40], K: [98, 68], A: [84, 90] } } },
  { name: 'Rowing barre', group: 'Dos', muscles: ['Dos', 'Biceps', 'Lombaires'], equip: 'Barre', sets: 4, reps: 8, rest: 90,
    tips: ['Dos plat, buste penché à environ 45°', 'Tire la barre vers le nombril', 'Serre les omoplates en haut du mouvement'],
    scene: { props: '', moving: [{ t: 'plate', at: 'W' }],
      a: { A: [100, 128], K: [108, 100], P: [96, 74], S: [132, 52], E: [134, 74], W: [134, 96] },
      b: { A: [100, 128], K: [108, 100], P: [96, 74], S: [132, 52], E: [116, 62], W: [130, 76] } } },
  { name: 'Tirage horizontal', group: 'Dos', muscles: ['Dos', 'Biceps'], equip: 'Poulie', sets: 3, reps: 10, rest: 90,
    tips: ['Buste droit, poitrine sortie', 'Tire la poignée vers le bas du ventre', 'Ne te balance pas d’avant en arrière'],
    scene: { props: SEAT(66, 102, 30) + '<line class="prop" x1="142" y1="88" x2="142" y2="112"/><circle class="prop" cx="172" cy="92" r="4"/>', moving: [{ t: 'cable', at: 'W', to: [172, 92] }, { t: 'handle', at: 'W' }],
      a: { P: [80, 98], S: [92, 61], E: [112, 68], W: [134, 72], K: [108, 90], A: [136, 98] },
      b: { P: [80, 98], S: [84, 60], E: [68, 72], W: [88, 80], K: [108, 90], A: [136, 98] } } },
  { name: 'Tirage vertical', group: 'Dos', muscles: ['Dos', 'Biceps'], equip: 'Poulie', sets: 3, reps: 10, rest: 90,
    tips: ['Prise large, buste légèrement incliné en arrière', 'Descends la barre vers le haut de la poitrine', 'Remonte lentement, bras presque tendus'],
    scene: { props: SEAT(80, 98, 34) + '<circle class="prop" cx="104" cy="-20" r="4"/>', moving: [{ t: 'cable', at: 'W', to: [104, -20] }, { t: 'handle', at: 'W' }],
      a: { P: [96, 96], S: [94, 58], E: [102, 36], W: [106, 14], K: [124, 96], A: [126, 126] },
      b: { P: [96, 96], S: [94, 58], E: [82, 72], W: [98, 58], K: [124, 96], A: [126, 126] } } },
  { name: 'Soulevé de terre', group: 'Dos', muscles: ['Dos', 'Fessiers', 'Ischios'], equip: 'Barre', sets: 4, reps: 5, rest: 180,
    tips: ['Barre collée aux tibias, dos plat', 'Pousse le sol avec les jambes puis tends les hanches', 'Garde la barre près du corps tout le long'],
    scene: { props: '', moving: [{ t: 'plate', at: 'W' }],
      a: { A: [100, 128], K: [112, 104], P: [86, 90], S: [122, 68], E: [120, 90], W: [118, 112] },
      b: { A: [100, 128], K: [100, 98], P: [100, 68], S: [98, 30], E: [100, 52], W: [100, 74] } } },
  { name: 'Face pull', group: 'Épaules', muscles: ['Arrière d’épaule', 'Haut du dos'], equip: 'Poulie', sets: 3, reps: 15, rest: 60,
    tips: ['Poulie à hauteur du visage, prise corde', 'Tire vers le front en écartant les mains', 'Coudes hauts, marque un temps d’arrêt'],
    scene: { props: '<circle class="prop" cx="182" cy="30" r="4"/>', moving: [{ t: 'cable', at: 'W', to: [182, 30] }],
      a: { E: [120, 34], W: [142, 34] },
      b: { E: [86, 26], W: [104, 20] } } },

  { name: 'Rowing haltère', group: 'Dos', muscles: ['Dos', 'Biceps'], equip: 'Haltère', sets: 3, reps: 10, rest: 75,
    tips: ['Un genou et une main sur le banc, dos plat', 'Tire l’haltère vers la hanche, coude près du corps', 'Descends bras tendu en contrôlant'],
    scene: { props: '<rect class="prop-fill" x="54" y="98" width="76" height="6" rx="2"/><line class="prop" x1="62" y1="104" x2="62" y2="130"/><line class="prop" x1="122" y1="104" x2="122" y2="130"/>', moving: [{ t: 'dbv', at: 'W' }],
      a: { P: [80, 80], S: [118, 80], K: [76, 104], A: [74, 128], K2: [86, 97], A2: [62, 97], E2: [122, 89], W2: [124, 97], E: [118, 102], W: [118, 124] },
      b: { P: [80, 80], S: [118, 80], K: [76, 104], A: [74, 128], K2: [86, 97], A2: [62, 97], E2: [122, 89], W2: [124, 97], E: [100, 74], W: [108, 94] } } },
  { name: 'Haussements d’épaules', group: 'Dos', muscles: ['Trapèzes'], equip: 'Haltères', sets: 3, reps: 15, rest: 60,
    tips: ['Bras tendus le long du corps', 'Monte les épaules vers les oreilles', 'Tiens une seconde en haut, sans rouler les épaules'],
    scene: { props: '', moving: [{ t: 'dbv', at: 'W' }],
      a: { E: [101, 52], W: [102, 74] },
      b: { S: [100, 23], E: [101, 45], W: [102, 67] } } },

  /* ---------- Épaules ---------- */
  { name: 'Développé militaire', group: 'Épaules', muscles: ['Épaules', 'Triceps'], equip: 'Barre', sets: 4, reps: 8, rest: 90,
    tips: ['Fessiers et abdos contractés, pas de dos creusé', 'Pousse la barre au-dessus de la tête, tête qui passe dessous', 'Redescends sous le menton en contrôle'],
    scene: { props: '', moving: [{ t: 'plate', at: 'W' }],
      a: { E: [110, 48], W: [106, 28] },
      b: { E: [103, 9], W: [104, -13] } } },
  { name: 'Élévations latérales', group: 'Épaules', muscles: ['Épaules'], equip: 'Haltères', sets: 4, reps: 12, rest: 60,
    tips: ['Coudes légèrement fléchis', 'Monte jusqu’à hauteur d’épaules, pas plus', 'Évite d’utiliser l’élan du buste'],
    scene: { props: '', moving: [{ t: 'db', at: 'W' }, { t: 'db', at: 'W2' }],
      a: { K: [92, 98], A: [90, 128], K2: [108, 98], A2: [110, 128], E: [94, 52], W: [92, 74], E2: [106, 52], W2: [108, 74] },
      b: { K: [92, 98], A: [90, 128], K2: [108, 98], A2: [110, 128], E: [80, 34], W: [58, 34], E2: [120, 34], W2: [142, 34] } } },
  { name: 'Développé haltères assis', group: 'Épaules', muscles: ['Épaules', 'Triceps'], equip: 'Haltères', sets: 3, reps: 10, rest: 90,
    tips: ['Dos bien calé contre le dossier', 'Haltères à hauteur des oreilles au départ', 'Pousse vers le haut sans verrouiller les coudes'],
    scene: { props: '<line class="prop" x1="82" y1="40" x2="86" y2="100"/>' + SEAT(80, 100, 34), moving: [{ t: 'db', at: 'W' }],
      a: { P: [94, 96], S: [94, 58], E: [106, 74], W: [104, 52], K: [122, 96], A: [124, 126] },
      b: { P: [94, 96], S: [94, 58], E: [98, 36], W: [100, 14], K: [122, 96], A: [124, 126] } } },

  { name: 'Élévations frontales', group: 'Épaules', muscles: ['Épaules'], equip: 'Haltères', sets: 3, reps: 12, rest: 60,
    tips: ['Bras presque tendus, buste immobile', 'Monte l’haltère devant toi jusqu’à hauteur des yeux', 'Redescends lentement'],
    scene: { props: '', moving: [{ t: 'db', at: 'W' }],
      a: { E: [101, 52], W: [102, 74] },
      b: { E: [122, 30], W: [144, 28] } } },
  { name: 'Rowing menton', group: 'Épaules', muscles: ['Épaules', 'Trapèzes'], equip: 'Barre', sets: 3, reps: 12, rest: 60,
    tips: ['Prise un peu plus serrée que les épaules', 'Monte la barre le long du corps jusqu’à la poitrine, coudes hauts', 'Ne monte pas les coudes au-dessus des épaules si ça gêne'],
    scene: { props: '', moving: [{ t: 'plate', at: 'W' }],
      a: { E: [101, 52], W: [103, 74] },
      b: { E: [92, 30], W: [108, 44] } } },

  /* ---------- Bras ---------- */
  { name: 'Curl haltères', group: 'Bras', muscles: ['Biceps'], equip: 'Haltères', sets: 4, reps: 10, rest: 60,
    tips: ['Coudes collés au corps', 'Monte en tournant le poignet (paume vers le haut)', 'Descends lentement, bras presque tendu'],
    scene: { props: '', moving: [{ t: 'db', at: 'W' }],
      a: { E: [102, 52], W: [104, 74] },
      b: { E: [102, 52], W: [118, 36] } } },
  { name: 'Curl barre', group: 'Bras', muscles: ['Biceps'], equip: 'Barre', sets: 3, reps: 10, rest: 60,
    tips: ['Prise largeur d’épaules, paumes vers le haut', 'Ne recule pas les épaules pour tricher', 'Contrôle la descente'],
    scene: { props: '', moving: [{ t: 'plate', at: 'W' }],
      a: { E: [102, 52], W: [104, 74] },
      b: { E: [102, 52], W: [118, 36] } } },
  { name: 'Extensions triceps poulie', group: 'Bras', muscles: ['Triceps'], equip: 'Poulie', sets: 4, reps: 12, rest: 60,
    tips: ['Coudes fixes, collés au buste', 'Pousse jusqu’à l’extension complète', 'Remonte sans décoller les coudes'],
    scene: { props: '<circle class="prop" cx="120" cy="-20" r="4"/>', moving: [{ t: 'cable', at: 'W', to: [120, -20] }, { t: 'handle', at: 'W' }],
      a: { S: [102, 30], E: [104, 52], W: [120, 40] },
      b: { S: [102, 30], E: [104, 52], W: [108, 74] } } },
  { name: 'Barre au front', group: 'Bras', muscles: ['Triceps'], equip: 'Barre', sets: 3, reps: 10, rest: 60,
    tips: ['Bras verticaux, seuls les avant-bras bougent', 'Descends la barre vers le front ou juste derrière', 'Garde les coudes serrés'],
    scene: { props: BENCH, moving: [{ t: 'plate', at: 'W' }],
      a: { S: [62, 98], P: [100, 98], K: [126, 94], A: [132, 126], E: [64, 76], W: [64, 54] },
      b: { S: [62, 98], P: [100, 98], K: [126, 94], A: [132, 126], E: [64, 76], W: [46, 66] } } },

  { name: 'Curl marteau', group: 'Bras', muscles: ['Biceps', 'Avant-bras'], equip: 'Haltères', sets: 3, reps: 12, rest: 60,
    tips: ['Prise neutre, pouces vers le haut', 'Coudes collés au corps pendant toute la montée', 'Descends lentement'],
    scene: { props: '', moving: [{ t: 'dbv', at: 'W' }],
      a: { E: [102, 52], W: [104, 74] },
      b: { E: [102, 52], W: [118, 36] } } },
  { name: 'Curl au pupitre barre EZ', group: 'Bras', muscles: ['Biceps', 'Avant-bras'], equip: 'Barre EZ + pupitre', sets: 3, reps: 10, rest: 75,
    tips: ['Aisselles calées en haut du pupitre, arrière des bras à plat sur le coussin', 'Descends jusqu’à bras presque tendus, sans verrouiller le coude', 'Monte sans décoller les coudes ni basculer le buste'],
    scene: { props: PREACHER, mid: PREACHER_PAD, moving: [{ t: 'plate', at: 'W' }],
      a: PREACHER_POSE,
      b: { W: [110, 56] } } },
  { name: 'Curl au pupitre haltère', group: 'Bras', muscles: ['Biceps', 'Avant-bras'], equip: 'Haltère + pupitre', sets: 3, reps: 12, rest: 60,
    tips: ['Un bras à la fois, coude posé au bas du coussin', 'Paume vers le haut, tourne légèrement le poignet en montant', 'Descente lente sur 2 à 3 secondes'],
    scene: { props: PREACHER, mid: PREACHER_PAD, moving: [{ t: 'db', at: 'W' }],
      a: PREACHER_POSE,
      b: { W: [110, 56] } } },
  { name: 'Curl au pupitre à la poulie', group: 'Bras', muscles: ['Biceps', 'Avant-bras'], equip: 'Poulie + pupitre', sets: 3, reps: 12, rest: 60,
    tips: ['Pupitre placé face à la poulie basse', 'Tension continue : ne laisse pas la charge se reposer en bas', 'Serre le biceps une seconde en haut'],
    scene: { mid: PREACHER_PAD, props: PREACHER + '<circle class="prop" cx="160" cy="124" r="4"/>', moving: [{ t: 'cable', at: 'W', to: [160, 124] }, { t: 'handle', at: 'W' }],
      a: PREACHER_POSE,
      b: { W: [110, 56] } } },
  { name: 'Curl au pupitre machine', group: 'Bras', muscles: ['Biceps'], equip: 'Machine', sets: 3, reps: 12, rest: 60,
    tips: ['Règle le siège pour que les coudes soient dans l’axe de la machine', 'Pousse les poignées vers les épaules sans décoller les bras', 'Contrôle le retour, ne laisse pas les plaques se toucher'],
    scene: { mid: PREACHER_PAD, props: PREACHER + '<circle class="prop" cx="114" cy="77" r="5"/>', moving: [{ t: 'handle', at: 'W' }],
      a: PREACHER_POSE,
      b: { W: [110, 56] } } },
  { name: 'Dips sur banc', group: 'Bras', muscles: ['Triceps'], equip: 'Banc', sets: 3, reps: 12, rest: 60,
    tips: ['Mains au bord du banc, doigts vers l’avant', 'Descends jusqu’à ce que les bras forment un angle droit', 'Garde le dos proche du banc'],
    scene: { props: '<rect class="prop-fill" x="36" y="92" width="52" height="6" rx="2"/><line class="prop" x1="44" y1="98" x2="44" y2="130"/><line class="prop" x1="80" y1="98" x2="80" y2="130"/>', moving: [],
      a: { S: [96, 58], E: [90, 75], W: [84, 92], P: [98, 96], K: [126, 98], A: [154, 126] },
      b: { S: [98, 78], E: [76, 82], W: [84, 92], P: [100, 116], K: [128, 108], A: [154, 126] } } },
  { name: 'Extension triceps à la nuque', group: 'Bras', muscles: ['Triceps'], equip: 'Haltère', sets: 3, reps: 12, rest: 60,
    tips: ['Coudes pointés vers le plafond, près de la tête', 'Descends l’haltère derrière la nuque', 'Tends les bras sans écarter les coudes'],
    scene: { props: '', moving: [{ t: 'db', at: 'W' }],
      a: { E: [102, 8], W: [104, -14] },
      b: { E: [102, 8], W: [84, 20] } } },
  { name: 'Extension triceps à la corde', group: 'Bras', muscles: ['Triceps'], equip: 'Poulie', sets: 3, reps: 12, rest: 60,
    tips: ['Corde à la poulie haute, coudes collés au buste', 'En bas, écarte les extrémités de la corde de chaque côté des cuisses', 'Remonte jusqu’à l’horizontale sans bouger les coudes'],
    scene: { props: '<circle class="prop" cx="120" cy="-20" r="4"/>', moving: [{ t: 'cable', at: 'W', to: [120, -20] }, { t: 'dbv', at: 'W' }],
      a: { S: [102, 30], E: [104, 52], W: [120, 40] },
      b: { S: [102, 30], E: [104, 52], W: [104, 74] } } },
  { name: 'Extension triceps nuque à la poulie', group: 'Bras', muscles: ['Triceps'], equip: 'Poulie', sets: 3, reps: 12, rest: 60,
    tips: ['Dos à la poulie, un pied devant l’autre, buste légèrement penché', 'Coudes près de la tête, pointés vers l’avant', 'Tends les bras vers l’avant et le haut, puis reviens lentement derrière la nuque'],
    scene: { props: '<circle class="prop" cx="52" cy="46" r="4"/><line class="prop" x1="52" y1="50" x2="52" y2="130"/>', moving: [{ t: 'cable', at: 'W', to: [52, 46] }, { t: 'handle', at: 'W' }],
      a: { S: [106, 32], E: [110, 10], W: [92, 24], K: [106, 98], A: [108, 128], K2: [92, 97], A2: [82, 127] },
      b: { W: [126, -6] } } },
  { name: 'Kickback haltère', group: 'Bras', muscles: ['Triceps'], equip: 'Haltère', sets: 3, reps: 12, rest: 60,
    tips: ['Un genou et une main sur le banc, dos plat', 'Bras collé au buste, parallèle au sol', 'Tends l’avant-bras vers l’arrière, marque une pause bras tendu'],
    scene: { props: '<rect class="prop-fill" x="54" y="98" width="76" height="6" rx="2"/><line class="prop" x1="62" y1="104" x2="62" y2="130"/><line class="prop" x1="122" y1="104" x2="122" y2="130"/>', moving: [{ t: 'dbv', at: 'W' }],
      a: { P: [80, 80], S: [118, 80], K: [76, 104], A: [74, 128], K2: [86, 97], A2: [62, 97], E2: [122, 89], W2: [124, 97], E: [98, 90], W: [100, 112] },
      b: { W: [77, 99] } } },
  { name: 'Développé couché prise serrée', group: 'Bras', muscles: ['Triceps', 'Pecs', 'Épaules'], equip: 'Barre', sets: 4, reps: 8, rest: 90,
    tips: ['Mains écartées de la largeur des épaules, pas plus serré', 'Coudes près du corps pendant la descente', 'Touche le bas des pecs et pousse jusqu’à bras tendus'],
    scene: { props: BENCH, moving: [{ t: 'plate', at: 'W' }],
      a: { S: [62, 98], P: [100, 98], K: [126, 94], A: [132, 126], E: [64, 76], W: [64, 54] },
      b: { E: [84, 104], W: [76, 86] } } },
  { name: 'Pompes diamant', group: 'Bras', muscles: ['Triceps', 'Pecs', 'Gainage'], equip: 'Poids du corps', sets: 3, reps: 12, rest: 60,
    tips: ['Mains jointes sous la poitrine, pouces et index en losange', 'Coudes qui frôlent le buste en descendant', 'Corps gainé, poitrine jusqu’aux mains'],
    scene: { props: '', moving: [],
      a: { A: [40, 126], K: [70, 116], P: [100, 106], S: [138, 92], E: [136, 110], W: [134, 128] },
      b: { K: [70, 120], P: [100, 114], S: [138, 110], E: [120, 115] } } },

  /* ---------- Jambes ---------- */
  { name: 'Squat', group: 'Jambes', muscles: ['Quadriceps', 'Fessiers'], equip: 'Barre', sets: 4, reps: 6, rest: 150,
    tips: ['Pieds largeur d’épaules, pointes légèrement ouvertes', 'Descends en poussant les hanches en arrière, dos droit', 'Genoux dans l’axe des pieds, remonte en poussant le sol'],
    scene: { props: '', moving: [{ t: 'plate', at: 'W' }],
      a: { E: [86, 44], W: [98, 28] },
      b: { A: [100, 128], K: [118, 100], P: [84, 98], S: [104, 64], E: [90, 76], W: [104, 62] } } },
  { name: 'Soulevé de terre roumain', group: 'Jambes', muscles: ['Ischios', 'Fessiers', 'Lombaires'], equip: 'Barre', sets: 3, reps: 8, rest: 120,
    tips: ['Genoux légèrement fléchis et fixes', 'Pousse les hanches en arrière, barre le long des cuisses', 'Remonte en contractant les fessiers'],
    scene: { props: '', moving: [{ t: 'plate', at: 'W' }],
      a: { W: [102, 74], E: [101, 52] },
      b: { K: [106, 100], P: [88, 72], S: [124, 52], E: [126, 74], W: [126, 96] } } },
  { name: 'Presse à cuisses', group: 'Jambes', muscles: ['Quadriceps', 'Fessiers'], equip: 'Machine', sets: 3, reps: 12, rest: 90,
    tips: ['Bas du dos plaqué contre le dossier', 'Descends jusqu’à 90° aux genoux', 'Ne verrouille pas les genoux en haut'],
    scene: { props: '<line class="prop" x1="38" y1="62" x2="76" y2="104"/><line class="prop" x1="76" y1="104" x2="100" y2="104"/><line class="prop" x1="88" y1="104" x2="88" y2="130"/>', moving: [{ t: 'foot', at: 'A' }],
      a: { P: [80, 100], S: [52, 72], E: [62, 92], W: [80, 98], K: [98, 72], A: [124, 82] },
      b: { P: [80, 100], S: [52, 72], E: [62, 92], W: [80, 98], K: [108, 80], A: [134, 58] } } },
  { name: 'Fentes marchées', group: 'Jambes', muscles: ['Quadriceps', 'Fessiers'], equip: 'Haltères', sets: 3, reps: 10, rest: 90,
    tips: ['Grand pas en avant, buste droit', 'Genou arrière qui frôle le sol', 'Pousse sur le talon avant pour te relever'],
    scene: { props: '', moving: [{ t: 'db', at: 'W' }],
      a: { S: [100, 30], P: [100, 68], E: [101, 52], W: [102, 74], K: [112, 96], A: [116, 126], K2: [92, 96], A2: [80, 124] },
      b: { S: [100, 52], P: [100, 90], E: [101, 74], W: [102, 96], K: [126, 96], A: [128, 126], K2: [86, 116], A2: [60, 124] } } },
  { name: 'Leg curl', group: 'Jambes', muscles: ['Ischios'], equip: 'Machine', sets: 3, reps: 12, rest: 60,
    tips: ['Hanches plaquées sur le banc', 'Ramène les talons vers les fessiers', 'Redescends lentement'],
    scene: { props: '<rect class="prop-fill" x="40" y="98" width="92" height="6" rx="2"/><line class="prop" x1="50" y1="104" x2="50" y2="130"/><line class="prop" x1="122" y1="104" x2="122" y2="130"/>', moving: [{ t: 'roller', at: 'A' }],
      a: { S: [60, 92], P: [100, 94], E: [50, 104], W: [42, 96], K: [128, 94], A: [156, 94] },
      b: { S: [60, 92], P: [100, 94], E: [50, 104], W: [42, 96], K: [128, 94], A: [140, 68] } } },
  { name: 'Leg extension', group: 'Jambes', muscles: ['Quadriceps'], equip: 'Machine', sets: 3, reps: 12, rest: 60,
    tips: ['Dos calé, mains sur les poignées', 'Tends les jambes complètement', 'Marque un temps en haut, redescends en contrôle'],
    scene: { props: '<line class="prop" x1="78" y1="50" x2="82" y2="100"/>' + SEAT(78, 100, 40), moving: [{ t: 'roller', at: 'A' }],
      a: { P: [90, 96], S: [86, 58], E: [92, 78], W: [100, 96], K: [118, 96], A: [122, 126] },
      b: { P: [90, 96], S: [86, 58], E: [92, 78], W: [100, 96], K: [118, 96], A: [146, 90] } } },
  { name: 'Mollets debout', group: 'Jambes', muscles: ['Mollets'], equip: 'Haltères', sets: 4, reps: 15, rest: 60,
    tips: ['Monte le plus haut possible sur la pointe des pieds', 'Marque une pause en haut', 'Descends lentement, talons bas'],
    scene: { props: '', moving: [{ t: 'db', at: 'W' }],
      a: { T: [112, 128] },
      b: { S: [100, 22], E: [100, 44], W: [100, 66], P: [100, 60], K: [101, 90], A: [102, 120], T: [112, 128] } } },
  { name: 'Hip thrust', group: 'Jambes', muscles: ['Fessiers', 'Ischios'], equip: 'Barre', sets: 3, reps: 10, rest: 90,
    tips: ['Haut du dos appuyé sur le banc', 'Pousse les hanches vers le haut en serrant les fessiers', 'Menton rentré, côtes basses'],
    scene: { props: '<rect class="prop-fill" x="20" y="92" width="40" height="6" rx="2"/><line class="prop" x1="40" y1="98" x2="40" y2="130"/>', moving: [{ t: 'plate', at: 'W' }],
      a: { S: [56, 90], P: [92, 112], K: [118, 92], A: [124, 126], E: [72, 104], W: [90, 106] },
      b: { S: [56, 90], P: [96, 88], K: [124, 88], A: [124, 126], E: [74, 82], W: [94, 82] } } },

  { name: 'Fentes bulgares', group: 'Jambes', muscles: ['Quadriceps', 'Fessiers'], equip: 'Haltères', sets: 3, reps: 10, rest: 90,
    tips: ['Pied arrière posé sur le banc, pied avant loin devant', 'Descends à la verticale, buste droit', 'Pousse sur le talon avant pour remonter'],
    scene: { props: '<rect class="prop-fill" x="28" y="96" width="40" height="6" rx="2"/><line class="prop" x1="48" y1="102" x2="48" y2="130"/>', moving: [{ t: 'dbv', at: 'W' }],
      a: { S: [100, 30], P: [100, 68], E: [101, 52], W: [102, 74], K: [116, 96], A: [116, 128], K2: [86, 92], A2: [62, 96] },
      b: { S: [100, 54], P: [100, 92], E: [101, 76], W: [102, 98], K: [126, 100], A: [122, 128], K2: [80, 116], A2: [62, 96] } } },
  { name: 'Goblet squat', group: 'Jambes', muscles: ['Quadriceps', 'Fessiers'], equip: 'Haltère', sets: 3, reps: 12, rest: 90,
    tips: ['Haltère tenu contre la poitrine, coudes vers le bas', 'Descends entre tes talons, buste droit', 'Remonte en poussant le sol'],
    scene: { props: '', moving: [{ t: 'dbv', at: 'W' }],
      a: { E: [104, 50], W: [114, 40] },
      b: { A: [100, 128], K: [120, 100], P: [86, 98], S: [100, 63], E: [110, 82], W: [120, 70] } } },
  { name: 'Front squat', group: 'Jambes', muscles: ['Quadriceps', 'Fessiers'], equip: 'Barre', sets: 4, reps: 6, rest: 150,
    tips: ['Barre posée sur l’avant des épaules, coudes hauts', 'Buste bien droit pendant la descente', 'Descends sous la parallèle si ta mobilité le permet'],
    scene: { props: '', moving: [{ t: 'plate', at: 'W' }],
      a: { E: [118, 40], W: [108, 30] },
      b: { A: [100, 128], K: [120, 100], P: [86, 98], S: [100, 62], E: [118, 72], W: [108, 62] } } },
  { name: 'Good morning', group: 'Jambes', muscles: ['Ischios', 'Lombaires'], equip: 'Barre', sets: 3, reps: 10, rest: 90,
    tips: ['Barre sur le haut du dos, genoux légèrement fléchis', 'Penche le buste en poussant les hanches en arrière, dos plat', 'Remonte en contractant fessiers et ischios'],
    scene: { props: '', moving: [{ t: 'plate', at: 'W' }],
      a: { E: [86, 44], W: [98, 30] },
      b: { K: [104, 100], P: [86, 72], S: [122, 52], E: [108, 60], W: [120, 46] } } },
  { name: 'Kettlebell swing', group: 'Jambes', muscles: ['Fessiers', 'Ischios'], equip: 'Kettlebell', sets: 4, reps: 15, rest: 60,
    tips: ['Le mouvement vient des hanches, pas des bras', 'Pousse les hanches vers l’avant de façon explosive', 'Laisse la kettlebell redescendre entre les jambes, dos plat'],
    scene: { props: '', moving: [{ t: 'roller', at: 'W' }],
      a: { K: [108, 102], P: [86, 76], S: [120, 56], E: [114, 78], W: [106, 98] },
      b: { K: [101, 98], P: [99, 68], S: [102, 30], E: [122, 33], W: [142, 36] } } },
  { name: 'Adducteurs machine', group: 'Jambes', muscles: ['Adducteurs'], equip: 'Machine', sets: 3, reps: 15, rest: 60,
    tips: ['Dos calé contre le dossier', 'Serre les jambes en contrôlant le mouvement', 'Ouvre lentement sans forcer en fin d’amplitude'],
    scene: { props: SEAT(80, 98, 40), moving: [],
      a: { S: [100, 60], P: [100, 96], E: [86, 76], W: [84, 94], E2: [114, 76], W2: [116, 94], K: [78, 102], A: [70, 126], K2: [122, 102], A2: [130, 126] },
      b: { S: [100, 60], P: [100, 96], E: [86, 76], W: [84, 94], E2: [114, 76], W2: [116, 94], K: [94, 102], A: [93, 126], K2: [106, 102], A2: [107, 126] } } },
  { name: 'Abducteurs machine', group: 'Jambes', muscles: ['Fessiers', 'Abducteurs'], equip: 'Machine', sets: 3, reps: 15, rest: 60,
    tips: ['Dos calé, buste immobile', 'Écarte les jambes en poussant avec l’extérieur des cuisses', 'Reviens lentement'],
    scene: { props: SEAT(80, 98, 40), moving: [],
      a: { S: [100, 60], P: [100, 96], E: [86, 76], W: [84, 94], E2: [114, 76], W2: [116, 94], K: [94, 102], A: [93, 126], K2: [106, 102], A2: [107, 126] },
      b: { S: [100, 60], P: [100, 96], E: [86, 76], W: [84, 94], E2: [114, 76], W2: [116, 94], K: [76, 102], A: [68, 126], K2: [124, 102], A2: [132, 126] } } },
  { name: 'Mollets assis', group: 'Jambes', muscles: ['Mollets'], equip: 'Machine', sets: 4, reps: 15, rest: 60,
    tips: ['Genoux bloqués sous les appuis', 'Monte sur la pointe des pieds le plus haut possible', 'Descends en étirant bien le mollet'],
    scene: { props: SEAT(70, 98, 36), moving: [{ t: 'handle', at: 'K' }],
      a: { P: [86, 96], S: [86, 58], E: [96, 76], W: [112, 88], K: [114, 92], A: [116, 122], T: [128, 128] },
      b: { K: [114, 86], A: [117, 116], T: [128, 128] } } },

  /* ---------- Abdos ---------- */
  { name: 'Crunch', group: 'Abdos', muscles: ['Abdominaux'], equip: 'Poids du corps', sets: 3, reps: 15, rest: 45,
    tips: ['Bas du dos au sol', 'Enroule le buste en rapprochant les côtes du bassin', 'Ne tire pas sur la nuque'],
    scene: { props: '', moving: [],
      a: { S: [60, 122], P: [98, 124], K: [118, 100], A: [140, 124], E: [56, 106], W: [50, 116] },
      b: { S: [70, 104], P: [98, 124], K: [118, 100], A: [140, 124], E: [64, 88], W: [58, 98] } } },
  { name: 'Gainage', group: 'Abdos', muscles: ['Abdominaux', 'Gainage'], equip: 'Poids du corps', sets: 3, reps: 45, rest: 45,
    tips: ['Appui sur les avant-bras, coudes sous les épaules', 'Corps aligné, fessiers serrés', 'Respire calmement (reps = secondes)'],
    scene: { props: '', moving: [],
      a: { A: [40, 124], K: [70, 116], P: [100, 107], S: [136, 98], E: [138, 122], W: [160, 124] },
      b: { A: [40, 124], K: [70, 115], P: [100, 104], S: [136, 97], E: [138, 122], W: [160, 124] } } },
  { name: 'Relevé de jambes suspendu', group: 'Abdos', muscles: ['Abdominaux', 'Fléchisseurs de hanche'], equip: 'Barre fixe', sets: 3, reps: 12, rest: 60,
    tips: ['Suspendu bras tendus, sans balancer', 'Monte les jambes jusqu’à l’horizontale', 'Redescends lentement'],
    scene: { props: PULLUP, moving: [],
      a: { W: [100, -14], E: [100, 8], S: [100, 30], P: [100, 68], K: [100, 98], A: [100, 126] },
      b: { W: [100, -14], E: [100, 8], S: [100, 30], P: [100, 68], K: [130, 62], A: [158, 56] } } },
  { name: 'Roulette abdominale', group: 'Abdos', muscles: ['Abdominaux', 'Gainage'], equip: 'Roue', sets: 3, reps: 10, rest: 60,
    tips: ['À genoux, bras tendus sous les épaules', 'Roule vers l’avant en gardant le dos plat', 'Reviens en contractant les abdos, sans creuser'],
    scene: { props: '', moving: [{ t: 'roller', at: 'W' }],
      a: { K: [80, 126], A: [54, 126], P: [84, 96], S: [112, 78], E: [115, 100], W: [118, 121] },
      b: { K: [80, 126], A: [54, 126], P: [104, 110], S: [140, 102], E: [160, 111], W: [178, 121] } } },
  { name: 'Crunch à la poulie', group: 'Abdos', muscles: ['Abdominaux'], equip: 'Poulie', sets: 3, reps: 15, rest: 60,
    tips: ['À genoux face à la poulie, corde tenue près de la tête', 'Enroule le buste vers le bas en rapprochant les coudes des cuisses', 'Garde les hanches fixes'],
    scene: { props: '<circle class="prop" cx="124" cy="-14" r="4"/>', moving: [{ t: 'cable', at: 'W', to: [124, -14] }],
      a: { A: [62, 126], K: [90, 126], P: [92, 96], S: [100, 60], E: [114, 70], W: [110, 50] },
      b: { A: [62, 126], K: [90, 126], P: [90, 96], S: [122, 84], E: [118, 104], W: [130, 88] } } },
  { name: 'Mountain climbers', group: 'Abdos', muscles: ['Abdominaux', 'Gainage'], equip: 'Poids du corps', sets: 3, reps: 30, rest: 45,
    tips: ['Position de pompe, mains sous les épaules', 'Ramène les genoux vers la poitrine en alternant', 'Garde les hanches basses (reps = secondes)'],
    scene: { props: '', moving: [],
      a: { A: [40, 126], K: [70, 116], P: [100, 106], S: [138, 92], E: [140, 110], W: [140, 128], K2: [70, 116], A2: [40, 126] },
      b: { K2: [124, 110], A2: [106, 126] } } },
  { name: 'Relevé de jambes au sol', group: 'Abdos', muscles: ['Abdominaux', 'Fléchisseurs de hanche'], equip: 'Poids du corps', sets: 3, reps: 12, rest: 45,
    tips: ['Allongé, bas du dos plaqué au sol', 'Monte les jambes tendues jusqu’à la verticale', 'Redescends lentement sans toucher le sol'],
    scene: { props: '', moving: [],
      a: { S: [60, 122], P: [98, 124], E: [80, 125], W: [100, 127], K: [128, 123], A: [158, 122] },
      b: { K: [104, 94], A: [110, 64] } } },
];

EXERCISES.forEach(ex => {
  ex.id = ex.name;
  ex.scene.a = pose(ex.scene.a);
  ex.scene.b = pose(Object.assign({}, ex.scene.a, ex.scene.b));
});

const GROUPS = ['Pecs', 'Dos', 'Épaules', 'Bras', 'Jambes', 'Abdos'];
const normName = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim();
const EX_INDEX = new Map(EXERCISES.map(e => [normName(e.name), e]));
const findExercise = name => EX_INDEX.get(normName(name)) || null;

/* ---------- Rendu : pictogrammes en silhouette pleine ----------
   Chaque membre garde une longueur fixe : l'animation fait tourner les segments autour des articulations
   (interpolation des angles) au lieu de déplacer les points en ligne droite, ce qui évitait les déformations.
   Une main ou un pied posé au même endroit au départ et à l'arrivée reste fixe (cinématique inverse). */
const REDUCED_MOTION = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const r1 = n => Math.round(n * 10) / 10;
const fp = p => `${r1(p[0])} ${r1(p[1])}`;
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
const mul = (a, k) => [a[0] * k, a[1] * k];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
const dir = t => [Math.cos(t), Math.sin(t)];
const lerpP = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const lerpA = (a, b, t) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return a + d * t; };
const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);

// Vues de face (pas de pied dessiné)
const FRONT_VIEW = new Set(['Butterfly', 'Écarté poulie basse', 'Crossover poulie haute', 'Écarté à la poulie', 'Élévations latérales', 'Adducteurs machine', 'Abducteurs machine']);

// Segments du corps mis en couleur selon les muscles travaillés
const MUSCLE_SEGMENTS = [
  [/pec|epaule|dos|lombaire|abdo|gainage|flechisseur|trapeze/, ['S-P']],
  [/biceps|triceps/, ['S-E', 'S-E2']],
  [/quadri|ischio|fessier|adducteur|abducteur/, ['P-K', 'P-K2']],
  [/mollet/, ['K-A', 'K2-A2']],
];
function hlSegments(ex) {
  const set = new Set();
  ex.muscles.forEach(m => { const n = normName(m); MUSCLE_SEGMENTS.forEach(([re, segs]) => { if (re.test(n)) segs.forEach(s => set.add(s)); }); });
  return set;
}

const CHAINS = [['S', 'E', 'W'], ['S', 'E2', 'W2'], ['P', 'K', 'A'], ['P', 'K2', 'A2']];
function rig(ex) {
  if (ex._rig) return ex._rig;
  const { a, b } = ex.scene, front = FRONT_VIEW.has(ex.name);
  // Vue de face : bras attachés aux épaules et jambes aux hanches, de part et d'autre du tronc
  const offset = (k0, k1) => {
    if (!front) return [0, 0];
    const sx = Math.sign(a[k1][0] - a[k0][0]) || (k1.endsWith('2') ? 1 : -1);
    return k0 === 'S' ? [sx * 8, 3] : [sx * 5, 0];
  };
  const L = (k1, k2, off = [0, 0]) => (dist(add(a[k1], off), a[k2]) + dist(add(b[k1], off), b[k2])) / 2;
  return (ex._rig = {
    torso: L('P', 'S'),
    hl: hlSegments(ex),
    front,
    proj: !!ex.scene.proj,
    chains: CHAINS.filter(c => a[c[1]] && a[c[2]]).map(([k0, k1, k2]) => {
      const off = offset(k0, k1);
      return {
        k0, k1, k2, off, bk: front ? `${k0}_${k1}` : k0, L1: L(k0, k1, off), L2: L(k1, k2),
        planted: dist(a[k2], b[k2]) < 1.5,
        side: (ca => Math.sign(ca) || 1)([cross(add(a[k0], off), a[k2], a[k1]), cross(add(b[k0], off), b[k2], b[k1])].sort((x, y) => Math.abs(y) - Math.abs(x))[0]), // sens de flexion le plus marqué
      };
    }),
    footPlanted: a.T ? dist(a.T, b.T) < 1.5 : false,
  });
}
// Deux segments de longueurs L1, L2 reliant base à cible, coude/genou du côté « side »
function solve2(base, target, L1, L2, side) {
  const d = Math.max(Math.abs(L1 - L2) + 0.01, Math.min(L1 + L2 - 0.01, dist(base, target)));
  const b0 = ang(base, target);
  const c = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
  let mid = add(base, mul(dir(b0 + c), L1));
  if (Math.sign(cross(base, target, mid)) !== side) mid = add(base, mul(dir(b0 - c), L1));
  return [mid, add(mid, mul(dir(ang(mid, target)), L2))];
}
// Position du corps à l'instant t (0 = départ, 1 = arrivée)
function poseAt(ex, t) {
  const { a, b } = ex.scene, R = rig(ex), o = {};
  o.P = lerpP(a.P, b.P, t);
  const th = lerpA(ang(a.P, a.S), ang(b.P, b.S), t);
  o.S = add(o.P, mul(dir(th), R.torso));
  o.H = add(o.S, mul(dir(th), 20));
  for (const c of R.chains) {
    const base = o[c.bk] = add(o[c.k0], c.off);
    if (c.planted) { [o[c.k1], o[c.k2]] = solve2(base, a[c.k2], c.L1, c.L2, c.side); continue; }
    if (R.proj) { // mouvement vers l'avant vu de face : le membre raccourcit en perspective
      const rel = (k0, k1) => lerpP([a[k1][0] - a[k0][0], a[k1][1] - a[k0][1]], [b[k1][0] - b[k0][0], b[k1][1] - b[k0][1]], t);
      o[c.k1] = add(base, add(rel(c.k0, c.k1), mul(c.off, -1)));
      o[c.k2] = add(o[c.k1], rel(c.k1, c.k2));
      continue;
    }
    const f1 = lerpA(ang(a[c.k0], a[c.k1]), ang(b[c.k0], b[c.k1]), t);
    const f2 = lerpA(ang(a[c.k1], a[c.k2]), ang(b[c.k1], b[c.k2]), t);
    o[c.k1] = add(base, mul(dir(f1), c.L1));
    o[c.k2] = add(o[c.k1], mul(dir(f2), c.L2));
  }
  if (a.T) o.T = R.footPlanted ? a.T : add(o.A, mul(dir(lerpA(ang(a.A, a.T), ang(b.A, b.T), t)), dist(a.A, a.T)));
  return o;
}

// Membre effilé aux bouts arrondis (largeur w1 côté p, w2 côté q)
function capsule(p, q, w1, w2, cls) {
  const d = dist(p, q) || 0.01, n = [-(q[1] - p[1]) / d, (q[0] - p[0]) / d], h1 = w1 / 2, h2 = w2 / 2;
  return `<path class="${cls}" d="M${fp(add(p, mul(n, h1)))}L${fp(add(q, mul(n, h2)))}A${h2} ${h2} 0 0 0 ${fp(add(q, mul(n, -h2)))}L${fp(add(p, mul(n, -h1)))}A${h1} ${h1} 0 0 0 ${fp(add(p, mul(n, h1)))}Z"/>`;
}
const WIDTH = { torso: [19, 15], thigh: [13, 9.5], shin: [9.5, 7], arm: [9, 7.5], fore: [7.5, 6], foot: [6.5, 5] };
function bodySvg(ex, o) {
  const R = rig(ex);
  // k0 = articulation du tronc (S ou P) : en vue de face, le membre part de l'épaule ou de la hanche décalée
  const part = (k1, k2, w) => {
    const from = R.front && (k1 === 'S' || k1 === 'P') && k2 !== 'P' && k2 !== 'S' ? o[`${k1}_${k2}`] : o[k1];
    return capsule(from, o[k2], ...WIDTH[w], R.hl.has(`${k1}-${k2}`) ? 'hl' : 'bd');
  };
  const hand = k => `<circle class="bd" cx="${r1(o[k][0])}" cy="${r1(o[k][1])}" r="3.8"/>`;
  const head = `<circle class="bd" cx="${r1(o.H[0])}" cy="${r1(o.H[1])}" r="10.5"/>`;
  const foot = (k, kk) => {
    if (R.front) return '';
    if (k === 'A' && o.T) return capsule(o.A, o.T, ...WIDTH.foot, 'bd');
    const s = ang(o[kk], o[k]); let f = s + Math.PI / 2; if (Math.cos(f) < 0) f = s - Math.PI / 2;
    return capsule(o[k], add(o[k], mul(dir(f), 9)), ...WIDTH.foot, 'bd');
  };
  const leg2 = o.K2 ? part('P', 'K2', 'thigh') + part('K2', 'A2', 'shin') + foot('A2', 'K2') : '';
  const arm2 = o.E2 ? part('S', 'E2', 'arm') + part('E2', 'W2', 'fore') + hand('W2') : '';
  const leg = part('P', 'K', 'thigh') + part('K', 'A', 'shin') + foot('A', 'K');
  const arm = part('S', 'E', 'arm') + part('E', 'W', 'fore') + hand('W');
  // Vue de face : les deux côtés sont visibles, les bras passent devant le tronc et le visage
  if (R.front) return leg2 + leg + part('S', 'P', 'torso') + head + arm2 + arm;
  return `<g class="far">${leg2}${arm2}</g>${leg}${part('S', 'P', 'torso')}${ex.scene.mid || ''}${arm}${head}`;
}
const ln = (p, q, cls) => `<line class="${cls}" x1="${r1(p[0])}" y1="${r1(p[1])}" x2="${r1(q[0])}" y2="${r1(q[1])}"/>`;
function frameSvg(ex, t) {
  const o = poseAt(ex, t);
  let back = '', front = '';
  for (const m of ex.scene.moving) {
    const p = o[m.at];
    if (m.t === 'cable') back += ln(p, m.to, 'cable');
    else if (m.t === 'pad') { const sh = [Math.sign(p[0] - o.S[0]) * 6.5, 0]; front += ln(add(o[m.from], sh), add(p, sh), 'pad'); } // coussin contre l'avant-bras, côté extérieur
    else if (m.t === 'foot') back += ln(add(p, [2, -16]), add(p, [10, 12]), 'handle');
    else if (m.t === 'plate') front += ln(add(p, [0, -12]), add(p, [0, 12]), 'plate') + `<circle class="bar-end" cx="${r1(p[0])}" cy="${r1(p[1])}" r="2.5"/>`;
    else if (m.t === 'db') front += ln(add(p, [-8, 0]), add(p, [8, 0]), 'db');
    else if (m.t === 'dbv') front += ln(add(p, [0, -8]), add(p, [0, 8]), 'db');
    else if (m.t === 'handle') front += ln(add(p, [-12, 0]), add(p, [12, 0]), 'handle');
    else if (m.t === 'roller') front += `<circle class="roller" cx="${r1(p[0])}" cy="${r1(p[1])}" r="6.5"/>`;
  }
  return back + bodySvg(ex, o) + front;
}

// Cadre de la scène : englobe tout le mouvement, l'équipement et le décor, au format 5:4
function sceneBox(ex) {
  if (ex._box) return ex._box;
  const xs = [], ys = [];
  const addPt = (x, y, r = 0) => { xs.push(x - r, x + r); ys.push(y - r, y + r); };
  for (const t of [0, 0.25, 0.5, 0.75, 1]) {
    const o = poseAt(ex, t);
    Object.entries(o).forEach(([k, [x, y]]) => addPt(x, y, k === 'H' ? 12 : 8));
    ex.scene.moving.forEach(m => { const q = o[m.at]; if (q) addPt(q[0], q[1], 13); if (m.to) addPt(m.to[0], m.to[1], 5); });
  }
  const num = (s, k) => { const m = s.match(new RegExp(`\\b${k}="(-?[\\d.]+)"`)); return m ? Number(m[1]) : null; };
  (ex.scene.props.match(/<(line|rect|circle)[^>]*>/g) || []).forEach(tag => {
    if (tag.startsWith('<line')) { addPt(num(tag, 'x1'), num(tag, 'y1')); addPt(num(tag, 'x2'), Math.min(num(tag, 'y2'), 130)); }
    else if (tag.startsWith('<rect')) { addPt(num(tag, 'x'), num(tag, 'y')); addPt(num(tag, 'x') + num(tag, 'width'), num(tag, 'y') + num(tag, 'height')); }
    else addPt(num(tag, 'cx'), num(tag, 'cy'), num(tag, 'r'));
  });
  ys.push(134);
  const x0 = Math.min(...xs) - 6, x1 = Math.max(...xs) + 6, y0 = Math.min(...ys) - 6, y1 = Math.max(...ys);
  let w = Math.max(x1 - x0, 96), h = y1 - y0;
  if (w / h < 1.25) w = h * 1.25; else h = w / 1.25;
  const cx = (x0 + x1) / 2;
  return (ex._box = [r1(cx - w / 2), r1(y1 - h), r1(w), r1(h)]);
}

function exerciseSvg(ex, opts = {}) {
  const { animate = true, label = true } = opts;
  if (!ex) return `<svg class="fig" viewBox="0 -24 200 160" aria-hidden="true"><line class="floor" x1="10" y1="130" x2="190" y2="130"/><text x="100" y="80" text-anchor="middle" class="fig-q">?</text></svg>`;
  const anim = animate && !REDUCED_MOTION;
  const vb = sceneBox(ex);
  // Vignette fixe : position d'arrivée, avec la position de départ en filigrane
  const ghost = anim ? '' : `<g class="ghost">${bodySvg(ex, poseAt(ex, 0))}</g>`;
  const name = label ? `role="img" aria-label="Illustration : ${ex.name}"` : 'aria-hidden="true"';
  return `<svg class="fig" viewBox="${vb.join(' ')}" ${name}${anim ? ` data-anim="${EXERCISES.indexOf(ex)}"` : ''}>` +
    `<line class="floor" x1="${vb[0] - 20}" y1="130" x2="${vb[0] + vb[2] + 20}" y2="130"/>${ex.scene.props}${ghost}<g class="dyn">${frameSvg(ex, anim ? 0 : 1)}</g></svg>`;
}

/* ---------- Animation (une seule boucle pour toutes les illustrations visibles) ---------- */
const CYCLE_MS = 2800;
let figRaf = 0, figLast = 0;
function figLoop(now) {
  const els = document.querySelectorAll('svg.fig[data-anim]');
  if (!els.length) { figRaf = 0; return; }
  if (now - figLast > 30) { // ~30 images/s, suffisant et économe en batterie
    figLast = now;
    const t = 0.5 - 0.5 * Math.cos((now % CYCLE_MS) / CYCLE_MS * 2 * Math.PI);
    els.forEach(el => { const ex = EXERCISES[Number(el.dataset.anim)]; const g = el.querySelector('.dyn'); if (ex && g) g.innerHTML = frameSvg(ex, t); });
  }
  figRaf = requestAnimationFrame(figLoop);
}
function startFigAnim() { if (!figRaf && !REDUCED_MOTION) figRaf = requestAnimationFrame(figLoop); }
