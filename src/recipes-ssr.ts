import type { Express, Request, Response } from 'express';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export interface RecipeItem {
  id: number;
  slug: string;
  title: string;
  category: string;
  categoryLabel: string;
  video: string;
  thumbnail: string;
  time: string;
  timeMinutes: number;
  diet: string;
  product: string;
  cleanProduct: string;
  productDisplay: string;
  productSlug: string;
  description: string;
  ingredients: string[];
  instructions: string[];
  chefTip: string;
  servings: string;
  isNew: boolean;
}

const SITE_ORIGIN = 'https://koky.food';
const LOGO_URL = 'https://res.cloudinary.com/jonathan-barrios/image/upload/v1789078697/logo_Blue20_bfc31b4354.png';
const HERO_BG_URL = 'https://res.cloudinary.com/jonathan-barrios/image/upload/v1789078700/banner_home2_0_a796d506a9.jpg';
const WA_NUMBER = '573019447660';

const GTM_HEAD = `<!-- Google Tag Manager -->
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-M2N838RF');</script>
<!-- End Google Tag Manager -->`;

const GTM_BODY = `<!-- Google Tag Manager (noscript) -->
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-M2N838RF" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<!-- End Google Tag Manager (noscript) -->`;

const FAVICONS_HTML = `
  <link rel="icon" type="image/x-icon" href="/favicon.ico">
  <link rel="icon" type="image/png" sizes="16x16" href="/assets/img/favicon-16x16.png">
  <link rel="icon" type="image/png" sizes="32x32" href="/assets/img/favicon-32x32.png">
  <link rel="icon" type="image/png" sizes="96x96" href="/assets/img/favicon-96x96.png">
  <link rel="apple-touch-icon" sizes="180x180" href="/assets/img/apple-touch-icon.png">
  <link rel="manifest" href="/assets/img/site.webmanifest">
  <meta name="theme-color" content="#1D8007">`;

// Inline SVG icons (replaces 438 KB parser-blocking lucide.min.js)
const SVG = {
  menu: '<svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>',
  x: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
  search: '<svg class="w-5 h-5 shrink-0 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
  searchSm: '<svg class="w-4 h-4 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
  play: '<svg class="w-5 h-5 fill-white text-white ml-0.5" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="6 3 20 12 6 21 6 3"/></svg>',
  clock: '<svg class="w-3 h-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
  clockMd: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
  arrowRight: '<svg class="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
  arrowLeft: '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>',
  timer: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="10" x2="14" y1="2" y2="2"/><line x1="12" x2="15" y1="14" y2="11"/><circle cx="12" cy="14" r="8"/></svg>',
  wa: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>',
  copy: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>',
  check: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
  store: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/></svg>',
  sparkleChef: '<svg class="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 21a1 1 0 0 0 1-1v-5.35c0-.457.316-.844.727-1.041a4 4 0 0 0-2.134-7.589 5 5 0 0 0-9.186 0 4 4 0 0 0-2.134 7.588c.411.198.727.585.727 1.041V20a1 1 0 0 0 1 1Z"/><path d="M6 17h12"/></svg>',
  home: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',
  book: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></svg>',
  layers: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/></svg>',
  share: '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/></svg>'
};

