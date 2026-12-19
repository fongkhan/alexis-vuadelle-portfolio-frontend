export type Lang = 'fr' | 'en';

/** Langue de la page courante (configurée dans astro.config.mjs). */
export const langOf = (locale: string | undefined): Lang => (locale === 'en' ? 'en' : 'fr');

/** Préfixe un chemin interne pour la langue (« /#projects » → « /en/#projects »). */
export const localePath = (lang: Lang, path: string): string =>
  lang === 'en' ? `/en${path.startsWith('/') ? path : `/${path}`}` : path;

/** Même page dans l'autre langue. */
export const alternatePath = (pathname: string): { fr: string; en: string } => {
  const fr = pathname === '/en' || pathname.startsWith('/en/') ? pathname.slice(3) || '/' : pathname;
  return { fr, en: `/en${fr}` };
};

const ui = {
  fr: {
    home: 'Accueil',
    projects: 'Projets',
    about: 'À propos',
    contact: 'Contactez-moi',
    mainNav: 'Navigation principale',
    openMenu: 'Ouvrir le menu de navigation',
    mobileMenu: 'Menu mobile',
    newTab: '(nouvel onglet)',
    switchLang: 'Read in English',
    discoverProjects: 'Découvrir mes projets',
    aboutMe: 'À propos de moi',
    downloadCv: 'Télécharger mon CV',
    otherCv: 'English CV',
    skillsFile: 'Dossier de compétences',
    photoOf: (name: string) => `Photo de ${name}`,
    profilePhoto: 'Photo de profil',
    defaultHeadline: 'Créons des projets ensemble',
    defaultBio:
      "Je suis développeur spécialisé dans la création d'applications web interactives et performantes, ainsi que dans le développement de projets personnels qui résolvent des problèmes concrets.",
    defaultBadge: 'Disponible pour des opportunités de freelance',
    noProjects: 'Aucun projet pour le moment.',
    career: 'Carrière',
    aboutSubtitle: 'À propos de moi',
    defaultContactText:
      "Je suis actuellement disponible pour des projets freelance en one-shot. Je suis apte à vous conseiller sur vos projets et à vous aider à les réaliser. N'hésitez pas à me contacter.",
    viewProject: (title: string) => `Voir le projet : ${title}`,
    noImage: "Pas d'image",
    mission: 'Mission',
    project: 'Projet',
    backToProjects: 'Retour aux projets',
    liveDemo: 'Voir en ligne',
    gallery: 'Galerie',
    previous: 'Projet précédent',
    next: 'Projet suivant',
  },
  en: {
    home: 'Home',
    projects: 'Projects',
    about: 'About',
    contact: 'Contact me',
    mainNav: 'Main navigation',
    openMenu: 'Open navigation menu',
    mobileMenu: 'Mobile menu',
    newTab: '(new tab)',
    switchLang: 'Lire en français',
    discoverProjects: 'See my projects',
    aboutMe: 'About me',
    downloadCv: 'Download my CV',
    otherCv: 'CV en français',
    skillsFile: 'Skills portfolio',
    photoOf: (name: string) => `Photo of ${name}`,
    profilePhoto: 'Profile photo',
    defaultHeadline: "Let's build projects together",
    defaultBio:
      'I am a developer specialised in building interactive, high-performance web applications, as well as personal projects that solve real problems.',
    defaultBadge: 'Available for freelance opportunities',
    noProjects: 'No projects yet.',
    career: 'Career',
    aboutSubtitle: 'About me',
    defaultContactText:
      "I am currently available for one-off freelance projects. I can advise you on your projects and help you bring them to life. Don't hesitate to get in touch.",
    viewProject: (title: string) => `View project: ${title}`,
    noImage: 'No image',
    mission: 'Mission',
    project: 'Project',
    backToProjects: 'Back to projects',
    liveDemo: 'Live demo',
    gallery: 'Gallery',
    previous: 'Previous project',
    next: 'Next project',
  },
} as const;

export const t = (lang: Lang) => ui[lang];
