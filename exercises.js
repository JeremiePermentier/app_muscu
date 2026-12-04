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
      b: { S: [64, 70], P: [92, 100], K: [120, 98], A: [124, 128], E: [52, 84], W: [68, 72] } } },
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
    scene: { props: '<line class="prop" x1="56" y1="10" x2="56" y2="130"/><line class="prop" x1="144" y1="10" x2="144" y2="130"/><line class="prop" x1="56" y1="10" x2="144" y2="10"/>' + SEAT(82, 100, 36), moving: [{ t: 'pad', at: 'W', from: 'E' }, { t: 'pad', at: 'W2', from: 'E2' }],
      a: { S: [100, 60], P: [100, 98], K: [90, 104], A: [88, 128], K2: [110, 104], A2: [112, 128], E: [78, 60], W: [78, 38], E2: [122, 60], W2: [122, 38] },
      b: { S: [100, 60], P: [100, 98], K: [90, 104], A: [88, 128], K2: [110, 104], A2: [112, 128], E: [94, 60], W: [96, 38], E2: [106, 60], W2: [104, 38] } } },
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

  /* ---------- Jambes ---------- */
  { name: 'Squat', group: 'Jambes', muscles: ['Quadriceps', 'Fessiers'], equip: 'Barre', sets: 4, reps: 6, rest: 150,
    tips: ['Pieds largeur d’épaules, pointes légèrement ouvertes', 'Descends en poussant les hanches en arrière, dos droit', 'Genoux dans l’axe des pieds, remonte en poussant le sol'],
    scene: { props: '', moving: [{ t: 'plate', at: 'W' }],
      a: { E: [86, 44], W: [98, 28] },
      b: { A: [100, 128], K: [124, 104], P: [96, 96], S: [112, 62], E: [96, 76], W: [110, 60] } } },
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
      b: { A: [100, 128], K: [124, 104], P: [96, 96], S: [110, 60], E: [114, 80], W: [124, 70] } } },
  { name: 'Front squat', group: 'Jambes', muscles: ['Quadriceps', 'Fessiers'], equip: 'Barre', sets: 4, reps: 6, rest: 150,
    tips: ['Barre posée sur l’avant des épaules, coudes hauts', 'Buste bien droit pendant la descente', 'Descends sous la parallèle si ta mobilité le permet'],
    scene: { props: '', moving: [{ t: 'plate', at: 'W' }],
      a: { E: [118, 40], W: [108, 30] },
      b: { A: [100, 128], K: [124, 104], P: [98, 98], S: [108, 60], E: [126, 70], W: [116, 60] } } },
  { name: 'Good morning', group: 'Jambes', muscles: ['Ischios', 'Lombaires'], equip: 'Barre', sets: 3, reps: 10, rest: 90,
    tips: ['Barre sur le haut du dos, genoux légèrement fléchis', 'Penche le buste en poussant les hanches en arrière, dos plat', 'Remonte en contractant fessiers et ischios'],
    scene: { props: '', moving: [{ t: 'plate', at: 'W' }],
      a: { E: [86, 44], W: [98, 30] },
      b: { K: [104, 100], P: [86, 72], S: [122, 52], E: [108, 60], W: [120, 46] } } },
  { name: 'Kettlebell swing', group: 'Jambes', muscles: ['Fessiers', 'Ischios'], equip: 'Kettlebell', sets: 4, reps: 15, rest: 60,
    tips: ['Le mouvement vient des hanches, pas des bras', 'Pousse les hanches vers l’avant de façon explosive', 'Laisse la kettlebell redescendre entre les jambes, dos plat'],
    scene: { props: '', moving: [{ t: 'roller', at: 'W' }],
      a: { K: [108, 102], P: [86, 76], S: [120, 56], E: [114, 78], W: [106, 98] },
      b: { E: [120, 36], W: [142, 38] } } },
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

/* ---------- Rendu SVG ---------- */
const REDUCED_MOTION = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const r1 = n => Math.round(n * 10) / 10;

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

// Cadre de la scène : englobe les deux positions, l'équipement et le décor, au format 5:4
function sceneBox(ex) {
  const { a, b, props, moving } = ex.scene;
  const xs = [], ys = [];
  const add = (x, y, r = 0) => { xs.push(x - r, x + r); ys.push(y - r, y + r); };
  [a, b].forEach(p => {
    Object.values(p).forEach(([x, y]) => add(x, y, 6));
    const h = headPos(p); add(h[0], h[1], 12);
    moving.forEach(m => { const q = p[m.at]; if (q) add(q[0], q[1], m.t === 'plate' ? 13 : 14); if (m.to) add(m.to[0], m.to[1], 5); });
  });
  const num = (s, k) => { const m = s.match(new RegExp(`\\b${k}="(-?[\\d.]+)"`)); return m ? Number(m[1]) : null; };
  (props.match(/<(line|rect|circle)[^>]*>/g) || []).forEach(t => {
    if (t.startsWith('<line')) { add(num(t, 'x1'), num(t, 'y1')); add(num(t, 'x2'), Math.min(num(t, 'y2'), 130)); }
    else if (t.startsWith('<rect')) { add(num(t, 'x'), num(t, 'y')); add(num(t, 'x') + num(t, 'width'), num(t, 'y') + num(t, 'height')); }
    else add(num(t, 'cx'), num(t, 'cy'), num(t, 'r'));
  });
  ys.push(134);
  let x0 = Math.min(...xs) - 6, x1 = Math.max(...xs) + 6, y0 = Math.min(...ys) - 6, y1 = Math.max(...ys);
  let w = Math.max(x1 - x0, 96), h = y1 - y0;
  if (w / h < 1.25) w = h * 1.25; else h = w / 1.25;
  const cx = (x0 + x1) / 2;
  return [r1(cx - w / 2), r1(y1 - h), r1(w), r1(h)];
}
function headPos(p) { const dx = p.S[0] - p.P[0], dy = p.S[1] - p.P[1], d = Math.hypot(dx, dy) || 1; return [p.S[0] + dx / d * 15, p.S[1] + dy / d * 15]; }