function escapeHtml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeJsonLd(obj: unknown): string {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

function normalizeForSearch(text: string): string {
  return (text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function optimizeCloudinaryVideo(url: string): string {
  if (!url) return '';
  if (url.includes('/video/upload/') && !url.includes('/q_auto,f_auto/')) {
    return url.replace('/video/upload/', '/video/upload/q_auto,f_auto/');
  }
  return url;
}

function cloudinaryThumbVariants(thumbUrl: string): string[] {
  if (!thumbUrl) return [HERO_BG_URL];
  if (thumbUrl.includes('/video/upload/')) {
    return [
      thumbUrl.replace('/video/upload/', '/video/upload/c_fill,ar_16:9,w_1200,q_auto,f_jpg/'),
      thumbUrl.replace('/video/upload/', '/video/upload/c_fill,ar_4:3,w_1200,q_auto,f_jpg/'),
      thumbUrl.replace('/video/upload/', '/video/upload/c_fill,ar_1:1,w_1080,q_auto,f_jpg/')
    ];
  }
  if (thumbUrl.includes('/image/upload/')) {
    return [
      thumbUrl.replace('/image/upload/', '/image/upload/c_fill,ar_16:9,w_1200,q_auto,f_jpg/'),
      thumbUrl.replace('/image/upload/', '/image/upload/c_fill,ar_4:3,w_1200,q_auto,f_jpg/'),
      thumbUrl.replace('/image/upload/', '/image/upload/c_fill,ar_1:1,w_1080,q_auto,f_jpg/')
    ];
  }
  return [thumbUrl];
}

function buildWhatsAppUrl(recipe: RecipeItem): string {
  const msg = `Hola Koky, estoy viendo la receta "${recipe.title}" en el recetario y quiero encargar ${recipe.cleanProduct} fresco para entrega en Bogotá.`;
  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
}

interface RecipeStore {
  recipes: RecipeItem[];
  bySlug: Map<string, RecipeItem>;
  byId: Map<number, RecipeItem>;
  tailwindCss: string;
  hubHtmlCache: string | null;
  detailCache: Map<string, string>;
}

let cachedStore: RecipeStore | null = null;

function loadRecipeStore(browserDistFolder: string): RecipeStore {
  if (cachedStore) return cachedStore;

  const jsonCandidates = [
    join(browserDistFolder, 'data/recipes.json'),
    join(process.cwd(), 'dist/koky/browser/data/recipes.json'),
    join(process.cwd(), 'src/data/recipes.json')
  ];

  const cssCandidates = [
    join(browserDistFolder, 'data/recetas-tailwind.css'),
    join(process.cwd(), 'dist/koky/browser/data/recetas-tailwind.css'),
    join(process.cwd(), 'src/data/recetas-tailwind.css')
  ];

  let recipes: RecipeItem[] = [];
  for (const p of jsonCandidates) {
    if (existsSync(p)) {
      recipes = JSON.parse(readFileSync(p, 'utf-8')) as RecipeItem[];
      break;
    }
  }

  let tailwindCss = '';
  for (const p of cssCandidates) {
    if (existsSync(p)) {
      tailwindCss = readFileSync(p, 'utf-8');
      break;
    }
  }

  const bySlug = new Map<string, RecipeItem>();
  const byId = new Map<number, RecipeItem>();
  for (const r of recipes) {
    bySlug.set(r.slug, r);
    byId.set(r.id, r);
  }

  cachedStore = {
    recipes,
    bySlug,
    byId,
    tailwindCss,
    hubHtmlCache: null,
    detailCache: new Map<string, string>()
  };
  return cachedStore;
}

const CUSTOM_CSS = `
  body { font-family: 'Inter', sans-serif; color: #0F172A; background-color: #ffffff; }
  h1, h2, h3, h4, .font-poppins { font-family: 'Poppins', sans-serif; }
  .bg-koky-green { background-color: #1D8007; }
  .text-koky-green { color: #1D8007; }
  .border-koky-green { border-color: #1D8007; }
  .bg-koky-dark { background-color: #0F172A; }
  .text-koky-dark { color: #0F172A; }
  .text-koky-lime { color: #a3e635; }
  .hover\\:text-koky-green:hover { color: #1D8007; }
  .hover\\:bg-koky-green:hover { background-color: #1D8007; }
  .hover\\:border-koky-green:hover { border-color: #1D8007; }
  .group:hover .group-hover\\:text-koky-green { color: #1D8007; }
  .group:hover .group-hover\\:bg-koky-green { background-color: #1D8007; }
  .group:hover .group-hover\\:border-koky-lime { border-color: #a3e635; }
  .group:hover .group-hover\\:text-koky-lime { color: #a3e635; }
  .yumma-card-shadow { box-shadow: 0 4px 20px -2px rgba(15, 23, 42, 0.06); transition: transform 0.25s ease, box-shadow 0.25s ease; }
  .yumma-card-shadow:hover { transform: translateY(-4px); box-shadow: 0 12px 28px -4px rgba(15, 23, 42, 0.12); }
  .circle-zoom { transition: transform 0.4s ease; }
  .circle-parent:hover .circle-zoom { transform: scale(1.08); }
  .no-scrollbar::-webkit-scrollbar { display: none; }
  .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
  .ribbon-wrapper { position: absolute; top: 0; left: 0; width: 80px; height: 80px; overflow: hidden; z-index: 25; pointer-events: none; }
  .ribbon-nueva {
    position: absolute; top: 14px; left: -28px; width: 105px; transform: rotate(-45deg);
    background: linear-gradient(135deg, #106604 0%, #178206 50%, #1e9908 100%);
    color: #ffffff; text-align: center; font-family: 'Poppins', sans-serif; font-size: 9px;
    font-weight: 800; letter-spacing: 0.12em; padding: 3px 0;
    box-shadow: 0 2px 6px rgba(0,0,0,0.35);
    border-top: 1px solid rgba(250, 204, 21, 0.85); border-bottom: 1px solid rgba(250, 204, 21, 0.85);
    text-transform: uppercase; text-shadow: 0 1px 2px rgba(0,0,0,0.5);
  }
  .rp-container { max-width: 1120px; margin: 0 auto; padding: 0 16px; }
  .rp-grid { display: grid; grid-template-columns: 1fr; gap: 32px; }
  @media (min-width: 1024px) { .rp-grid { grid-template-columns: 1.55fr 1fr; gap: 40px; align-items: start; } }
  .rp-sticky { position: sticky; top: 96px; }
  .rp-video-box { position: relative; width: 100%; aspect-ratio: 16/9; max-height: 520px; background: #000; border-radius: 20px; overflow: hidden; box-shadow: 0 16px 40px -10px rgba(15,23,42,0.22); }
  .rp-video-box video { width: 100%; height: 100%; object-fit: cover; display: block; }
  .rp-related-grid { display: grid; grid-template-columns: 1fr; gap: 20px; }
  @media (min-width: 640px) { .rp-related-grid { grid-template-columns: repeat(2, 1fr); } }
  @media (min-width: 1024px) { .rp-related-grid { grid-template-columns: repeat(3, 1fr); } }
  .rp-step-num {
    width: 30px; height: 30px; border-radius: 9999px; background: #ecfdf5; color: #1D8007;
    font-family: 'Poppins', sans-serif; font-weight: 800; font-size: 13px;
    display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;
    border: 1px solid #bbf7d0;
  }
  .rp-badge {
    display: inline-flex; align-items: center; gap: 6px; padding: 5px 12px;
    border-radius: 9999px; font-family: 'Poppins', sans-serif; font-size: 12px; font-weight: 700;
  }
  .rp-btn-wa {
    display: inline-flex; align-items: center; justify-content: center; gap: 8px;
    background: #1D8007; color: #fff; font-family: 'Poppins', sans-serif; font-weight: 700;
    font-size: 14px; padding: 13px 20px; border-radius: 12px; text-decoration: none;
    transition: background-color 0.2s ease, transform 0.15s ease; box-shadow: 0 4px 14px rgba(29,128,7,0.28);
  }
  .rp-btn-wa:hover { background: #156d05; }
  .rp-btn-outline {
    display: inline-flex; align-items: center; justify-content: center; gap: 8px;
    background: #f8fafc; color: #0F172A; font-family: 'Poppins', sans-serif; font-weight: 700;
    font-size: 13px; padding: 11px 16px; border-radius: 12px; text-decoration: none;
    border: 1px solid #cbd5e1; transition: all 0.2s ease;
  }
  .rp-btn-outline:hover { border-color: #1D8007; color: #1D8007; background: #ecfdf5; }
  .rp-nav-links { gap: 2.5rem; }
  .space-x-8 > :not([hidden]) ~ :not([hidden]) { margin-left: 2rem; }
  .space-x-10 > :not([hidden]) ~ :not([hidden]) { margin-left: 2.5rem; }
  .space-y-8 > :not([hidden]) ~ :not([hidden]) { margin-top: 2rem; }
  .space-y-5 > :not([hidden]) ~ :not([hidden]) { margin-top: 1.25rem; }
  .space-y-3 > :not([hidden]) ~ :not([hidden]) { margin-top: 0.75rem; }
  .space-y-2\\.5 > :not([hidden]) ~ :not([hidden]) { margin-top: 0.625rem; }
  .gap-1\\.5 { gap: 0.375rem; }
  .gap-2\\.5 { gap: 0.625rem; }
  .gap-3\\.5 { gap: 0.875rem; }
  .mb-5 { margin-bottom: 1.25rem; }
  .mt-16 { margin-top: 4rem; }
  .pt-10 { padding-top: 2.5rem; }
  .py-24 { padding-top: 6rem; padding-bottom: 6rem; }
  .p-7 { padding: 1.75rem; }
  .bg-slate-900 { background-color: #0F172A; }
  .bg-amber-100 { background-color: #FEF3C7; }
  .text-amber-900 { color: #78350F; }
  .border-amber-300 { border-color: #FCD34D; }
`;

function renderNavbar(active: 'hub' | 'detail'): string {
  return `
  <nav class="bg-white border-b border-slate-100 sticky top-0 z-50 shadow-sm">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between relative">
      <a href="${SITE_ORIGIN}/" class="flex items-center gap-2 z-10" title="Koky Food — Tienda de Tofu Fresco en Bogotá">
        <img src="${LOGO_URL}" alt="Koky Food Logo" class="h-10 sm:h-11 w-auto object-contain">
      </a>
      <div class="hidden lg:flex items-center rp-nav-links font-poppins text-sm font-semibold text-slate-700 absolute left-1/2 -translate-x-1/2" style="gap: 2.5rem;">
        <a href="${SITE_ORIGIN}/" class="hover:text-koky-green transition-colors whitespace-nowrap">Tienda y Precios</a>
        <a href="/recetas" class="${active === 'hub' ? 'text-koky-green font-bold' : 'hover:text-koky-green'} transition-colors whitespace-nowrap">200 Recetas</a>
        <a href="/recetas#categorias" class="hover:text-koky-green transition-colors whitespace-nowrap">Variedades de Tofu</a>
      </div>
      <div class="hidden lg:flex items-center gap-3 z-10">
        <a href="${SITE_ORIGIN}/" class="bg-koky-green hover:bg-[#156d05] text-white font-poppins font-bold text-xs px-4 py-2.5 rounded-xl transition-all shadow-sm flex items-center gap-1.5">
          ${SVG.store}
          <span>Comprar Tofu</span>
        </a>
      </div>
      <button id="mobileMenuOpenBtn" type="button" onclick="toggleMobileMenu(true)" class="lg:hidden p-2.5 rounded-xl text-slate-700 hover:text-koky-green hover:bg-slate-100 transition-colors focus:outline-none flex items-center justify-center" aria-label="Abrir menú">
        ${SVG.menu}
      </button>
    </div>
  </nav>

  <div id="mobileMenuDrawer" class="fixed inset-0 z-[60] pointer-events-none transition-opacity duration-300 opacity-0" aria-hidden="true">
    <div id="mobileMenuBackdrop" onclick="toggleMobileMenu(false)" class="absolute inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity"></div>
    <div id="mobileMenuPanel" class="absolute top-0 right-0 bottom-0 w-4/5 max-w-sm bg-white shadow-2xl flex flex-col transform translate-x-full transition-transform duration-300 ease-in-out">
      <div class="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
        <img src="${LOGO_URL}" alt="Koky Food Logo" class="h-9 w-auto object-contain">
        <button type="button" onclick="toggleMobileMenu(false)" class="p-2 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100 transition-all" aria-label="Cerrar menú">
          ${SVG.x}
        </button>
      </div>
      <div class="flex-1 overflow-y-auto py-6 px-4 space-y-1.5 font-poppins">
        <a href="${SITE_ORIGIN}/" class="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-800 hover:bg-emerald-50 hover:text-koky-green font-semibold text-sm transition-colors">
          ${SVG.store}<span>Tienda y Precios de Tofu</span>
        </a>
        <a href="/recetas" onclick="toggleMobileMenu(false)" class="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-800 hover:bg-emerald-50 hover:text-koky-green font-semibold text-sm transition-colors">
          ${SVG.book}<span>200 Recetas con Tofu</span>
        </a>
        <a href="/recetas#categorias" onclick="toggleMobileMenu(false)" class="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-800 hover:bg-emerald-50 hover:text-koky-green font-semibold text-sm transition-colors">
          ${SVG.layers}<span>Nuestras 7 Variedades</span>
        </a>
      </div>
      <div class="p-5 border-t border-slate-100 bg-slate-50/70 space-y-3">
        <a href="https://wa.me/${WA_NUMBER}?text=Hola%20Koky%20Food%2C%20quiero%20hacer%20un%20pedido%20de%20Tofu%20en%20Bogot%C3%A1" target="_blank" rel="noopener" class="w-full bg-koky-green hover:bg-[#156d05] text-white font-poppins font-bold text-sm py-3 px-4 rounded-xl flex items-center justify-center gap-2 shadow-sm transition-all">
          ${SVG.wa}<span>Pedir por WhatsApp</span>
        </a>
        <p class="text-center text-[11px] text-slate-400 font-inter">Tofu artesanal prensado bajo pedido en Bogotá</p>
      </div>
    </div>
  </div>`;
}

function renderFooter(): string {
  return `
  <footer class="bg-white border-t border-slate-100 pt-14 pb-12">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-10 pb-10">
      <div>
        <a href="${SITE_ORIGIN}/" title="Koky Food Bogotá">
          <img src="${LOGO_URL}" alt="Koky Food Logo" class="h-10 w-auto mb-4">
        </a>
        <p class="text-xs text-slate-500 leading-relaxed font-inter">
          Taller artesanal de Tofu fresco hecho contra pedido en Bogotá. 200 recetas en video y preparaciones sencillas para cocinar delicioso y saludable todos los días.
        </p>
      </div>
      <div>
        <h3 class="font-poppins font-bold text-xs uppercase tracking-wider text-koky-dark mb-4">Nuestros Tofus Frescos en Bogotá</h3>
        <ul class="space-y-2 text-xs text-slate-500 font-inter">
          <li><a href="/productdetails/tofu-semiduro-bogota" class="hover:text-koky-green transition-colors">Tofu Semiduro 600g ($16.800 COP)</a></li>
          <li><a href="/productdetails/tofu-firme-bogota" class="hover:text-koky-green transition-colors">Tofu Firme Artesanal</a></li>
          <li><a href="/productdetails/tofu-hoja-bogota" class="hover:text-koky-green transition-colors">Tofu Hoja (Láminas)</a></li>
          <li><a href="/productdetails/tofu-frito-bogota" class="hover:text-koky-green transition-colors">Tofu Frito Dorado</a></li>
          <li><a href="/productdetails/tofu-firme-ahumado-bogota" class="hover:text-koky-green transition-colors">Tofu Seco Ahumado</a></li>
          <li><a href="/productdetails/tofu-rollo-ahumado-bogota" class="hover:text-koky-green transition-colors">Tofu Rollo Ahumado</a></li>
          <li><a href="/productdetails/nata-de-soya-yuba-bogota" class="hover:text-koky-green transition-colors">Nata de Soya (Yuba)</a></li>
        </ul>
      </div>
      <div>
        <h3 class="font-poppins font-bold text-xs uppercase tracking-wider text-koky-dark mb-4">Tienda y Pedidos Bogotá</h3>
        <p class="text-xs text-slate-500 mb-4 font-inter leading-relaxed">
          Prensado fresco cada noche bajo pedido en Bogotá. Consulta precios y haz tu pedido en línea o por WhatsApp:
        </p>
        <div class="flex flex-col gap-2.5">
          <a href="${SITE_ORIGIN}/" class="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-koky-green text-white transition-all font-poppins font-bold text-xs shadow-xs">
            ${SVG.store}<span>Ver Tienda y Precios en koky.food</span>
          </a>
          <a href="https://wa.me/${WA_NUMBER}?text=Hola%20Koky%20Food%2C%20quiero%20hacer%20un%20pedido%20de%20Tofu%20en%20Bogot%C3%A1" target="_blank" rel="noopener" class="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-50 hover:bg-koky-green text-koky-green hover:text-white border border-emerald-200/80 transition-all font-poppins font-bold text-xs shadow-xs">
            ${SVG.wa}<span>Pedir por WhatsApp (+57 301 944 7660)</span>
          </a>
        </div>
      </div>
    </div>
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 border-t border-slate-100 text-center text-[11px] text-slate-400 font-inter">
      © 2026 Koky Food Bogotá — Recetario Oficial de Tofu Artesanal. Todos los derechos reservados.
    </div>
  </footer>`;
}

const MOBILE_MENU_JS = `
  function toggleMobileMenu(open) {
    var drawer = document.getElementById('mobileMenuDrawer');
    var panel = document.getElementById('mobileMenuPanel');
    if (!drawer || !panel) return;
    if (open) {
      drawer.classList.remove('pointer-events-none', 'opacity-0');
      drawer.classList.add('pointer-events-auto', 'opacity-100');
      drawer.setAttribute('aria-hidden', 'false');
      panel.classList.remove('translate-x-full');
      panel.classList.add('translate-x-0');
      document.body.style.overflow = 'hidden';
    } else {
      panel.classList.remove('translate-x-0');
      panel.classList.add('translate-x-full');
      drawer.classList.remove('pointer-events-auto', 'opacity-100');
      drawer.classList.add('pointer-events-none', 'opacity-0');
      drawer.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }
  }
`;

function renderHubHtml(store: RecipeStore, noindex: boolean): string {
  const recipes = store.recipes;
  const totalCount = recipes.length;
  const newCount = recipes.filter(r => r.isNew).length;
  const veganCount = recipes.filter(r => r.diet.toLowerCase() === 'vegano').length;
  const vegCount = recipes.filter(r => r.diet.toLowerCase() === 'vegetariano').length;
  const catCounts: Record<string, number> = { tomo1: 0, tomo2: 0, tomo3: 0, tomo4: 0, tomo5: 0 };
  for (const r of recipes) {
    catCounts[r.category] = (catCounts[r.category] || 0) + 1;
  }

  // Exact JSON-LD for the Hub (CollectionPage + ItemList + BreadcrumbList) — no conflicting LocalBusiness/FoodEstablishment
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${SITE_ORIGIN}/recetas#collection`,
        url: `${SITE_ORIGIN}/recetas`,
        name: `${totalCount} Recetas con Tofu Fáciles y Rápidas en Video | Koky Food`,
        description: `Recetario interactivo con ${totalCount} recetas con tofu paso a paso en video: platos principales, sopas, salsas, desayunos y postres saludables.`,
        inLanguage: 'es-CO',
        isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
        mainEntity: { '@id': `${SITE_ORIGIN}/recetas#itemlist` }
      },
      {
        '@type': 'ItemList',
        '@id': `${SITE_ORIGIN}/recetas#itemlist`,
        name: `Colección de ${totalCount} Recetas con Tofu Koky`,
        numberOfItems: totalCount,
        itemListElement: recipes.map((r, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: r.title,
          url: `${SITE_ORIGIN}/recetas/${r.slug}`
        }))
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${SITE_ORIGIN}/recetas#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Inicio', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'Recetas con Tofu', item: `${SITE_ORIGIN}/recetas` }
        ]
      }
    ]
  };

  // Pre-render ALL 200 cards directly in SSR HTML with real <a href="/recetas/slug"> and <img> thumbnails
  const cardsHtml = recipes.map((r, idx) => {
    const searchIndex = normalizeForSearch(`${r.title} ${r.categoryLabel} ${r.diet} ${r.cleanProduct} ${r.description} ${r.ingredients.join(' ')}`);
    const loadingAttr = idx < 4 ? 'eager' : 'lazy';
    const priorityAttr = idx < 4 ? ' fetchpriority="high"' : '';
    const ribbon = r.isNew ? '<div class="ribbon-wrapper"><div class="ribbon-nueva">NUEVA</div></div>' : '';
    return `
      <article id="recipe-card-${r.id}"
               class="recipe-card bg-white rounded-xl overflow-hidden border border-slate-100 yumma-card-shadow flex flex-col group transition-all duration-300"
               data-id="${r.id}"
               data-category="${escapeHtml(r.category)}"
               data-diet="${escapeHtml(r.diet.toLowerCase())}"
               data-time="${r.timeMinutes}"
               data-new="${r.isNew ? '1' : '0'}"
               data-video="${escapeHtml(optimizeCloudinaryVideo(r.video))}"
               data-search="${escapeHtml(searchIndex)}">
        <a href="/recetas/${escapeHtml(r.slug)}" class="flex flex-col flex-1 text-left" style="text-decoration:none;">
          <div class="recipe-media relative h-52 overflow-hidden bg-black">
            ${ribbon}
            <img src="${escapeHtml(r.thumbnail)}"
                 alt="${escapeHtml(r.title)} — Receta con ${escapeHtml(r.cleanProduct)}"
                 loading="${loadingAttr}"${priorityAttr}
                 decoding="async"
                 class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500">
            <div class="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none"></div>
            <div class="play-overlay absolute inset-0 hidden md:flex items-center justify-center pointer-events-none transition-opacity duration-300">
              <div class="w-11 h-11 rounded-full bg-black/40 backdrop-blur-sm border border-white/30 text-white flex items-center justify-center shadow-lg group-hover:bg-koky-green group-hover:scale-110 transition-all duration-300">
                ${SVG.play}
              </div>
            </div>
            <span class="absolute top-3 right-3 bg-koky-green text-white text-[10px] font-poppins font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow">
              ${SVG.clock} ${escapeHtml(r.time)}
            </span>
            <span class="absolute bottom-3 left-3 bg-black/60 backdrop-blur-sm text-white text-[10px] font-poppins font-bold px-2.5 py-0.5 rounded-md">
              ${escapeHtml(r.diet)}
            </span>
          </div>
          <div class="p-5 flex-1 flex flex-col justify-between">
            <div>
              <span class="text-[10px] font-poppins font-bold uppercase tracking-wider text-koky-green block mb-1">
                ${escapeHtml(r.categoryLabel)}
              </span>
              <h3 class="font-poppins font-bold text-base text-koky-dark group-hover:text-koky-green transition-colors leading-snug mb-2">
                ${escapeHtml(r.title)}
              </h3>
              <p class="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                ${escapeHtml(r.description)}
              </p>
            </div>
            <div class="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs font-poppins font-bold">
              <span class="text-koky-green group-hover:text-[#156d05] flex items-center gap-1">
                Ver Receta ${SVG.arrowRight}
              </span>
              <span class="text-[11px] font-inter text-slate-400 font-normal flex items-center gap-1">
                ${escapeHtml(r.cleanProduct)}
              </span>
            </div>
          </div>
        </a>
      </article>`;
  }).join('\n');

  // Variety counts dynamically calculated
  const varieties = [
    { label: 'Tofu<br>Firme', alt: 'Tofu Firme Koky', tag: 'firme', slug: '/productdetails/tofu-firme-bogota', img: 'https://res.cloudinary.com/jonathan-barrios/image/upload/v1777143123/comida_fitness_alta_proteina_bogota_a1517fd512.jpg' },
    { label: 'Tofu<br>Semi Duro', alt: 'Tofu Semi Duro Koky', tag: 'semi duro', slug: '/productdetails/tofu-semiduro-bogota', img: 'https://res.cloudinary.com/jonathan-barrios/image/upload/v1776471619/proteina_vegetal_facil_digestion_para_ninos_6c51cf0aa6.jpg' },
    { label: 'Tofu<br>Hoja', alt: 'Tofu Hoja Koky', tag: 'hoja', slug: '/productdetails/tofu-hoja-bogota', img: 'https://res.cloudinary.com/jonathan-barrios/image/upload/v1777141338/hojas_de_tofu_versatil_recetas_rollitos_vegetarianos_7f0242d262.jpg' },
    { label: 'Tofu<br>Frito', alt: 'Tofu Frito Koky', tag: 'frito', slug: '/productdetails/tofu-frito-bogota', img: 'https://res.cloudinary.com/jonathan-barrios/image/upload/v1784331505/tofu_frito_listo_para_consumir_bogota_eae5f4c789.jpg' },
    { label: 'Tofu Seco<br>Ahumado', alt: 'Tofu Seco Ahumado Koky', tag: 'ahumado', slug: '/productdetails/tofu-firme-ahumado-bogota', img: 'https://res.cloudinary.com/jonathan-barrios/image/upload/v1776526280/textura_tofu_firme_ahumado_proteina_vegana_dc8ca74a42.jpg' },
    { label: 'Tofu Rollo<br>Ahumado', alt: 'Tofu Rollo Ahumado Koky', tag: 'rollo ahumado', slug: '/productdetails/tofu-rollo-ahumado-bogota', img: 'https://res.cloudinary.com/jonathan-barrios/image/upload/v1784334329/tofu_ahumado_marinado_listo_para_servir_ca036b61ff.jpg' },
    { label: 'Nata de Soya<br>(Yuba)', alt: 'Nata de Soya Koky', tag: 'nata de soya', slug: '/productdetails/nata-de-soya-yuba-bogota', img: 'https://res.cloudinary.com/jonathan-barrios/image/upload/v1784311902/nata_de_soya_artesanal_bogota_6bafff676d.jpg' }
  ];

  const varietiesHtml = varieties.map(v => {
    const count = recipes.filter(r =>
      normalizeForSearch(`${r.title} ${r.cleanProduct} ${r.description} ${r.ingredients.join(' ')}`).includes(v.tag)
    ).length;
    return `
      <div class="flex flex-col items-center circle-parent w-full max-w-[150px]">
        <button type="button" onclick="applyFilterTag('${v.tag}')" class="flex flex-col items-center group cursor-pointer focus:outline-none">
          <div class="w-28 h-28 sm:w-32 sm:h-32 rounded-full overflow-hidden border-4 border-white/20 group-hover:border-koky-lime shadow-2xl relative mb-3 transition-all">
            <img src="${v.img}" alt="${escapeHtml(v.alt)}" class="w-full h-full object-cover circle-zoom" loading="lazy">
            <div class="absolute inset-0 bg-black/35 group-hover:bg-black/10 transition-colors"></div>
          </div>
          <h3 class="font-poppins font-bold text-sm sm:text-base text-white group-hover:text-koky-lime transition-colors leading-tight mb-2 min-h-[2.5rem] sm:min-h-[2.75rem] flex items-center justify-center text-center">
            ${v.label}
          </h3>
          <span class="bg-koky-green text-white font-poppins text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-xs">
            ${count} Recetas
          </span>
        </button>
        <a href="${v.slug}" class="mt-2 text-[11px] text-slate-300 hover:text-koky-lime underline font-inter transition-colors">
          Ver producto
        </a>
      </div>`;
  }).join('\n');

  const robotsContent = noindex ? 'noindex, follow' : 'index, follow';

  return `<!DOCTYPE html>
<html lang="es-CO">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  ${GTM_HEAD}
  <title>${totalCount} Recetas con Tofu Fáciles y Rápidas en Video | Koky Food</title>
  <meta name="description" content="Explora ${totalCount} recetas con tofu fáciles, rápidas y en video paso a paso: platos principales, sopas, salsas, desayunos y postres fit con tofu artesanal fresco Koky.">
  <meta name="robots" content="${robotsContent}">
  <meta name="author" content="Koky Food">
  <link rel="canonical" href="${SITE_ORIGIN}/recetas">
  ${FAVICONS_HTML}
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Koky Food">
  <meta property="og:url" content="${SITE_ORIGIN}/recetas">
  <meta property="og:title" content="${totalCount} Recetas con Tofu Fáciles y Rápidas en Video | Koky Food">
  <meta property="og:description" content="Explora ${totalCount} recetas con tofu fáciles y en video paso a paso: milanesas, salteados, sopas, salsas, desayunos y postres saludables.">
  <meta property="og:image" content="${HERO_BG_URL}">
  <meta property="og:locale" content="es_CO">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${totalCount} Recetas con Tofu Fáciles y Rápidas en Video | Koky Food">
  <meta name="twitter:description" content="Explora ${totalCount} recetas con tofu en video paso a paso con ingredientes y tiempos reales.">
  <meta name="twitter:image" content="${HERO_BG_URL}">

  <script type="application/ld+json">${escapeJsonLd(jsonLd)}</script>

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Poppins:wght@600;700;800;900&display=swap" rel="stylesheet">

  <style id="compiled-tailwind-css">${store.tailwindCss}</style>
  <style>${CUSTOM_CSS}</style>
</head>
<body class="antialiased selection:bg-koky-green selection:text-white pb-16 md:pb-0 overflow-x-hidden">
  ${GTM_BODY}
  ${renderNavbar('hub')}

  <header id="inicio" class="relative overflow-hidden pt-8 sm:pt-12 pb-44 sm:pb-60 md:pb-72 lg:pb-88 border-b border-slate-200" style="background-color:#f0f1f1;background-image:url('${HERO_BG_URL}');background-size:cover;background-position:center bottom;background-repeat:no-repeat;">
    <div class="max-w-3xl mx-auto px-4 text-center relative z-10">
      <nav aria-label="Breadcrumb" class="mb-4 text-xs font-poppins font-semibold text-slate-600 flex items-center justify-center gap-2">
        <a href="${SITE_ORIGIN}/" class="hover:text-koky-green transition-colors">Inicio</a>
        <span>/</span>
        <span class="text-koky-green font-bold">Recetas con Tofu</span>
      </nav>
      <h1 class="font-poppins font-black text-3xl sm:text-5xl lg:text-[50px] text-slate-900 tracking-tight leading-[1.1] mb-4 drop-shadow-sm">
        ${totalCount} Recetas con Tofu <br class="hidden sm:inline"><span class="text-koky-green">Fáciles y en Video</span>
      </h1>
      <p class="text-xs sm:text-sm text-slate-700 font-inter max-w-xl mx-auto mb-8 bg-white/80 backdrop-blur-xs rounded-xl px-4 py-2 shadow-xs">
        Aprende cómo cocinar tofu firme, semiduro, hoja, ahumado, frito o yuba con recetas paso a paso listas entre 5 y 35 minutos.
      </p>

      <div class="max-w-xl mx-auto relative shadow-2xl rounded-2xl">
        <div class="flex items-center bg-white rounded-2xl p-2 sm:p-2.5 border-2 border-slate-300 focus-within:border-koky-green focus-within:ring-4 focus-within:ring-koky-green/15 transition-all">
          <span class="ml-3">${SVG.search}</span>
          <input id="searchInput" type="text" oninput="syncSearch(this.value, 'hero')" onkeydown="handleSearchKey(event)" placeholder="Busca por plato, producto o ingrediente (ej. milanesas, airfryer, chocolate)..." class="w-full py-2 px-3 text-xs sm:text-base text-slate-800 placeholder-slate-400 bg-transparent focus:outline-none font-inter font-medium">
          <button id="clearHeroSearchBtn" type="button" onclick="clearSearch()" class="hidden text-slate-400 hover:text-slate-600 px-3 py-1.5 text-xs font-semibold uppercase shrink-0">Limpiar</button>
        </div>
        <div id="heroSearchResultsBadge" onclick="scrollToRecetas()" class="hidden mt-3 inline-flex items-center gap-2 px-4 py-2 bg-white/95 backdrop-blur-md rounded-full shadow-lg border border-slate-200 text-xs font-poppins font-medium cursor-pointer hover:bg-emerald-50 transition-all active:scale-95">
          <span id="heroSearchCountText" class="font-bold text-koky-green">${totalCount} recetas</span>
          <span class="text-slate-500">• Ver resultados ↓</span>
        </div>
      </div>
    </div>
  </header>

  <main id="recetas" class="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 overflow-hidden">
    <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100">
      <div>
        <span class="text-koky-green text-xs font-poppins font-bold uppercase tracking-widest block mb-1">EL RECETARIO KOKY</span>
        <h2 class="font-poppins font-extrabold text-2xl sm:text-3xl text-koky-dark">Recetas Destacadas</h2>
      </div>
      <div class="flex flex-wrap items-center gap-3">
        <div class="relative w-full sm:w-64">
          <span class="absolute left-3 top-1/2 -translate-y-1/2">${SVG.searchSm}</span>
          <input id="sectionSearchInput" type="text" oninput="syncSearch(this.value, 'section')" placeholder="Buscar en recetas..." class="w-full pl-9 pr-8 py-2 text-xs sm:text-sm bg-white rounded-xl border border-slate-200 focus:outline-none focus:border-koky-green focus:ring-2 focus:ring-koky-green/10 transition-all font-inter shadow-xs">
          <button id="clearSectionSearchBtn" type="button" onclick="clearSearch()" class="hidden absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600" aria-label="Limpiar búsqueda">${SVG.x}</button>
        </div>
        <div class="flex items-center gap-1 bg-slate-100 p-1 rounded-xl w-full sm:w-auto overflow-x-auto no-scrollbar border border-slate-200/60">
          <button type="button" onclick="setDiet('all')" id="diet-all" class="diet-tab px-3.5 py-1.5 rounded-lg text-xs font-poppins font-bold transition-all bg-koky-green text-white shadow-xs">Todas (${totalCount})</button>
          <button type="button" onclick="setDiet('vegano')" id="diet-vegano" class="diet-tab px-3.5 py-1.5 rounded-lg text-xs font-poppins font-semibold transition-all bg-transparent text-slate-600 hover:text-koky-green">100% Vegano (${veganCount})</button>
          <button type="button" onclick="setDiet('vegetariano')" id="diet-vegetariano" class="diet-tab px-3.5 py-1.5 rounded-lg text-xs font-poppins font-semibold transition-all bg-transparent text-slate-600 hover:text-koky-green">Vegetariano (${vegCount})</button>
        </div>
      </div>
    </div>

    <!-- Barra de Filtro por Tiempo de Preparación (5, 10, 15, 20, 35 min) -->
    <div class="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 sm:p-5 mb-8 shadow-xs w-full max-w-full overflow-hidden">
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div class="flex items-center gap-3.5">
          <div class="w-11 h-11 rounded-xl bg-emerald-100/80 border border-emerald-200/80 text-koky-green flex items-center justify-center shrink-0">
            ${SVG.timer}
          </div>
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-poppins font-extrabold text-xs uppercase tracking-wider text-slate-800">Tiempo de Preparación</span>
              <span id="timeBadge" class="bg-koky-green text-white text-xs font-poppins font-bold px-3 py-1 rounded-full shadow-xs">Hasta 35 min (Todas: ${totalCount})</span>
            </div>
            <p class="text-xs text-slate-500 font-inter mt-1">Elige o desliza hasta el tiempo máximo disponible para tu receta</p>
          </div>
        </div>
        <div class="w-full lg:w-[440px] px-2 sm:px-3">
          <div class="relative pt-7 pb-2 select-none">
            <div class="h-2.5 bg-slate-200 rounded-full w-full relative overflow-hidden">
              <div id="timeProgressFill" class="h-full bg-koky-green rounded-full transition-all duration-200" style="width:100%;"></div>
            </div>
            <div class="absolute top-[33px] -translate-y-1/2 left-0 right-0 flex justify-between pointer-events-none">
              <span id="dot-0" class="w-3.5 h-3.5 rounded-full bg-koky-green border-2 border-white shadow-xs transition-colors"></span>
              <span id="dot-1" class="w-3.5 h-3.5 rounded-full bg-koky-green border-2 border-white shadow-xs transition-colors"></span>
              <span id="dot-2" class="w-3.5 h-3.5 rounded-full bg-koky-green border-2 border-white shadow-xs transition-colors"></span>
              <span id="dot-3" class="w-3.5 h-3.5 rounded-full bg-koky-green border-2 border-white shadow-xs transition-colors"></span>
              <span id="dot-4" class="w-3.5 h-3.5 rounded-full bg-koky-green border-2 border-white shadow-xs transition-colors"></span>
            </div>
            <div id="timeThumbContainer" class="absolute top-[33px] -translate-y-1/2 pointer-events-none transition-all duration-200" style="left:100%;">
              <div id="timeThumbTooltip" class="absolute -top-7 right-0 bg-koky-dark text-white text-[10px] font-poppins font-bold px-2 py-0.5 rounded shadow-md whitespace-nowrap">
                35 min (Todas)
              </div>
              <div class="w-5 h-5 rounded-full bg-white border-[3px] border-koky-green shadow-md -translate-x-1/2"></div>
            </div>
            <input id="timeSlider" type="range" min="0" max="4" step="1" value="4" oninput="onTimeStepChange(this.value)" aria-label="Filtrar por tiempo máximo de preparación" class="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20">
          </div>
          <div class="relative h-6 text-[11px] font-medium text-slate-500 font-poppins select-none mt-1">
            <button type="button" onclick="setTimeStep(0)" id="label-0" class="absolute left-0 text-left transition-all py-1 hover:text-koky-green">5 min</button>
            <button type="button" onclick="setTimeStep(1)" id="label-1" class="absolute left-[25%] -translate-x-1/2 text-center transition-all py-1 hover:text-koky-green">10 min</button>
            <button type="button" onclick="setTimeStep(2)" id="label-2" class="absolute left-[50%] -translate-x-1/2 text-center transition-all py-1 hover:text-koky-green">15 min</button>
            <button type="button" onclick="setTimeStep(3)" id="label-3" class="absolute left-[75%] -translate-x-1/2 text-center transition-all py-1 hover:text-koky-green">20 min</button>
            <button type="button" onclick="setTimeStep(4)" id="label-4" class="absolute right-0 text-right transition-all py-1 hover:text-koky-green font-bold text-koky-green">35 min</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Pestañas de Categorías / Tomos -->
    <div class="w-full max-w-full overflow-x-auto no-scrollbar py-1.5 mb-8">
      <div class="flex items-center gap-2 sm:gap-2.5 text-xs font-poppins font-bold w-max sm:w-auto sm:flex-wrap">
        <button type="button" onclick="setCategory('all')" id="tab-all" class="category-tab shrink-0 whitespace-nowrap bg-koky-green text-white px-4 py-2 rounded-xl transition-all shadow-sm">Todos los Tomos (${totalCount})</button>
        <button type="button" onclick="setCategory('nuevas')" id="tab-nuevas" class="category-tab shrink-0 whitespace-nowrap bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100 px-4 py-2 rounded-xl transition-all font-bold flex items-center gap-1.5"><span class="w-2 h-2 rounded-full" style="background:currentColor;"></span>Nuevas (${newCount})</button>
        <button type="button" onclick="setCategory('tomo1')" id="tab-tomo1" class="category-tab shrink-0 whitespace-nowrap bg-slate-100 text-slate-600 hover:bg-slate-200 px-4 py-2 rounded-xl transition-all">Salsas &amp; Ensaladas (${catCounts['tomo1']})</button>
        <button type="button" onclick="setCategory('tomo2')" id="tab-tomo2" class="category-tab shrink-0 whitespace-nowrap bg-slate-100 text-slate-600 hover:bg-slate-200 px-4 py-2 rounded-xl transition-all">Sopas &amp; Caldos (${catCounts['tomo2']})</button>
        <button type="button" onclick="setCategory('tomo3')" id="tab-tomo3" class="category-tab shrink-0 whitespace-nowrap bg-slate-100 text-slate-600 hover:bg-slate-200 px-4 py-2 rounded-xl transition-all">Platos Principales (${catCounts['tomo3']})</button>
        <button type="button" onclick="setCategory('tomo4')" id="tab-tomo4" class="category-tab shrink-0 whitespace-nowrap bg-slate-100 text-slate-600 hover:bg-slate-200 px-4 py-2 rounded-xl transition-all">Desayunos &amp; Rápidos (${catCounts['tomo4']})</button>
        <button type="button" onclick="setCategory('tomo5')" id="tab-tomo5" class="category-tab shrink-0 whitespace-nowrap bg-slate-100 text-slate-600 hover:bg-slate-200 px-4 py-2 rounded-xl transition-all">Postres &amp; Dulces Fit (${catCounts['tomo5']})</button>
      </div>
    </div>

    <div id="noResults" class="hidden text-center py-16 bg-slate-50 rounded-2xl border border-dashed border-slate-200 mb-8">
      <h3 class="font-poppins font-bold text-slate-700 text-base mb-1">No encontramos recetas con esos filtros</h3>
      <p class="text-xs text-slate-400 mb-4">Prueba buscando con otro ingrediente o ampliando el tiempo máximo.</p>
      <button type="button" onclick="clearSearch()" class="bg-koky-green text-white font-poppins font-bold text-xs px-4 py-2 rounded-lg">Ver todas las recetas</button>
    </div>

    <!-- GRILLA SSR DE LAS 200 RECETAS (100% HTML REAL DESDE EL PRIMER BYTE) -->
    <div id="recipesGrid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      ${cardsHtml}
    </div>

    <!-- Bloque editorial útil + puente a la tienda principal -->
    <section class="mt-16 bg-slate-50 border border-slate-200/80 rounded-2xl p-6 sm:p-8">
      <h2 class="font-poppins font-extrabold text-xl sm:text-2xl text-koky-dark mb-3">¿Cómo elegir el tofu ideal para cada receta?</h2>
      <p class="text-sm text-slate-600 leading-relaxed mb-4">
        El secreto para que el tofu quede delicioso está en usar la textura adecuada y que sea <strong>fresco recién prensado</strong>. Para salteados crujientes, milanesas y airfryer te recomendamos <a href="/productdetails/tofu-firme-bogota" class="text-koky-green font-semibold underline">Tofu Firme</a>; para salsas cremosas, mayonesas, sopas y postres sedosos el ideal es nuestro <a href="/productdetails/tofu-semiduro-bogota" class="text-koky-green font-semibold underline">Tofu Semiduro de 600g</a>; para canelones y wraps el <a href="/productdetails/tofu-hoja-bogota" class="text-koky-green font-semibold underline">Tofu Hoja</a>; y si quieres sabor intenso en segundos, prueba el <a href="/productdetails/tofu-firme-ahumado-bogota" class="text-koky-green font-semibold underline">Tofu Seco Ahumado</a> o <a href="/productdetails/tofu-frito-bogota" class="text-koky-green font-semibold underline">Tofu Frito</a>.
      </p>
      <a href="${SITE_ORIGIN}/" class="rp-btn-wa">
        ${SVG.store}<span>Ver precios de tofu artesanal fresco en Bogotá (desde $16.800 COP)</span>
      </a>
    </section>
  </main>

  <section id="categorias" class="bg-koky-dark py-16 text-white">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
      <span class="text-koky-lime font-poppins font-bold text-xs uppercase tracking-widest block mb-2">7 VARIEDADES ARTESANALES</span>
      <h2 class="font-poppins font-extrabold text-2xl sm:text-4xl mb-4">Explora Recetas por Variedad de Tofu</h2>
      <p class="text-sm text-slate-300 max-w-2xl mx-auto mb-12 font-inter">
        Prensado fresco todas las noches en Bogotá. Toca cualquier variedad para filtrar sus recetas o ver su ficha en tienda.
      </p>
      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-6 sm:gap-4 max-w-7xl mx-auto justify-items-center">
        ${varietiesHtml}
      </div>
    </div>
  </section>

  ${renderFooter()}

  <nav class="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80 px-4 py-2 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] flex items-center justify-between w-full max-w-md mx-auto">
    <a href="${SITE_ORIGIN}/" class="flex flex-col items-center gap-1 text-slate-500 hover:text-koky-green transition-colors">
      ${SVG.home}<span class="text-[10px] font-poppins font-medium">Tienda</span>
    </a>
    <a href="#recetas" class="flex flex-col items-center gap-1 text-koky-green transition-colors">
      ${SVG.book}<span class="text-[10px] font-poppins font-bold">Recetas</span>
    </a>
    <a href="#categorias" class="flex flex-col items-center gap-1 text-slate-500 hover:text-koky-green transition-colors">
      ${SVG.layers}<span class="text-[10px] font-poppins font-medium">Variedades</span>
    </a>
    <a href="https://wa.me/${WA_NUMBER}?text=Hola%20Koky%20Food%2C%20quiero%20hacer%20un%20pedido%20de%20Tofu%20en%20Bogot%C3%A1" target="_blank" rel="noopener" class="flex flex-col items-center gap-1 text-koky-green transition-colors">
      ${SVG.wa}<span class="text-[10px] font-poppins font-bold">Pedir</span>
    </a>
  </nav>

  <!-- HIDRATACIÓN PROGRESIVA LIVIANA (conecta filtros, búsqueda y preview video en hover sobre el DOM ya renderizado por SSR) -->
  <script>
    ${MOBILE_MENU_JS}
    (function() {
      var timeMilestones = [5, 10, 15, 20, 35];
      var milestonePercentages = [0, 25, 50, 75, 100];
      var currentCategory = 'all';
      var currentDiet = 'all';
      var currentStepIndex = 4;
      var maxPrepTime = 35;
      var cards = Array.prototype.slice.call(document.querySelectorAll('#recipesGrid .recipe-card'));

      function normalizeText(text) {
        return (text || '').toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').trim();
      }

      function updateSliderVisual() {
        var pct = milestonePercentages[currentStepIndex];
        var fill = document.getElementById('timeProgressFill');
        if (fill) fill.style.width = pct + '%';
        var thumb = document.getElementById('timeThumbContainer');
        if (thumb) thumb.style.left = pct + '%';
        var tooltip = document.getElementById('timeThumbTooltip');
        if (tooltip) {
          tooltip.textContent = (currentStepIndex === 4) ? '35 min (Todas)' : (maxPrepTime + ' min');
          if (currentStepIndex === 0) {
            tooltip.className = 'absolute -top-7 left-0 bg-koky-dark text-white text-[10px] font-poppins font-bold px-2 py-0.5 rounded shadow-md whitespace-nowrap';
          } else if (currentStepIndex === 4) {
            tooltip.className = 'absolute -top-7 right-0 bg-koky-dark text-white text-[10px] font-poppins font-bold px-2 py-0.5 rounded shadow-md whitespace-nowrap';
          } else {
            tooltip.className = 'absolute -top-7 left-1/2 -translate-x-1/2 bg-koky-dark text-white text-[10px] font-poppins font-bold px-2 py-0.5 rounded shadow-md whitespace-nowrap';
          }
        }
        for (var i = 0; i < 5; i++) {
          var dot = document.getElementById('dot-' + i);
          var lbl = document.getElementById('label-' + i);
          if (dot) {
            dot.className = (i <= currentStepIndex)
              ? 'w-3.5 h-3.5 rounded-full bg-koky-green border-2 border-white shadow-xs transition-colors'
              : 'w-3.5 h-3.5 rounded-full bg-slate-300 border-2 border-white shadow-xs transition-colors';
          }
          if (lbl) {
            lbl.classList.remove('text-koky-green', 'font-bold');
            if (i === currentStepIndex) lbl.classList.add('text-koky-green', 'font-bold');
          }
        }
      }

      function filterRecipes() {
        var heroInput = document.getElementById('searchInput');
        var sectionInput = document.getElementById('sectionSearchInput');
        var query = (heroInput && heroInput.value) ? heroInput.value : ((sectionInput && sectionInput.value) ? sectionInput.value : '');
        var normQuery = normalizeText(query);
        var terms = normQuery ? normQuery.split(/\\s+/).filter(Boolean) : [];
        var visibleCount = 0;

        for (var i = 0; i < cards.length; i++) {
          var c = cards[i];
          var show = true;
          if (currentCategory !== 'all') {
            if (currentCategory === 'nuevas') {
              if (c.dataset.new !== '1') show = false;
            } else if (c.dataset.category !== currentCategory) {
              show = false;
            }
          }
          if (show && currentDiet !== 'all' && c.dataset.diet !== currentDiet) {
            show = false;
          }
          if (show && currentStepIndex < 4) {
            var mins = parseInt(c.dataset.time || '0', 10);
            if (mins > maxPrepTime) show = false;
          }
          if (show && terms.length > 0) {
            var hay = c.dataset.search || '';
            for (var t = 0; t < terms.length; t++) {
              if (hay.indexOf(terms[t]) === -1) { show = false; break; }
            }
          }
          if (show) {
            c.classList.remove('hidden');
            visibleCount++;
          } else {
            c.classList.add('hidden');
          }
        }

        var noRes = document.getElementById('noResults');
        if (noRes) {
          if (visibleCount === 0) noRes.classList.remove('hidden');
          else noRes.classList.add('hidden');
        }

        var timeBadge = document.getElementById('timeBadge');
        if (timeBadge) {
          timeBadge.textContent = (currentStepIndex === 4)
            ? ('Hasta 35 min (Todas: ' + visibleCount + ')')
            : ('Hasta ' + maxPrepTime + ' min (' + visibleCount + ' recetas)');
        }

        var heroBadge = document.getElementById('heroSearchResultsBadge');
        var heroCount = document.getElementById('heroSearchCountText');
        if (heroBadge && heroCount) {
          if (terms.length > 0) {
            heroBadge.classList.remove('hidden');
            heroCount.textContent = visibleCount + (visibleCount === 1 ? ' receta' : ' recetas');
          } else {
            heroBadge.classList.add('hidden');
          }
        }
      }

      window.setCategory = function(cat) {
        currentCategory = cat;
        document.querySelectorAll('.category-tab').forEach(function(btn) {
          btn.classList.remove('bg-koky-green', 'text-white', 'shadow-sm');
          if (btn.id === 'tab-nuevas') {
            btn.classList.add('bg-emerald-50', 'text-emerald-800');
          } else {
            btn.classList.add('bg-slate-100', 'text-slate-600');
          }
        });
        var active = document.getElementById('tab-' + cat);
        if (active) {
          active.classList.remove('bg-slate-100', 'text-slate-600', 'bg-emerald-50', 'text-emerald-800');
          active.classList.add('bg-koky-green', 'text-white', 'shadow-sm');
        }
        filterRecipes();
      };

      window.setDiet = function(diet) {
        currentDiet = diet;
        document.querySelectorAll('.diet-tab').forEach(function(btn) {
          btn.classList.remove('bg-koky-green', 'text-white', 'shadow-xs', 'font-bold');
          btn.classList.add('bg-transparent', 'text-slate-600');
        });
        var active = document.getElementById('diet-' + diet);
        if (active) {
          active.classList.remove('bg-transparent', 'text-slate-600');
          active.classList.add('bg-koky-green', 'text-white', 'shadow-xs', 'font-bold');
        }
        filterRecipes();
      };

      window.onTimeStepChange = function(val) {
        currentStepIndex = parseInt(val, 10);
        maxPrepTime = timeMilestones[currentStepIndex];
        updateSliderVisual();
        filterRecipes();
      };

      window.setTimeStep = function(step) {
        var slider = document.getElementById('timeSlider');
        if (slider) slider.value = String(step);
        window.onTimeStepChange(step);
      };

      window.syncSearch = function(val, source) {
        var heroInput = document.getElementById('searchInput');
        var sectionInput = document.getElementById('sectionSearchInput');
        if (source === 'hero' && sectionInput) sectionInput.value = val;
        if (source === 'section' && heroInput) heroInput.value = val;
        var hasVal = val && val.trim().length > 0;
        var b1 = document.getElementById('clearHeroSearchBtn');
        var b2 = document.getElementById('clearSectionSearchBtn');
        if (b1) b1.classList.toggle('hidden', !hasVal);
        if (b2) b2.classList.toggle('hidden', !hasVal);
        filterRecipes();
      };

      window.handleSearchKey = function(ev) {
        if (ev.key === 'Enter') window.scrollToRecetas();
      };

      window.scrollToRecetas = function() {
        var el = document.getElementById('recetas');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      };

      window.clearSearch = function() {
        var heroInput = document.getElementById('searchInput');
        var sectionInput = document.getElementById('sectionSearchInput');
        if (heroInput) heroInput.value = '';
        if (sectionInput) sectionInput.value = '';
        var b1 = document.getElementById('clearHeroSearchBtn');
        var b2 = document.getElementById('clearSectionSearchBtn');
        if (b1) b1.classList.add('hidden');
        if (b2) b2.classList.add('hidden');
        window.setCategory('all');
        window.setDiet('all');
        window.setTimeStep(4);
      };

      window.applyFilterTag = function(tag) {
        window.setCategory('all');
        window.setDiet('all');
        window.setTimeStep(4);
        var heroInput = document.getElementById('searchInput');
        if (heroInput) heroInput.value = tag;
        window.syncSearch(tag, 'hero');
        window.scrollToRecetas();
      };

      // Hover preview video on desktop (on-demand <video> creation so initial DOM stays ultra-light)
      var isDesktop = !('ontouchstart' in window) && (navigator.maxTouchPoints || 0) === 0 && window.innerWidth >= 768;
      if (isDesktop) {
        cards.forEach(function(card) {
          card.addEventListener('mouseenter', function() {
            var videoUrl = card.dataset.video;
            var media = card.querySelector('.recipe-media');
            if (!videoUrl || !media || media.querySelector('video')) return;
            var v = document.createElement('video');
            v.src = videoUrl;
            v.muted = true;
            v.loop = true;
            v.playsInline = true;
            v.autoplay = true;
            v.className = 'absolute inset-0 w-full h-full object-cover z-10';
            media.appendChild(v);
            var playOverlay = media.querySelector('.play-overlay');
            var p = v.play();
            if (p && p.then) {
              p.then(function() { if (playOverlay) playOverlay.classList.add('opacity-0'); }).catch(function() {});
            }
          });
          card.addEventListener('mouseleave', function() {
            var media = card.querySelector('.recipe-media');
            if (!media) return;
            var v = media.querySelector('video');
            if (v) { v.pause(); v.remove(); }
            var playOverlay = media.querySelector('.play-overlay');
            if (playOverlay) playOverlay.classList.remove('opacity-0');
          });
        });
      }

      // Apply ?buscar= or ?q= if present
      var params = new URLSearchParams(window.location.search);
      var qParam = params.get('buscar') || params.get('q');
      if (qParam) {
        window.applyFilterTag(qParam);
      }
    })();
  </script>
</body>
</html>`;
}

