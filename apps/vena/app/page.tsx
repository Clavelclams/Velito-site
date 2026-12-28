/**
 * VENA — Page d'accueil.
 *
 * Direction éditoriale (refonte 20/05/2026 — sortie du moule "agence générique") :
 *   - Pas d'emojis dans les sections (aplats colorés + numéros typographiques)
 *   - Ton direct, à la première personne. VENA = Clavel + équipe progressive.
 *   - Layout asymétrique : alternance fond crème / pastel / kaki, pas de
 *     grille uniforme de cards.
 *   - Texte cru, sans buzz word agence ("solutions sur mesure",
 *     "expertise complète", "interlocuteur unique" → bannis).
 *   - Numérotation 01/02/03/04 au lieu d'emojis pour les services.
 *
 * [28/12/2026] Relecture « 20 signes d'un site fait par l'IA » : surtitres
 * retirés (sauf hero), gros numéros retirés, phrases en « pas X, mais Y »
 * réécrites, flèches et bouton « Démarrer » remplacés, passage au « je »
 * (VENA = Clavel seul). Drone, éclairage scénique et atelier WordPress
 * retirés : matériel non possédé / contradiction avec le texte.
 *
 * Structure :
 *   1. Hero brut : qui on est en 3 lignes, sans slogan
 *   2. Services en layout magazine (4 sections full-width alternées)
 *   3. Manifeste VENA (3 convictions, pas 3 "avantages")
 *   4. Mot de Clavel (humanisation, ancrage local concret)
 *   5. Écosystème (lien VEA en narratif)
 *   6. CTA final direct
 */
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { alternates: { canonical: "/" } };

// En prod, URLs forcées en dur (insensibles à une var Vercel restée en localhost).
// Les vars d'env ne sont lues qu'en dev local.
const HUB_URL =
  process.env.NODE_ENV === "production"
    ? "https://hub.velito.fr"
    : process.env.NEXT_PUBLIC_HUB_URL ?? "https://hub.velito.fr";
const VEA_URL =
  process.env.NODE_ENV === "production"
    ? "https://vea.velito.fr"
    : process.env.NEXT_PUBLIC_VEA_URL ?? "https://vea.velito.fr";

interface Service {
  num: string;
  title: string;
  intro: string;
  body: string;
  examples: string;
  background: string;
  textColor: string;
}

const SERVICES: Service[] = [
  {
    num: "01",
    title: "Développement web",
    intro: "Des sites qui font le boulot.",
    body:
      "Un site qui charge vite, se lit bien sur téléphone et t'amène des contacts. Je le code moi-même avec Next.js, React, TypeScript et Supabase, sans empiler des plugins.",
    examples:
      "Sites associatifs, sites e-commerce, applications métier, dashboards admin sur mesure.",
    background: "bg-white",
    textColor: "text-vena-text",
  },
  {
    num: "02",
    title: "Production vidéo & photo",
    intro: "Filmer tes événements comme ils se passent.",
    body:
      "Je couvre un événement, un tournoi, une inauguration, et je fais des vidéos de présentation qui te ressemblent. Format court pour les réseaux, format long pour garder une trace.",
    examples:
      "Reportage événementiel, portrait, motion design simple, montage rapide.",
    background: "bg-vena-tilleul",
    textColor: "text-vena-text",
  },
  {
    num: "03",
    title: "Location de matériel",
    intro: "Du matos pro sans le prix d'agence.",
    body:
      "Tu organises un événement ou une captation et il te manque des caméras, du son, de la lumière ou un setup de streaming : je te le loue, à la journée ou au week-end, sur Amiens et autour.",
    examples:
      "Caméras hybrides, micros, éclairage, setup streaming Twitch/YouTube complet.",
    background: "bg-vena-peche",
    textColor: "text-vena-text",
  },
  {
    num: "04",
    title: "Formation & accompagnement",
    intro: "Je t'apprends à le faire toi-même.",
    body:
      "Tu veux gérer ton site, tes réseaux ou tes vidéos toi-même ? Je prends le temps de t'expliquer : une session, un parcours ou un suivi régulier, selon ton niveau.",
    examples:
      "Prise en main de ton site, formation OBS et streaming, outils numériques du quotidien, coaching de projet digital.",
    background: "bg-vena-lavande",
    textColor: "text-vena-text",
  },
];

