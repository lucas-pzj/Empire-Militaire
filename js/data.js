'use strict';
// ===================== LES DONNÉES : armées, grades, unités, théâtres, gens =====================
const VERSION = 1, START_YEAR = 2027, NSLOT = 3;
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

// ---------- Les quatre armées : vrais grades, vraies unités ----------
const OFF_FR = ['Sous-lieutenant', 'Lieutenant', 'Capitaine', 'Commandant', 'Lieutenant-colonel', 'Colonel', 'Général de brigade', 'Général de division', 'Général de corps d’armée', 'Général d’armée'];
const OFF_US = ['Second Lieutenant', 'First Lieutenant', 'Captain', 'Major', 'Lieutenant Colonel', 'Colonel', 'Brigadier General', 'Major General', 'Lieutenant General', 'General'];
const OFF_UK = ['Second Lieutenant', 'Lieutenant', 'Captain', 'Major', 'Lieutenant Colonel', 'Colonel', 'Brigadier', 'Major General', 'Lieutenant General', 'General'];
const OFF_PT = ['Alferes', 'Tenente', 'Capitão', 'Major', 'Tenente-coronel', 'Coronel', 'Brigadeiro-general', 'Major-general', 'Tenente-general', 'General'];
// les deuxièmes chiffres : le rôle (0 recrue, 1 confirmé, 2 chef d'équipe, 3 chef de groupe, 4 adjoint de section, 5 cadre ancien)
const ARM = {
  fr: {n: 'France', a: 'Armée de terre', f: ['#1f3a8a', '#ffffff', '#d3202e'], cur: '€', capi: 'Paris', min: 'le ministère des Armées', eco: 'Saint-Cyr', ecol: 'Saint-Cyr, à Coëtquidan', conc: 'le concours de l’EMIA', pol: 'la prévôté', top: 'chef d’état-major des armées',
    e: [['Soldat', 0], ['Soldat de 1re classe', 1], ['Caporal', 2], ['Caporal-chef', 2], ['Sergent', 3], ['Sergent-chef', 3], ['Adjudant', 4], ['Adjudant-chef', 5], ['Major', 5]], o: OFF_FR,
    u: {
      ri: {n: '35e régiment d’infanterie', s: '35e RI', v: 'Belfort', d: 'L’infanterie, la vraie : on marche, puis on remarche.', b: '#1c2340', w: 'inf'},
      para: {n: '3e RPIMa', s: '3e RPIMa', v: 'Carcassonne', d: 'Les paras colos. On saute d’abord, on discute en bas.', b: '#9c1f2b', w: 'para'},
      bca: {n: '7e bataillon de chasseurs alpins', s: '7e BCA', v: 'Varces', d: 'La montagne, le froid, une grande tarte sur la tête.', b: '#1b2a55', w: 'mont'},
      leg: {n: '2e régiment étranger de parachutistes', s: '2e REP', v: 'Calvi', d: 'La Légion. Personne ne te demande d’où tu viens. On te demande de courir.', b: '#1f7a3d', w: 'para', ho: 1, r: {0: 'Légionnaire', 1: 'Légionnaire de 1re classe'}},
      sf: {n: '1er RPIMa, forces spéciales', s: '1er RPIMa', v: 'Bayonne', d: 'Les SAS à la française. Officiellement, tu fais du vélo.', b: '#9c1f2b', w: 'sf', el: 1}
    }, med: ['Médaille des blessés de guerre', 'Croix de la Valeur militaire', 'Médaille militaire', 'Légion d’honneur'],
    h: ['Mehdi', 'Kylian', 'Théo', 'Yanis', 'Bastien', 'Moussa', 'Jordan', 'Enzo', 'Karim', 'Loïc', 'Sofiane', 'Damien', 'Ryan', 'Teva', 'Ibrahim', 'Maxence'], fm: ['Inès', 'Chloé', 'Sarah', 'Manon', 'Aïssata', 'Océane', 'Lina', 'Morgane', 'Camille', 'Jade'], su: ['Lefort', 'Benali', 'Marchand', 'Diallo', 'Rossi', 'Kerdoncuff', 'Moreau', 'Traoré', 'Garnier', 'Haddad', 'Pereira', 'Vasseur', 'Teriipaia', 'Blanchard', 'Costa', 'Dumas']},
  us: {n: 'États-Unis', a: 'US Army', f: ['#b22234', '#ffffff', '#3c3b6e'], cur: '$', capi: 'Washington', min: 'le Pentagone', eco: 'West Point', ecol: 'West Point, dans l’État de New York', conc: 'l’Officer Candidate School', pol: 'la CID', top: 'Chairman of the Joint Chiefs',
    e: [['Private', 0], ['Private First Class', 1], ['Specialist', 1], ['Corporal', 2], ['Sergeant', 3], ['Staff Sergeant', 3], ['Sergeant First Class', 4], ['Master Sergeant', 5], ['Sergeant Major', 5]], o: OFF_US,
    u: {
      ri: {n: '3rd Infantry Division', s: '3rd Infantry', v: 'Fort Stewart', d: 'La Géorgie, la chaleur, et un sergent qui ne dort jamais.', b: '#23262b', w: 'inf'},
      para: {n: '82nd Airborne Division', s: '82nd Airborne', v: 'Fort Bragg', d: 'Prêts à partir partout en dix-huit heures. Pas une de plus.', b: '#7c1f2d', w: 'para'},
      bca: {n: '10th Mountain Division', s: '10th Mountain', v: 'Fort Drum', d: 'Des montagnards basés dans une plaine. Ne pose pas la question.', b: '#23262b', w: 'mont'},
      mar: {n: '1st Marine Division', s: '1st Marines', v: 'Camp Pendleton', d: 'Les Marines. Ils arrivent par la mer et ne repartent pas discrètement.', b: '#5b5a3c', w: 'mer', r: {0: 'Private', 1: 'Private First Class', 2: 'Lance Corporal', 3: 'Corporal', 4: 'Sergeant', 5: 'Staff Sergeant', 6: 'Gunnery Sergeant', 7: 'Master Sergeant', 8: 'Sergeant Major'}},
      sf: {n: '75th Ranger Regiment', s: '75th Rangers', v: 'Fort Benning', d: 'Les Rangers ouvrent la voie. Les autres prennent le bus.', b: '#b39a6b', w: 'sf', el: 1},
      sf2: {n: 'Navy SEALs', s: 'Navy SEALs', v: 'Coronado', d: 'Mer, air, terre. Et beaucoup, beaucoup de sable dans le maillot.', b: '#23262b', w: 'sf', el: 1, r: {0: 'Seaman Recruit', 1: 'Seaman Apprentice', 2: 'Seaman', 3: 'Petty Officer Third Class', 4: 'Petty Officer Second Class', 5: 'Petty Officer First Class', 6: 'Chief Petty Officer', 7: 'Senior Chief', 8: 'Master Chief'}, ro: ['Ensign', 'Lieutenant Junior Grade', 'Lieutenant', 'Lieutenant Commander', 'Commander', 'Captain', 'Rear Admiral Lower Half', 'Rear Admiral', 'Vice Admiral', 'Admiral']}
    }, med: ['Purple Heart', 'Bronze Star', 'Silver Star', 'Medal of Honor'],
    h: ['Tyler', 'Marcus', 'Diego', 'Jamal', 'Austin', 'Kevin', 'Luis', 'Brandon', 'Cody', 'Andre', 'Wyatt', 'Hector', 'Travis', 'Malik', 'Danny'], fm: ['Ashley', 'Keisha', 'Maria', 'Brooke', 'Jasmine', 'Riley', 'Megan', 'Rosa'], su: ['Walker', 'Ramirez', 'Johnson', 'Kowalski', 'Brooks', 'Nguyen', 'Carter', 'Ortiz', 'Hayes', 'O’Neil', 'Washington', 'Bennett', 'Flores', 'Reed']},
  uk: {n: 'Royaume-Uni', a: 'British Army', f: ['#012169', '#ffffff', '#c8102e'], cur: '£', capi: 'Londres', min: 'le Ministry of Defence', eco: 'Sandhurst', ecol: 'Sandhurst, dans le Berkshire', conc: 'le passage par Sandhurst', pol: 'la Royal Military Police', top: 'Chief of the Defence Staff',
    e: [['Private', 0], ['Lance Corporal', 2], ['Corporal', 3], ['Sergeant', 4], ['Colour Sergeant', 4], ['Warrant Officer Class 2', 5], ['Warrant Officer Class 1', 5]], o: OFF_UK,
    u: {
      ri: {n: 'The Rifles', s: 'The Rifles', v: 'Edinburgh', d: 'L’infanterie légère. Ils marchent plus vite que tout le monde, exprès.', b: '#1d3b2a', w: 'inf', r: {0: 'Rifleman'}},
      para: {n: 'Parachute Regiment', s: '2 PARA', v: 'Colchester', d: 'Béret bordeaux, pluie fine, et un thé avant de sauter.', b: '#7c1f3a', w: 'para'},
      mar: {n: 'Royal Marines, 45 Commando', s: '45 Commando', v: 'Arbroath', d: 'Trente-deux semaines pour gagner un béret vert. Et l’Écosse en prime.', b: '#1f6b3a', w: 'mer', r: {0: 'Marine'}},
      sf: {n: '22 Special Air Service', s: '22 SAS', v: 'Hereford', d: '« Qui ose gagne. » Et qui en parle au pub s’en va.', b: '#c9b48a', w: 'sf', el: 1, r: {0: 'Trooper'}}
    }, med: ['Elizabeth Cross du régiment', 'Mention in Despatches', 'Military Cross', 'Victoria Cross'],
    h: ['Callum', 'Jack', 'Liam', 'Amir', 'Harry', 'Connor', 'Rhys', 'Kofi', 'Owen', 'Alfie', 'Gareth', 'Imran', 'Ewan', 'Declan'], fm: ['Ellie', 'Priya', 'Megan', 'Zoe', 'Amelia', 'Shauna', 'Niamh', 'Grace'], su: ['Hughes', 'Campbell', 'Khan', 'Taylor', 'Murphy', 'Okafor', 'Davies', 'Fraser', 'Wright', 'Barnes', 'Singh', 'Mercer', 'Sutton']},
  pt: {n: 'Portugal', a: 'Exército português', f: ['#046a38', '#da291c', '#ffe900'], cur: '€', capi: 'Lisbonne', min: 'le Ministério da Defesa', eco: 'l’Academia Militar', ecol: 'l’Academia Militar, à Lisbonne', conc: 'l’entrée à l’Academia Militar', pol: 'la Polícia Judiciária Militar', top: 'chef d’état-major général des forces armées',
    e: [['Soldado', 0], ['Segundo-cabo', 1], ['Primeiro-cabo', 2], ['Cabo-adjunto', 2], ['Segundo-sargento', 3], ['Primeiro-sargento', 3], ['Sargento-ajudante', 4], ['Sargento-chefe', 5], ['Sargento-mor', 5]], o: OFF_PT,
    u: {
      ri: {n: 'Regimento de Infantaria n.º 13', s: 'RI 13', v: 'Vila Real', d: 'Le nord, les collines, et une cantine dont on parle jusqu’à Porto.', b: '#23262b', w: 'inf'},
      para: {n: 'Regimento de Paraquedistas', s: 'Paraquedistas', v: 'Tancos', d: 'Béret vert, le Tage en dessous, et le vide entre les deux.', b: '#1f7a46', w: 'para'},
      mar: {n: 'Corpo de Fuzileiros', s: 'Fuzileiros', v: 'Alfeite', d: 'Les plus vieux soldats du pays. La boue de Vale de Zebro aussi.', b: '#1c2340', w: 'mer', r: {0: 'Primeiro-grumete', 1: 'Segundo-marinheiro', 2: 'Primeiro-marinheiro', 3: 'Cabo'}, ro: ['Subtenente', 'Segundo-tenente', 'Primeiro-tenente', 'Capitão-tenente', 'Capitão-de-fragata', 'Capitão-de-mar-e-guerra', 'Comodoro', 'Contra-almirante', 'Vice-almirante', 'Almirante']},
      sf: {n: 'Regimento de Comandos', s: 'Comandos', v: 'Belas', d: 'Béret rouge. Ils crient « Mama Sume ! » et le reste suit.', b: '#c0202c', w: 'sf', el: 1}
    }, med: ['Medalha dos Feridos em Campanha', 'Medalha da Cruz de Guerra', 'Medalha de Valor Militar', 'Ordem da Torre e Espada'],
    h: ['João', 'Tiago', 'Rui', 'Diogo', 'Nuno', 'André', 'Fábio', 'Hugo', 'Bruno', 'Miguel', 'Edson', 'Gonçalo', 'Ricardo', 'Vasco'], fm: ['Beatriz', 'Mariana', 'Inês', 'Catarina', 'Joana', 'Sofia', 'Rita', 'Leonor'], su: ['Silva', 'Ferreira', 'Santos', 'Oliveira', 'Carvalho', 'Tavares', 'Mendes', 'Lopes', 'Cardoso', 'Moreira', 'Semedo', 'Nogueira', 'Pinto', 'Rocha']}
};
ARM.uk.med[0] = 'Barrette de blessure';
const AKS = ['fr', 'us', 'uk', 'pt'];
const STARTS = [['s', 'helm', 'Simple soldat', 'Tu signes à dix-huit ans. Personne ne connaît ton nom, et le sergent le prononce mal. Tu peux finir général.'], ['o', 'kepi', 'Élève officier', 'La grande école, les gants blancs. Tu commandes tout de suite. Le respect, lui, ne s’apprend pas en cours.']];
const SOON = [['tie', 'Patron d’armée privée', 'Des contrats, des hommes, du matos. Prochaine mise à jour.'], ['fact', 'Industriel de l’armement', 'Une usine, des États, des poignées de main. Prochaine mise à jour.']];