function getRelatedRecipes(store: RecipeStore, current: RecipeItem): RecipeItem[] {
  const sameCategory = store.recipes.filter(r => r.id !== current.id && r.category === current.category);
  const sameProduct = store.recipes.filter(r => r.id !== current.id && r.productSlug === current.productSlug && r.category !== current.category);

  // Deterministic rotation based on recipe.id so all 200 recipes get balanced internal links
  const picked: RecipeItem[] = [];
  const usedIds = new Set<number>([current.id]);

  const pickFrom = (arr: RecipeItem[], max: number) => {
    if (arr.length === 0) return;
    const offset = current.id % arr.length;
    for (let i = 0; i < arr.length && picked.length < max; i++) {
      const candidate = arr[(offset + i) % arr.length];
      if (!usedIds.has(candidate.id)) {
        usedIds.add(candidate.id);
        picked.push(candidate);
      }
    }
  };

  pickFrom(sameCategory, 3);
  pickFrom(sameProduct, 6);
  pickFrom(store.recipes, 6);
  return picked.slice(0, 6);
}

function renderRecipeDetailHtml(store: RecipeStore, recipe: RecipeItem): string {
  const cached = store.detailCache.get(recipe.slug);
  if (cached) return cached;

  const canonicalUrl = `${SITE_ORIGIN}/recetas/${recipe.slug}`;
  const videoUrl = optimizeCloudinaryVideo(recipe.video);
  const waUrl = buildWhatsAppUrl(recipe);
  const related = getRelatedRecipes(store, recipe);
  const images = cloudinaryThumbVariants(recipe.thumbnail);
  const dietSchema = recipe.diet.toLowerCase() === 'vegano'
    ? 'https://schema.org/VeganDiet'
    : 'https://schema.org/VegetarianDiet';
  const uploadDate = recipe.isNew ? '2026-11-28' : '2026-09-10';
  const seoTitle = `${recipe.title} (${recipe.time}) | Receta con Tofu Koky`;
  const seoDesc = `Aprende a preparar ${recipe.title} en ${recipe.time}. Receta ${recipe.diet.toLowerCase()} paso a paso en video con ${recipe.cleanProduct}. Ingredientes e instrucciones fáciles.`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Recipe',
        '@id': `${canonicalUrl}#recipe`,
        mainEntityOfPage: canonicalUrl,
        name: recipe.title,
        description: recipe.description,
        image: images,
        author: {
          '@type': 'Organization',
          name: 'Koky Food',
          url: `${SITE_ORIGIN}/`
        },
        publisher: {
          '@type': 'Organization',
          name: 'Koky Food',
          url: `${SITE_ORIGIN}/`,
          logo: { '@type': 'ImageObject', url: LOGO_URL }
        },
        datePublished: uploadDate,
        prepTime: `PT${Math.max(5, Math.floor(recipe.timeMinutes / 2))}M`,
        cookTime: `PT${Math.max(0, recipe.timeMinutes - Math.max(5, Math.floor(recipe.timeMinutes / 2)))}M`,
        totalTime: `PT${recipe.timeMinutes}M`,
        recipeYield: recipe.servings,
        recipeCategory: recipe.categoryLabel.replace(/^Tomo\s+\d+:\s*/i, ''),
        recipeCuisine: 'Saludable / Vegetal',
        keywords: `${recipe.title}, receta con tofu, ${recipe.cleanProduct}, cocina ${recipe.diet.toLowerCase()}, tofu artesanal bogotá`,
        suitableForDiet: dietSchema,
        recipeIngredient: recipe.ingredients,
        recipeInstructions: recipe.instructions.map((step, i) => ({
          '@type': 'HowToStep',
          position: i + 1,
          name: `Paso ${i + 1}`,
          text: step,
          url: `${canonicalUrl}#paso-${i + 1}`
        })),
        video: {
          '@type': 'VideoObject',
          name: `Video receta: ${recipe.title}`,
          description: recipe.description,
          thumbnailUrl: images,
          contentUrl: recipe.video,
          embedUrl: canonicalUrl,
          uploadDate: `${uploadDate}T12:00:00-05:00`
        }
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${canonicalUrl}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Inicio', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'Recetas con Tofu', item: `${SITE_ORIGIN}/recetas` },
          { '@type': 'ListItem', position: 3, name: recipe.title, item: canonicalUrl }
        ]
      }
    ]
  };

  const ingredientsHtml = recipe.ingredients.map((ing, i) => {
    const isTofuLine = i === 0 || /tofu|tofú|nata de soya|yuba|rollo ahumado/i.test(ing);
    const content = isTofuLine
      ? `${escapeHtml(ing)} <a href="${recipe.productSlug}" class="text-koky-green font-semibold underline ml-1">(ver producto)</a>`
      : escapeHtml(ing);
    return `
      <li class="flex items-start gap-2.5 py-2 border-b border-slate-100 last:border-b-0 text-sm text-slate-700 leading-relaxed">
        <span class="mt-1 w-2 h-2 rounded-full bg-koky-green shrink-0"></span>
        <span>${content}</span>
      </li>`;
  }).join('');

  const stepsHtml = recipe.instructions.map((step, i) => `
    <li id="paso-${i + 1}" class="flex items-start gap-3.5 p-4 bg-white rounded-xl border border-slate-100 shadow-xs">
      <span class="rp-step-num">${i + 1}</span>
      <p class="text-sm sm:text-[15px] text-slate-700 leading-relaxed font-inter">${escapeHtml(step)}</p>
    </li>`).join('');

  const relatedHtml = related.map(rel => `
    <article class="bg-white rounded-xl overflow-hidden border border-slate-100 yumma-card-shadow flex flex-col group">
      <a href="/recetas/${escapeHtml(rel.slug)}" class="flex flex-col flex-1" style="text-decoration:none;">
        <div class="relative h-44 overflow-hidden bg-black">
          ${rel.isNew ? '<div class="ribbon-wrapper"><div class="ribbon-nueva">NUEVA</div></div>' : ''}
          <img src="${escapeHtml(rel.thumbnail)}" alt="${escapeHtml(rel.title)}" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500">
          <span class="absolute top-3 right-3 bg-koky-green text-white text-[10px] font-poppins font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow">
            ${SVG.clock} ${escapeHtml(rel.time)}
          </span>
        </div>
        <div class="p-4 flex-1 flex flex-col justify-between">
          <div>
            <span class="text-[10px] font-poppins font-bold uppercase tracking-wider text-koky-green block mb-1">${escapeHtml(rel.categoryLabel)}</span>
            <h3 class="font-poppins font-bold text-sm text-koky-dark group-hover:text-koky-green transition-colors leading-snug mb-1.5">${escapeHtml(rel.title)}</h3>
          </div>
          <span class="text-xs font-poppins font-bold text-koky-green flex items-center gap-1 mt-2">Ver receta ${SVG.arrowRight}</span>
        </div>
      </a>
    </article>`).join('');

  const copyPayload = JSON.stringify({
    title: recipe.title,
    product: recipe.cleanProduct,
    time: recipe.time,
    ingredients: recipe.ingredients,
    url: canonicalUrl
  }).replace(/</g, '\\u003c');

  const html = `<!DOCTYPE html>
<html lang="es-CO">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  ${GTM_HEAD}
  <title>${escapeHtml(seoTitle)}</title>
  <meta name="description" content="${escapeHtml(seoDesc)}">
  <meta name="robots" content="index, follow">
  <meta name="author" content="Koky Food">
  <link rel="canonical" href="${canonicalUrl}">
  ${FAVICONS_HTML}
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="Koky Food">
  <meta property="og:url" content="${canonicalUrl}">
  <meta property="og:title" content="${escapeHtml(seoTitle)}">
  <meta property="og:description" content="${escapeHtml(seoDesc)}">
  <meta property="og:image" content="${escapeHtml(images[0])}">
  <meta property="og:locale" content="es_CO">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(seoTitle)}">
  <meta name="twitter:description" content="${escapeHtml(seoDesc)}">
  <meta name="twitter:image" content="${escapeHtml(images[0])}">

  <script type="application/ld+json">${escapeJsonLd(jsonLd)}</script>

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Poppins:wght@600;700;800;900&display=swap" rel="stylesheet">

  <style id="compiled-tailwind-css">${store.tailwindCss}</style>
  <style>${CUSTOM_CSS}</style>
</head>
<body class="antialiased selection:bg-koky-green selection:text-white bg-slate-50/40 pb-20 md:pb-0">
  ${GTM_BODY}
  ${renderNavbar('detail')}

  <main class="rp-container py-6 sm:py-10">
    <!-- Breadcrumb visible -->
    <nav aria-label="Breadcrumb" class="mb-5 flex flex-wrap items-center gap-2 text-xs font-poppins text-slate-500">
      <a href="${SITE_ORIGIN}/" class="hover:text-koky-green transition-colors">Inicio</a>
      <span>/</span>
      <a href="/recetas" class="hover:text-koky-green transition-colors">200 Recetas con Tofu</a>
      <span>/</span>
      <span class="text-koky-green font-bold">${escapeHtml(recipe.title)}</span>
    </nav>

    <div class="mb-4">
      <a href="/recetas" class="inline-flex items-center gap-1.5 text-xs font-poppins font-bold text-slate-600 hover:text-koky-green transition-colors">
        ${SVG.arrowLeft}<span>Volver a las 200 recetas</span>
      </a>
    </div>

    <!-- Encabezado de la Receta -->
    <header class="mb-8">
      <div class="flex flex-wrap items-center gap-2 mb-3">
        <span class="rp-badge bg-emerald-50 text-koky-green border border-emerald-200">${escapeHtml(recipe.categoryLabel)}</span>
        <span class="rp-badge bg-koky-green text-white">${SVG.clock} ${escapeHtml(recipe.time)}</span>
        <span class="rp-badge bg-slate-900 text-white">${escapeHtml(recipe.diet)}</span>
        ${recipe.isNew ? '<span class="rp-badge bg-amber-100 text-amber-900 border border-amber-300">NUEVA</span>' : ''}
      </div>
      <h1 class="font-poppins font-black text-2xl sm:text-4xl text-koky-dark leading-tight mb-3">
        ${escapeHtml(recipe.title)}
      </h1>
      <p class="text-sm sm:text-base text-slate-600 leading-relaxed max-w-3xl font-inter">
        ${escapeHtml(recipe.description)}
      </p>
    </header>

    <!-- Layout Principal: Video + Pasos | Sidebar Ingredientes + Compra -->
    <div class="rp-grid">
      <div class="space-y-8">
        <!-- Reproductor de Video Principal (Watch Page para Google Video Indexing) -->
        <section aria-label="Video de la receta">
          <div class="rp-video-box">
            <video src="${escapeHtml(videoUrl)}"
                   poster="${escapeHtml(recipe.thumbnail)}"
                   controls
                   playsinline
                   preload="metadata"
                   aria-label="Video paso a paso: ${escapeHtml(recipe.title)}">
              <source src="${escapeHtml(videoUrl)}" type="video/mp4">
              Tu navegador no soporta la reproducción de video HTML5.
            </video>
          </div>
          <div class="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 font-inter">
            <span>Porciones: <strong class="text-slate-800">${escapeHtml(recipe.servings)}</strong> · Tiempo total: <strong class="text-slate-800">${escapeHtml(recipe.time)}</strong></span>
            <span>Variedad recomendada: <a href="${recipe.productSlug}" class="text-koky-green font-bold underline">${escapeHtml(recipe.cleanProduct)}</a></span>
          </div>
        </section>

        <!-- Instrucciones Paso a Paso -->
        <section aria-labelledby="heading-pasos">
          <h2 id="heading-pasos" class="font-poppins font-extrabold text-xl sm:text-2xl text-koky-dark mb-4">
            Preparación Paso a Paso
          </h2>
          <ol class="space-y-3">
            ${stepsHtml}
          </ol>
        </section>

        <!-- Consejo del Taller Koky (Valor editorial único anti-thin-content) -->
        <section class="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-5 sm:p-6">
          <div class="flex items-start gap-3">
            <div class="w-10 h-10 rounded-xl bg-koky-green text-white flex items-center justify-center shrink-0">
              ${SVG.sparkleChef}
            </div>
            <div>
              <h2 class="font-poppins font-extrabold text-base text-koky-dark mb-1">Consejo del Taller Koky</h2>
              <p class="text-sm text-slate-700 leading-relaxed font-inter">${escapeHtml(recipe.chefTip)}</p>
            </div>
          </div>
        </section>

        <!-- Bloque de Conversión y Enlazado Interno hacia Tienda -->
        <section class="bg-slate-900 text-white rounded-2xl p-6 sm:p-7">
          <span class="text-koky-lime font-poppins font-bold text-[11px] uppercase tracking-widest block mb-1.5">TOFU ARTESANAL FRESCO EN BOGOTÁ</span>
          <h2 class="font-poppins font-extrabold text-lg sm:text-xl mb-2">
            Prepara esta receta con ${escapeHtml(recipe.cleanProduct)} recién hecho
          </h2>
          <p class="text-xs sm:text-sm text-slate-300 leading-relaxed mb-5 font-inter">
            En Koky Food prensamos el tofu cada noche bajo pedido en Bogotá (sin conservantes, con nuestro Tofu Semiduro de 600g desde $16.800 COP) y te lo entregamos fresco al día siguiente a domicilio.
          </p>
          <div class="flex flex-wrap gap-3">
            <a href="${waUrl}" target="_blank" rel="noopener" class="rp-btn-wa">
              ${SVG.wa}<span>Pedir ${escapeHtml(recipe.cleanProduct)} por WhatsApp</span>
            </a>
            <a href="${recipe.productSlug}" class="rp-btn-outline" style="background:#fff;">
              ${SVG.store}<span>Ver ${escapeHtml(recipe.productDisplay)} en tienda</span>
            </a>
          </div>
        </section>
      </div>

      <!-- Columna Lateral: Ingredientes + Acciones -->
      <aside class="rp-sticky space-y-5">
        <div class="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-sm">
          <div class="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-100">
            <h2 class="font-poppins font-extrabold text-lg text-koky-dark">Ingredientes</h2>
            <button id="copyIngredientsBtn" type="button" onclick="copyRecipeIngredients()" class="inline-flex items-center gap-1.5 text-xs font-poppins font-bold text-slate-600 hover:text-koky-green bg-slate-100 hover:bg-emerald-50 border border-slate-200 px-3 py-1.5 rounded-lg transition-all">
              ${SVG.copy}<span id="copyBtnText">Copiar</span>
            </button>
          </div>
          <ul>
            ${ingredientsHtml}
          </ul>

          <div class="mt-6 pt-5 border-t border-slate-100 space-y-2.5">
            <a href="${waUrl}" target="_blank" rel="noopener" class="rp-btn-wa w-full">
              ${SVG.wa}<span>Encargar ${escapeHtml(recipe.cleanProduct)}</span>
            </a>
            <a href="${recipe.productSlug}" class="rp-btn-outline w-full">
              ${SVG.store}<span>Ver precio en tienda online</span>
            </a>
            <button id="shareRecipeBtn" type="button" onclick="shareRecipe()" class="rp-btn-outline w-full">
              ${SVG.share}<span id="shareBtnText">Compartir receta</span>
            </button>
          </div>
        </div>

        <div class="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs text-xs text-slate-600 font-inter space-y-2">
          <div class="font-poppins font-bold text-koky-dark text-sm">Ficha rápida</div>
          <div><strong>Tiempo:</strong> ${escapeHtml(recipe.time)}</div>
          <div><strong>Porciones:</strong> ${escapeHtml(recipe.servings)}</div>
          <div><strong>Dieta:</strong> ${escapeHtml(recipe.diet)}</div>
          <div><strong>Tofu ideal:</strong> <a href="${recipe.productSlug}" class="text-koky-green font-semibold underline">${escapeHtml(recipe.cleanProduct)}</a></div>
          <div class="pt-2 border-t border-slate-100">
            <a href="${SITE_ORIGIN}/" class="text-koky-green font-poppins font-bold hover:underline">← Ver catálogo completo y precios en koky.food</a>
          </div>
        </div>
      </aside>
    </div>

    <!-- Recetas Relacionadas (Malla interna SEO de 6 enlaces) -->
    <section class="mt-16 pt-10 border-t border-slate-200" aria-labelledby="heading-relacionadas">
      <div class="flex items-center justify-between gap-4 mb-6">
        <div>
          <span class="text-koky-green text-xs font-poppins font-bold uppercase tracking-widest block mb-1">SIGUE COCINANDO CON KOKY</span>
          <h2 id="heading-relacionadas" class="font-poppins font-extrabold text-xl sm:text-2xl text-koky-dark">Recetas Relacionadas con Tofu</h2>
        </div>
        <a href="/recetas" class="text-xs font-poppins font-bold text-koky-green hover:underline shrink-0">Ver las 200 recetas →</a>
      </div>
      <div class="rp-related-grid">
        ${relatedHtml}
      </div>
    </section>
  </main>

  ${renderFooter()}

  <!-- Barra fija móvil para pedido rápido -->
  <div class="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-2.5 flex items-center justify-between gap-3 shadow-lg">
    <div class="min-w-0">
      <span class="text-[10px] font-poppins font-bold uppercase text-koky-green block">Ingrediente clave</span>
      <a href="${recipe.productSlug}" class="text-xs font-poppins font-bold text-koky-dark truncate block">${escapeHtml(recipe.cleanProduct)}</a>
    </div>
    <a href="${waUrl}" target="_blank" rel="noopener" class="bg-koky-green text-white font-poppins font-bold text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 shrink-0 shadow-sm">
      ${SVG.wa}<span>Pedir por WhatsApp</span>
    </a>
  </div>

  <!-- Hidratación liviana (copiar ingredientes + compartir) -->
  <script>
    ${MOBILE_MENU_JS}
    (function() {
      var data = ${copyPayload};
      window.copyRecipeIngredients = function() {
        var list = data.ingredients.map(function(i) { return '• ' + i; }).join('\\n');
        var text = 'Receta: ' + data.title + '\\nVariedad: ' + data.product + '\\nTiempo: ' + data.time + '\\n\\nIngredientes:\\n' + list + '\\n\\nVer receta en video: ' + data.url;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function() {
            var el = document.getElementById('copyBtnText');
            if (el) { el.textContent = '¡Copiado!'; setTimeout(function() { el.textContent = 'Copiar'; }, 2000); }
          }).catch(function() {});
        }
      };
      window.shareRecipe = function() {
        if (navigator.share) {
          navigator.share({ title: data.title, text: 'Mira esta receta con tofu de Koky Food:', url: data.url }).catch(function() {});
        } else if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(data.url).then(function() {
            var el = document.getElementById('shareBtnText');
            if (el) { el.textContent = 'Enlace copiado'; setTimeout(function() { el.textContent = 'Compartir receta'; }, 2000); }
          }).catch(function() {});
        }
      };
    })();
  </script>
</body>
</html>`;

  store.detailCache.set(recipe.slug, html);
  return html;
}