const CONVICTIONS = [
  {
    label: "Je travaille à Amiens, avec des gens que je peux rencontrer.",
    body:
      "Je connais les structures et les gens d'ici, et je travaille mieux quand on peut se retrouver autour d'une table.",
  },
  {
    label: "Un bon outil se juge à ceux qui s'en servent.",
    body:
      "Je code pour que ton équipe publie une actu, encaisse un paiement ou suive un client toute seule, sans m'appeler tous les trois jours.",
  },
  {
    label: "Le numérique sert le terrain.",
    body:
      "VENA existe parce que VEA, l'asso esport, avait besoin d'outils. Et ce que je construis pour mes clients profite aussi au terrain associatif.",
  },
];

export default function VenaHome() {
  return (
    <>
      {/* ============================================
          HERO — brut, direct
      ============================================ */}
      <section className="bg-vena-cream border-b border-vena-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-16 pb-12">
          <p className="text-[10px] uppercase tracking-[0.3em] text-vena-text-dim mb-8">
            Velito Expertise Numérique Amiens · SASU · depuis 2025
          </p>
          <h1 className="font-display text-5xl sm:text-7xl lg:text-8xl font-black text-vena-kaki leading-[0.95] tracking-tight mb-8">
            Je fais du
            <br />
            <span className="bg-vena-tilleul px-2 inline-block -my-1">
              numérique
            </span>{" "}
            qui
            <br />
            <span className="bg-vena-peche px-2 inline-block -my-1">
              tient
            </span>{" "}
            la route.
          </h1>
          <p className="text-lg sm:text-xl text-vena-text leading-relaxed max-w-2xl mb-8">
            VENA, c&apos;est ma boîte de dev, de vidéo et de location de matos,
            basée à Amiens. Je travaille avec des associations, des
            collectivités, des entreprises locales, et avec Velito Esport
            Amiens, l&apos;asso que j&apos;ai créée d&apos;abord.
          </p>
          <div className="flex flex-wrap gap-x-6 gap-y-3 items-center">
            <Link href="/contact" className="btn-vena-primary">
              Parle-moi de ton projet
            </Link>
            <Link
              href="/offres"
              className="text-sm font-semibold text-vena-text underline decoration-vena-kaki underline-offset-4 hover:text-vena-kaki"
            >
              Voir les offres et les prix
            </Link>
            <a
              href="#services"
              className="text-sm font-semibold text-vena-text underline decoration-vena-kaki underline-offset-4 hover:text-vena-kaki"
            >
              Voir ce que je fais
            </a>
          </div>
        </div>
      </section>

      {/* ============================================
          SERVICES — layout magazine, full-width alterné
      ============================================ */}
      <section id="services" className="border-b border-vena-border">
        <div className="bg-vena-cream py-12">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <h2 className="font-display text-3xl sm:text-5xl font-black text-vena-kaki leading-tight max-w-3xl">
              Quatre métiers, et des projets que je mène jusqu&apos;au bout.
            </h2>
          </div>
        </div>

        {SERVICES.map((s) => (
          <article
            key={s.num}
            className={`${s.background} ${s.textColor} border-t border-vena-border`}
          >
            {/* [28/12/2026] Gros numéro 01-04 retiré (marqueur « site IA »). */}
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
              <div className="max-w-2xl">
                <h3 className="font-display text-2xl sm:text-4xl font-black text-vena-kaki mb-3">
                  {s.title}
                </h3>
                <p className="text-lg sm:text-xl font-display font-bold text-vena-kaki mb-5">
                  {s.intro}
                </p>
                <p className="text-base text-vena-text leading-relaxed mb-5">
                  {s.body}
                </p>
                <p className="text-sm text-vena-text-muted italic">
                  Exemples concrets : {s.examples}
                </p>
              </div>
            </div>
          </article>
        ))}
      </section>

      {/* ============================================
          MANIFESTE — convictions, pas avantages
      ============================================ */}
      <section className="bg-vena-kaki text-vena-cream">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
          <h2 className="font-display text-3xl sm:text-5xl font-black leading-tight max-w-3xl mb-12">
            Trois choses que je ne changerai pas.
          </h2>

          <ul className="space-y-10">
            {CONVICTIONS.map((c, i) => (
              <li
                key={i}
                className="border-t border-vena-cream/20 pt-8"
              >
                <div className="max-w-3xl">
                  <p className="font-display text-xl sm:text-2xl font-black mb-3 leading-snug">
                    {c.label}
                  </p>
                  <p className="text-base opacity-85 leading-relaxed">
                    {c.body}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ============================================
          MOT DE CLAVEL — humanisation
      ============================================ */}
      <section className="bg-vena-vert-eau border-b border-vena-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-20">
          <blockquote className="font-display text-2xl sm:text-4xl font-black text-vena-kaki leading-tight mb-6">
            « Avant VENA, j&apos;ai monté Velito Esport Amiens en 2022 pour
            organiser des tournois dans les quartiers. J&apos;ai codé le site,
            tourné les vidéos, monté le matos. À un moment, des structures m&apos;ont
            demandé si je pouvais bosser pour elles. VENA est née de ça. »
          </blockquote>
          <footer className="text-sm text-vena-text">
            <strong className="font-display font-black text-vena-kaki text-base">
              Clavel NDEMA MOUSSA
            </strong>
            <br />
            Président de VENA · Fondateur de Velito Esport Amiens · Amiens
          </footer>
        </div>
      </section>

      {/* ============================================
          ÉCOSYSTÈME VELITO — narratif
      ============================================ */}
      <section className="bg-white border-b border-vena-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-20">
          <h2 className="font-display text-3xl sm:text-5xl font-black text-vena-kaki leading-tight mb-6 max-w-3xl">
            VENA est une moitié. <br />
            L&apos;autre s&apos;appelle{" "}
            <span className="bg-vena-mauve px-2 inline-block">VEA</span>.
          </h2>
          <p className="text-base sm:text-lg text-vena-text leading-relaxed mb-6 max-w-2xl">
            Velito Esport Amiens, c&apos;est l&apos;asso loi 1901 qui a tout
            démarré. Tournois esport, animations dans les centres sociaux,
            prévention numérique, accompagnement de jeunes. Les deux avancent
            ensemble : le terrain côté VEA, la technique côté VENA.
          </p>
          {/* [11/11/2026] Venaball ajouté à l'écosystème. */}
          <p className="text-base sm:text-lg text-vena-text leading-relaxed mb-6 max-w-2xl">
            Et il y a{" "}
            <span className="bg-vena-peche px-1 font-semibold">Venaball</span>,
            ma plateforme basket : une app pour les joueuses (entraînement,
            progression, défis) et une app pour le staff des clubs (effectif,
            matchs, stats en direct). Conçue avec un club amiénois, ouverte aux
            autres clubs.
          </p>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <a
              href={VEA_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-semibold text-vena-kaki underline decoration-2 underline-offset-4 hover:text-vena-kaki-dark"
            >
              Voir VEA
            </a>
            <a
              href="https://venaball.fr"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-semibold text-vena-kaki underline decoration-2 underline-offset-4 hover:text-vena-kaki-dark"
            >
              Voir Venaball
            </a>
            <a
              href={HUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-semibold text-vena-text-muted underline decoration-2 underline-offset-4 hover:text-vena-kaki"
            >
              Voir tout l&apos;univers Velito
            </a>
          </div>
        </div>
      </section>

      {/* ============================================
          CTA FINAL — direct, pas de blabla
      ============================================ */}
      <section className="bg-vena-cream">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-24 text-center">
          <h2 className="font-display text-4xl sm:text-6xl font-black text-vena-kaki leading-tight mb-8">
            Tu as un projet.
            <br />
            On en parle ?
          </h2>
          <p className="text-base sm:text-lg text-vena-text mb-10 max-w-xl mx-auto">
            Site, vidéo, formation, location matos, ou un truc qui rentre dans
            aucune case. Tu me décris ton projet, je te réponds sous 72h.
          </p>
          <Link
            href="/contact"
            className="btn-vena-primary text-base px-10 py-4"
          >
            Écris-moi ton projet
          </Link>
        </div>
      </section>
    </>
  );
}