// ---------- Compétences ----------
const SKL = {phy: ['Physique', '🏃'], tir: ['Tir', '🎯'], tac: ['Tactique', '🧭'], cmd: ['Commandement', '📣'], san: ['Sang-froid', '🧊']}, SKK = Object.keys(SKL);

// ---------- Avancement : mois dans le grade, notation demandée, stage demandé ----------
const PRE = [[5, 24], [9, 34, 'equipe'], [14, 42], [18, 48, 'groupe'], [26, 54], [30, 60, 'section'], [34, 66], [36, 70]];
const PRO = [[15, 36], [24, 44], [34, 52, 'compagnie'], [40, 58, 'guerre'], [44, 63], [48, 68, 'hautes'], [42, 72], [42, 76], [46, 80]];
const CMDN = ['ta section, 30 personnes', 'ta section, 30 personnes', 'une compagnie, 140 personnes', 'des opérations de bataillon', 'un bataillon, 900 personnes', 'un régiment, 1 100 personnes', 'une brigade, 6 000 personnes', 'une division, 20 000 personnes', 'un corps d’armée, 45 000 personnes', 'l’armée entière'];
const ROLN = ['tu portes ton sac, et parfois celui du voisin', 'tu connais le métier, on te confie la radio', 'chef d’équipe : quatre personnes te regardent', 'chef de groupe : huit personnes te suivent', 'adjoint de la section : trente personnes, et le lieutenant à éduquer', 'la mémoire du régiment : même le colonel t’écoute'];
const STG = {
  equipe: {n: 'Stage de chef d’équipe', e: '🎖️', k: 'cmd', d: 'Apprendre à donner un ordre sans que quelqu’un rigole.', m: 1, c: 0},
  groupe: {n: 'Stage de chef de groupe', e: '🗺️', k: 'tac', d: 'Huit personnes, une carte, et la nuit qui tombe.', m: 2, c: 0},
  section: {n: 'Stage d’adjoint de section', e: '📋', k: 'cmd', d: 'Tout ce que le lieutenant ne sait pas encore.', m: 2, c: 0},
  compagnie: {n: 'Cours des capitaines', e: '📚', k: 'tac', d: 'Commander cent quarante personnes et leurs problèmes de voiture.', m: 2, c: 0, o: 1},
  guerre: {n: 'École de guerre', e: '🏛️', k: 'tac', d: 'Un an résumé en trois mois. Beaucoup de flèches sur beaucoup de cartes.', m: 3, c: 0, o: 1},
  hautes: {n: 'Hautes études militaires', e: '🕴️', k: 'cmd', d: 'On y entre colonel. On en ressort avec des idées sur tout.', m: 3, c: 0, o: 1},
  para: {n: 'Brevet para', e: '🪂', k: 'san', d: 'Six sauts. Le premier, c’est l’inconnu. Le deuxième, c’est pire : tu sais.', m: 1, c: 0, b: 1},
  tireur: {n: 'Stage tireur de précision', e: '🔭', k: 'tir', d: 'Rester immobile neuf heures. Puis réussir une seconde.', m: 1, c: 0, b: 1},
  commando: {n: 'Stage commando', e: '🧗', k: 'phy', d: 'De la boue, des cordes, pas de sommeil. Il y a un diplôme.', m: 1, c: 0, b: 1},
  secours: {n: 'Secourisme de combat', e: '⛑️', k: 'san', d: 'Garder les mains calmes quand tout le reste tremble.', m: 1, c: 0, b: 1}
};