function renderNotFoundHtml(store: RecipeStore): string {
  return `<!DOCTYPE html>
<html lang="es-CO">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Receta no encontrada | Koky Food</title>
  <meta name="robots" content="noindex, follow">
  ${FAVICONS_HTML}
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&family=Poppins:wght@700;800&display=swap" rel="stylesheet">
  <style id="compiled-tailwind-css">${store.tailwindCss}</style>
  <style>${CUSTOM_CSS}</style>
</head>
<body class="bg-slate-50 antialiased">
  ${renderNavbar('detail')}
  <main class="max-w-xl mx-auto px-4 py-24 text-center">
    <span class="inline-block bg-emerald-100 text-koky-green font-poppins font-bold text-xs px-3 py-1 rounded-full mb-4">Error 404</span>
    <h1 class="font-poppins font-extrabold text-3xl text-koky-dark mb-3">No encontramos esta receta</h1>
    <p class="text-sm text-slate-600 mb-8 font-inter">Puede que el enlace haya cambiado, pero tenemos 200 recetas con tofu en video esperándote en nuestro recetario oficial.</p>
    <div class="flex flex-wrap justify-center gap-3">
      <a href="/recetas" class="rp-btn-wa">Ver las 200 recetas con tofu</a>
      <a href="${SITE_ORIGIN}/" class="rp-btn-outline">Ir a la tienda Koky</a>
    </div>
  </main>
  ${renderFooter()}
</body>
</html>`;
}

