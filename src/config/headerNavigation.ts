import type { IconName } from '../data/icons';
import type { Locale } from '../i18n';
import { categoryPath, getPageUrl, hubPath } from '../utils/i18n';
import { redesignContentPath } from '../utils/redesignContentPath';

export const futureHeaderSection = { id: 'deals', label: 'Bons Plans', position: 6, enabled: false } as const;

type NavLink = { href: string; label: string };
export type NavMenu = { id: string; icon: IconName; label: string; links: NavLink[]; featured: NavLink };

export async function getHeaderMenus(lang: Locale): Promise<NavMenu[]> {
  const toolUrl = (await getPageUrl(lang, 'calculators')) ?? await redesignContentPath(lang, 'calculators');
  return [
    {
      id: 'mre',
      icon: 'plane',
      label: {"fr":"MRE & Retour","en":"Diaspora & return","es":"Diáspora y regreso","de":"Diaspora & Rückkehr","ar":"مغاربة العالم والعودة"}[lang],
      links: [
        { href: hubPath(lang, 'mre'), label: {"fr":"Marocains du monde","en":"Moroccans abroad","es":"Marroquíes en el extranjero","de":"Auslandsmarokkaner","ar":"مغاربة العالم"}[lang] },
        { href: categoryPath(lang, 'retour'), label: { fr: 'Préparer mon retour au Maroc', en: 'Return to Morocco', es: 'Preparar regreso a Marruecos', de: 'Rückkehr nach Marokko', ar: 'التحضير للعودة إلى المغرب' }[lang] },
        { href: categoryPath(lang, 'living'), label: { fr: 'Vivre au Maroc', en: 'Living in Morocco', es: 'Vivir en Marruecos', de: 'Leben in Marokko', ar: 'العيش في المغرب' }[lang] },
        { href: await redesignContentPath(lang, 'marhaba-guide'), label: {"fr":"Opération Marhaba","en":"Operation Marhaba","es":"Operación Marhaba","de":"Aktion Marhaba","ar":"عملية مرحبا"}[lang] },
        { href: await redesignContentPath(lang, 'ferry-guide'), label: {"fr":"Ferries vers le Maroc","en":"Ferries to Morocco","es":"Ferris a Marruecos","de":"Fähren nach Marokko","ar":"العبّارات إلى المغرب"}[lang] },
      ],
      featured: { href: await redesignContentPath(lang, 'permanent-return'), label: {"fr":"Retour définitif au Maroc","en":"Moving back to Morocco","es":"Regreso definitivo a Marruecos","de":"Dauerhafte Rückkehr nach Marokko","ar":"العودة النهائية إلى المغرب"}[lang] },
    },
    {
      id: 'demarches',
      icon: 'file',
      label: {"fr":"Démarches","en":"Paperwork","es":"Trámites","de":"Formalitäten","ar":"الإجراءات"}[lang],
      links: [
        { href: categoryPath(lang, 'demarches'), label: { fr: 'Documents & état civil', en: 'Documents & civil status', es: 'Documentos y estado civil', de: 'Dokumente & Standesamt', ar: 'الوثائق والحالة المدنية' }[lang] },
        { href: await redesignContentPath(lang, 'residence-permit'), label: { fr: 'Séjour & visas', en: 'Stay & visas', es: 'Estancia y visados', de: 'Aufenthalt & Visa', ar: 'الإقامة والتأشيرات' }[lang] },
        { href: await redesignContentPath(lang, 'import-car-permanent-return'), label: { fr: 'Douane & véhicule', en: 'Customs & vehicle', es: 'Aduana y vehículos', de: 'Zoll & Fahrzeug', ar: 'الجمارك والسيارات' }[lang] },
        { href: await redesignContentPath(lang, 'amo-health-return-mre'), label: { fr: 'Santé & protection sociale', en: 'Health & social security', es: 'Salud y protección social', de: 'Gesundheit & Sozialschutz', ar: 'الصحة والحماية الاجتماعية' }[lang] },
        { href: await redesignContentPath(lang, 'apostille'), label: { fr: 'Légalisation & procurations', en: 'Legalisation & powers of attorney', es: 'Legalización y poderes', de: 'Beglaubigung & Vollmachten', ar: 'المصادقة والتوكيلات' }[lang] },
      ],
      featured: { href: hubPath(lang, 'demarches'), label: { fr: 'Toutes les démarches', en: 'All paperwork', es: 'Todos los trámites', de: 'Alle Formalitäten', ar: 'جميع الإجراءات' }[lang] },
    },
    {
      id: 'invest',
      icon: 'trendingUp',
      label: {"fr":"Investir","en":"Invest","es":"Invertir","de":"Investieren","ar":"الاستثمار"}[lang],
      links: [
        { href: hubPath(lang, 'invest'), label: { fr: 'Investir au Maroc', en: 'Invest in Morocco', es: 'Invertir en Marruecos', de: 'In Marokko investieren', ar: 'الاستثمار في المغرب' }[lang] },
        { href: categoryPath(lang, 'immobilier'), label: { fr: 'Immobilier au Maroc', en: 'Property in Morocco', es: 'Inmobiliaria en Marruecos', de: 'Immobilien in Marokko', ar: 'العقار في المغرب' }[lang] },
        { href: await redesignContentPath(lang, 'business-auto-entrepreneur-mre'), label: { fr: "Création d'entreprise", en: 'Business creation', es: 'Creación de empresas', de: 'Unternehmensgründung', ar: 'إنشاء المقاولات' }[lang] },
        { href: await redesignContentPath(lang, 'calc-capital-gains'), label: { fr: 'Fiscalité & réglementation', en: 'Tax & regulations', es: 'Fiscalidad y normativa', de: 'Steuern & Vorschriften', ar: 'الضرائب والتنظيم' }[lang] },
        { href: await redesignContentPath(lang, 'bank-account'), label: { fr: 'Financement & banques', en: 'Finance & banking', es: 'Financiación y banca', de: 'Finanzierung & Banken', ar: 'التمويل والأبناك' }[lang] },
      ],
      featured: { href: `${hubPath(lang, 'invest')}#secteurs`, label: { fr: 'Opportunités & secteurs', en: 'Sectors & opportunities', es: 'Oportunidades y sectores', de: 'Chancen & Branchen', ar: 'الفرص والقطاعات' }[lang] },
    },
    {
      id: 'visit',
      icon: 'mapPin',
      label: {"fr":"Visiter","en":"Visit","es":"Visitar","de":"Entdecken","ar":"زيارة المغرب"}[lang],
      links: [
        { href: hubPath(lang, 'cities'), label: { fr: 'Destinations & villes', en: 'Destinations & cities', es: 'Destinos y ciudades', de: 'Reiseziele & Städte', ar: 'الوجهات والمدن' }[lang] },
        { href: hubPath(lang, 'regions'), label: { fr: 'Régions', en: 'Regions', es: 'Regiones', de: 'Regionen', ar: 'الجهات' }[lang] },
        { href: categoryPath(lang, 'arrival'), label: { fr: 'Transport & accès', en: 'Transport & access', es: 'Transporte y accesos', de: 'Transport & Anreise', ar: 'النقل والوصول' }[lang] },
        { href: `${hubPath(lang, 'visit')}#itineraires`, label: { fr: 'Itinéraires & circuits', en: 'Itineraries & routes', es: 'Itinerarios y rutas', de: 'Routen & Rundreisen', ar: 'المسارات والجولات' }[lang] },
        { href: `${hubPath(lang, 'visit')}#conseils`, label: { fr: 'Conseils pratiques', en: 'Practical advice', es: 'Consejos prácticos', de: 'Praktische Tipps', ar: 'نصائح عملية' }[lang] },
      ],
      featured: { href: hubPath(lang, 'visit'), label: { fr: 'Visiter le Maroc', en: 'Visit Morocco', es: 'Visitar Marruecos', de: 'Marokko besuchen', ar: 'زيارة المغرب' }[lang] },
    },
    {
      id: 'guides-tools',
      icon: 'book',
      label: {"fr":"Guides & Outils","en":"Guides & tools","es":"Guías y herramientas","de":"Ratgeber & Tools","ar":"الأدلة والأدوات"}[lang],
      links: [
        { href: await redesignContentPath(lang, 'calc-fx'), label: {"fr":"Convertisseur EUR/MAD","en":"EUR/MAD converter","es":"Conversor EUR/MAD","de":"EUR/MAD-Rechner","ar":"محول اليورو والدرهم"}[lang] },
        { href: `${toolUrl}#calculateurs`, label: { fr: 'Calculateurs', en: 'Calculators', es: 'Calculadoras', de: 'Rechner', ar: 'الحاسبات' }[lang] },
        { href: hubPath(lang, 'guides'), label: { fr: 'Tous les guides', en: 'All guides', es: 'Todas las guías', de: 'Alle Ratgeber', ar: 'جميع الأدلة' }[lang] },
        { href: `${hubPath(lang, 'guides')}#latest`, label: { fr: 'Derniers guides', en: 'Latest guides', es: 'Últimas guías', de: 'Neueste Ratgeber', ar: 'أحدث الأدلة' }[lang] },
        { href: hubPath(lang, 'checklists'), label: { fr: 'Checklists', en: 'Checklists', es: 'Listas de control', de: 'Checklisten', ar: 'قوائم التحقق' }[lang] },
      ],
      featured: { href: hubPath(lang, 'calendar'), label: { fr: 'Calendrier pratique', en: 'Calendar', es: 'Calendario práctico', de: 'Kalender', ar: 'التقويم الإداري' }[lang] },
    },
  ];
}