// ---------- Le monde : des pays inventés, des guerres inventées ----------
const THE = {
  tar: {n: 'Tarnek', e: '🏔️', t: 'mont', d: 'Des cols à trois mille mètres et une milice qui connaît chaque caillou.', en: 'la Ligue Grise', x: 62, y: 40},
  zem: {n: 'Zembara', e: '🏜️', t: 'des', d: 'Du sable, deux routes, trois puits. Tout le monde veut les trois puits.', en: 'les Colonnes de Sel', x: 47, y: 62},
  sol: {n: 'îles Solvar', e: '🌴', t: 'jun', d: 'Un archipel, une forêt trempée, et des pirates qui ont fait des études.', en: 'les Écumeurs', x: 80, y: 72},
  kor: {n: 'Kordovie', e: '🏙️', t: 'vil', d: 'Un vrai pays, une vraie armée, un maréchal en uniforme blanc.', en: 'l’armée du maréchal Drovak', x: 57, y: 24}
}, THK = Object.keys(THE);
const auT = k => k === 'tar' ? 'au Tarnek' : k === 'zem' ? 'au Zembara' : k === 'sol' ? 'aux îles Solvar' : 'en Kordovie', duT = k => k === 'tar' ? 'du Tarnek' : k === 'zem' ? 'du Zembara' : k === 'sol' ? 'des îles Solvar' : 'de Kordovie';
const LIEU = {tar: ['le col de Vahr', 'le village d’Oremna', 'la passe des Corbeaux', 'l’ancien observatoire', 'le pont de Drisk'], zem: ['le puits d’Aldour', 'la piste nord', 'le fort de Kessane', 'la carrière rouge', 'l’aérodrome de Tibrane'], sol: ['la crique aux Lanternes', 'la plantation Morel', 'le phare de Solvar', 'la rivière Nambé', 'le port d’Issoa'], kor: ['la gare de Velgrad', 'l’usine de tracteurs', 'le quartier des Tanneurs', 'le pont Drovak', 'l’immeuble de la télévision']};
const OPN = ['Mistral', 'Lynx', 'Granit', 'Hermine', 'Basalte', 'Tramontane', 'Vautour', 'Cobalt', 'Épervier Bleu', 'Orage', 'Sirocco', 'Citadelle', 'Aurore', 'Fauve', 'Ardoise'];