export function registerRecipeRoutes(app: Express, browserDistFolder: string): void {
  // 1. Canonical 301 redirects for duplicate hub variants (/recetas/, /recetas.html, /recetas/index.html)
  app.get(['/recetas.html', '/recetas/index.html'], (req: Request, res: Response) => {
    const rawId = req.query['id'] || req.query['receta'];
    if (rawId) {
      const store = loadRecipeStore(browserDistFolder);
      const found = store.byId.get(Number(rawId));
      if (found) {
        return res.redirect(301, `/recetas/${found.slug}`);
      }
    }
    return res.redirect(301, '/recetas');
  });

  // Trailing slash redirect strictly for /recetas/ (Express treats /recetas and /recetas/ equally unless we check req.path)
  app.get('/recetas', (req: Request, res: Response) => {
    const store = loadRecipeStore(browserDistFolder);

    // Handle legacy Instagram / ManyChat deep links (?id=101 or ?receta=101) via clean 301 to individual slug
    const rawId = req.query['id'] || req.query['receta'];
    if (rawId) {
      const found = store.byId.get(Number(rawId));
      if (found) {
        return res.redirect(301, `/recetas/${found.slug}`);
      }
      return res.redirect(301, '/recetas');
    }

    // Strict 301 if trailing slash (/recetas/)
    if (req.path === '/recetas/') {
      const qs = req.originalUrl.includes('?') ? req.originalUrl.slice(req.originalUrl.indexOf('?')) : '';
      return res.redirect(301, `/recetas${qs}`);
    }

    const hasSearchParams = Boolean(req.query['buscar'] || req.query['q']);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300, stale-while-revalidate=3600');

    if (hasSearchParams) {
      res.setHeader('X-Robots-Tag', 'noindex, follow');
      return res.status(200).send(renderHubHtml(store, true));
    }

    if (!store.hubHtmlCache) {
      store.hubHtmlCache = renderHubHtml(store, false);
    }
    return res.status(200).send(store.hubHtmlCache);
  });

  // 2. Individual SSR recipe pages (/recetas/:slug)
  app.get('/recetas/:slug', (req: Request, res: Response) => {
    const store = loadRecipeStore(browserDistFolder);
    const slug = String(req.params['slug'] || '').trim();

    // Redirect trailing slash (/recetas/my-slug/ -> /recetas/my-slug)
    if (req.path.endsWith('/')) {
      return res.redirect(301, `/recetas/${slug}`);
    }

    // Never hijack static asset requests under /recetas/thumbnails/*
    if (slug.includes('.') && /\.(jpg|jpeg|png|webp|mp4|svg|css|js)$/i.test(slug)) {
      return res.status(404).send('Asset not found');
    }

    const recipe = store.bySlug.get(slug);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');

    if (!recipe) {
      res.setHeader('X-Robots-Tag', 'noindex, follow');
      return res.status(404).send(renderNotFoundHtml(store));
    }

    res.setHeader('Cache-Control', 'public, max-age=600, stale-while-revalidate=86400');
    return res.status(200).send(renderRecipeDetailHtml(store, recipe));
  });

  // 3. Catch any deeper invalid /recetas/* subpaths with real HTTP 404 (prevents Angular Soft 404)
  app.get('/recetas/*', (_req: Request, res: Response) => {
    const store = loadRecipeStore(browserDistFolder);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('X-Robots-Tag', 'noindex, follow');
    return res.status(404).send(renderNotFoundHtml(store));
  });
}