function exerciseSvg(ex, opts = {}) {
  const { animate = true, label = true } = opts;
  if (!ex) {
    return `<svg class="fig" viewBox="0 -24 200 160" aria-hidden="true"><line class="floor" x1="10" y1="130" x2="190" y2="130"/><text x="100" y="80" text-anchor="middle" class="fig-q">?</text></svg>`;
  }
  const { a, b, props, moving } = ex.scene;
  const anim = animate && !REDUCED_MOTION;
  const from = anim ? a : b; // vignette fixe : position d'arrivée, avec la position de départ en filigrane
  const hl = hlSegments(ex);
  const vb = sceneBox(ex);
  const A_ = (attr, v0, v1) => (!anim || r1(v0) === r1(v1)) ? '' :
    `<animate attributeName="${attr}" values="${r1(v0)};${r1(v1)};${r1(v0)}" dur="2.8s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines=".45 0 .55 1;.45 0 .55 1"/>`;
  const seg = (p0a, p0b, p1a, p1b, cls) => `<line class="${cls}" x1="${r1(p0a[0])}" y1="${r1(p0a[1])}" x2="${r1(p0b[0])}" y2="${r1(p0b[1])}">${A_('x1', p0a[0], p1a[0])}${A_('y1', p0a[1], p1a[1])}${A_('x2', p0b[0], p1b[0])}${A_('y2', p0b[1], p1b[1])}</line>`;
  const circle = (c0, c1, r, cls) => `<circle class="${cls}" cx="${r1(c0[0])}" cy="${r1(c0[1])}" r="${r}">${A_('cx', c0[0], c1[0])}${A_('cy', c0[1], c1[1])}</circle>`;
  const off = (p, dx, dy) => [p[0] + dx, p[1] + dy];

  // Corps : [articulation 1, articulation 2, classe de largeur]
  const BODY = [['P', 'K', 'thigh'], ['K', 'A', 'shin'], ['S', 'P', 'torso'], ['S', 'E', 'arm'], ['E', 'W', 'fore']];
  const BODY2 = [['P', 'K2', 'thigh'], ['K2', 'A2', 'shin'], ['S', 'E2', 'arm'], ['E2', 'W2', 'fore']].filter(([, k]) => a[k]);
  const limb = (pose0, pose1, [k1, k2, w], extra) => {
    const key = `${k1}-${k2}`;
    const cls = `limb ${w}${hl.has(key) ? ' hl' : ''}${extra}`;
    return seg(pose0[k1], pose0[k2], pose1[k1], pose1[k2], cls);
  };
  const figure = (p0, p1, extra) => {
    const back = BODY2.map(s => limb(p0, p1, s, extra + ' far')).join('');
    const front = BODY.map(s => limb(p0, p1, s, extra)).join('');
    const foot = a.T ? seg(p0.A, p0.T, p1.A, p1.T, 'limb foot' + extra) : '';
    const hands = ['W', 'W2'].filter(k => a[k]).map(k => circle(p0[k], p1[k], 3.6, 'hand' + extra + (k === 'W2' ? ' far' : ''))).join('');
    return back + front + foot + circle(headPos(p0), headPos(p1), 10, 'head' + extra) + hands;
  };

  let back = '', front = '';
  for (const m of moving) {
    const p0 = from[m.at], p1 = b[m.at];
    if (m.t === 'cable') back += seg(p0, m.to, p1, m.to, 'cable');
    else if (m.t === 'plate') front += seg(off(p0, 0, -12), off(p0, 0, 12), off(p1, 0, -12), off(p1, 0, 12), 'plate') + circle(p0, p1, 2.5, 'bar-end');
    else if (m.t === 'db') front += seg(off(p0, -8, 0), off(p0, 8, 0), off(p1, -8, 0), off(p1, 8, 0), 'db');
    else if (m.t === 'handle') front += seg(off(p0, -12, 0), off(p0, 12, 0), off(p1, -12, 0), off(p1, 12, 0), 'handle');
    else if (m.t === 'dbv') front += seg(off(p0, 0, -8), off(p0, 0, 8), off(p1, 0, -8), off(p1, 0, 8), 'db');
    else if (m.t === 'pad') back += seg(from[m.from], p0, b[m.from], p1, 'pad');
    else if (m.t === 'roller') front += circle(p0, p1, 6.5, 'roller');
    else if (m.t === 'foot') back += seg(off(p0, 2, -16), off(p0, 10, 12), off(p1, 2, -16), off(p1, 10, 12), 'handle');
  }
  const ghost = anim ? '' : `<g class="ghost">${figure(a, a, '')}</g>`;
  const name = label ? `role="img" aria-label="Illustration : ${ex.name}"` : 'aria-hidden="true"';
  return `<svg class="fig" viewBox="${vb.join(' ')}" ${name}>
    <line class="floor" x1="${vb[0] - 20}" y1="130" x2="${vb[0] + vb[2] + 20}" y2="130"/>${props}${back}${ghost}
    ${figure(from, b, '')}${front}
  </svg>`;
}