// ---------- Les postes de la bande ----------
const CLS = {
  fus: {n: 'Fusilier', f: 'Fusilière', e: '🪖', d: 'Bon partout. Une grenade.', dm: [3, 4], ac: 0, mv: 3, hp: 9, gr: 1},
  mit: {n: 'Mitrailleur', f: 'Mitrailleuse', e: '🔩', d: 'Fait mal et cloue l’ennemi sur place.', dm: [3, 5], ac: -6, mv: 2, hp: 10, gr: 0, sp: 'app'},
  pre: {n: 'Tireur de précision', f: 'Tireuse de précision', e: '🔭', d: 'Loin et fort. Mauvais de près.', dm: [5, 6], ac: 14, mv: 3, hp: 7, gr: 0},
  inf: {n: 'Infirmier', f: 'Infirmière', e: '⛑️', d: 'Soigne deux fois par mission.', dm: [2, 3], ac: -4, mv: 3, hp: 8, gr: 0, sp: 'soi'},
  sap: {n: 'Sapeur', f: 'Sapeuse', e: '🧨', d: 'Deux grenades, et le pied sûr.', dm: [3, 4], ac: -2, mv: 4, hp: 8, gr: 2},
  chef: {n: 'Chef', f: 'Cheffe', e: '📣', d: 'Un ordre peut redonner deux actions à quelqu’un.', dm: [3, 4], ac: 4, mv: 3, hp: 10, gr: 1, sp: 'ord'}
};
// ---------- Les caractères : chacun a sa façon de parler, et son histoire en trois temps ----------
const TRT = {
  blagueur: {n: 'Blagueur', f: 'Blagueuse', d: 'fait rire même pendant les briefings', q: ['Mon colonel a dit « silence radio ». J’ai coupé France Musique.', 'La cantine a refait des pâtes. C’est une attaque.', 'J’ai fait mon lit au carré. Il est triste maintenant.']},
  costaud: {n: 'Costaud', f: 'Costaude', d: 'porte son sac, le tien, et parfois le tien avec toi dedans', q: ['J’ai cassé la barre de traction. Elle était faible.', 'Tu finis pas ton dessert ?', 'Quarante kilos, c’est un sac à main.']},
  cerveau: {n: 'Cerveau', f: 'Cerveau', d: 'a lu le manuel, et l’a corrigé', q: ['La boussole a raison. C’est la carte qui ment.', 'Statistiquement, on devrait manger avant de partir.', 'J’ai calculé la corvée de patates. Il manque une variable.']},
  superstit: {n: 'Superstitieux', f: 'Superstitieuse', d: 'ne part jamais sans sa chaussette porte-bonheur', q: ['Treize dans le camion. Je descends.', 'Ma chaussette est propre. C’est très mauvais signe.', 'Dis pas « tranquille ». Ne dis JAMAIS « tranquille ».']},
  rebelle: {n: 'Rebelle', f: 'Rebelle', d: 'discute les ordres, puis les exécute mieux que les autres', q: ['J’ai dit oui, chef. J’ai pas dit quand.', 'Le règlement interdit les baskets. Il parle pas des tongs.', 'J’étais pas en retard. J’étais en renfort.']},
  timide: {n: 'Timide', f: 'Timide', d: 'dit trois mots par jour, souvent les bons', q: ['… Ça va.', 'J’ai réparé la radio. Voilà.', 'Je crois qu’on nous regarde. Mais bon. Je dis ça.']},
  romantique: {n: 'Romantique', f: 'Romantique', d: 'écrit des lettres de six pages, recto verso', q: ['Elle a mis un point à la fin de son message. Un POINT.', 'La lune ici, c’est la même que chez moi. Enfin je crois.', 'Tu trouves que le treillis me fait un beau dos ?']},
  ancien: {n: 'Vieux de la vieille', f: 'Vieille de la vieille', d: 'a déjà tout vu, et te le raconte', q: ['De mon temps, le sac pesait le double. Et il pleuvait dedans.', 'J’ai connu un colonel qui dormait debout. C’était moi.', 'Cette base ? J’ai planté les arbres. En punition.']}
}, TRK = Object.keys(TRT);
