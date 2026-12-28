/**
 * Footer VENA — coordonnées, mention légale, liens vers Hub + VEA.
 *
 * Reste sobre, sans surcharge visuelle. Logo VENA + slogan + 3 colonnes.
 * "use client" uniquement pour pouvoir se masquer sur la page /lien
 * (linktree autonome).
 */
"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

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

export default function Footer() {
  const pathname = usePathname();
  if (pathname?.startsWith("/lien")) return null;

  return (
    <footer className="bg-vena-kaki text-vena-cream mt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-3 mb-3">
              <Image
                src="/images/vena-symbole-blanc.svg"
                alt="VENA"
                width={40}
                height={40}
                className="w-10 h-10"
              />
              <div>
                <p className="font-display font-black text-lg leading-tight">
                  VENA
                </p>
                <p className="text-[10px] uppercase tracking-widest opacity-80">
                  Velito Expertise Numérique Amiens
                </p>
              </div>
            </div>
            <p className="text-sm leading-relaxed opacity-90 max-w-md">
              {/* [28/12/2026] Texte de plaquette remplacé, passage au « je ». */}
              Sites web, applications, vidéo, location de matériel et
              formation. Je travaille à Amiens, avec les structures et les
              entreprises des Hauts-de-France.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <p className="text-xs font-black uppercase tracking-widest mb-3 opacity-90">
              Navigation
            </p>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/" className="opacity-80 hover:opacity-100 hover:underline">
                  Accueil
                </Link>
              </li>
              <li>
                <Link
                  href="/offres"
                  className="opacity-80 hover:opacity-100 hover:underline"
                >
                  Offres
                </Link>
              </li>
              <li>
                <Link
                  href="/realisations"
                  className="opacity-80 hover:opacity-100 hover:underline"
                >
                  Réalisations
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="opacity-80 hover:opacity-100 hover:underline"
                >
                  Contact
                </Link>
              </li>
              <li>
                <Link
                  href="/mentions-legales"
                  className="opacity-80 hover:opacity-100 hover:underline"
                >
                  Mentions légales
                </Link>
              </li>
            </ul>
          </div>

          {/* Écosystème Velito + Réseaux sociaux */}
          <div>
            <p className="text-xs font-black uppercase tracking-widest mb-3 opacity-90">
              Écosystème Velito
            </p>
            <ul className="space-y-2 text-sm mb-5">
              <li>
                <a
                  href={HUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="opacity-80 hover:opacity-100 hover:underline"
                >
                  Hub Velito
                </a>
              </li>
              <li>
                <a
                  href={VEA_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="opacity-80 hover:opacity-100 hover:underline"
                >
                  Velito Esport Amiens
                </a>
              </li>
              {/* [11/11/2026] Venaball : plateforme basket (app joueuse + app
                  staff) développée par VENA. Domaine propre, pas de sous-domaine
                  velito.fr, donc URL fixe. */}
              <li>
                <a
                  href="https://venaball.fr"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="opacity-80 hover:opacity-100 hover:underline"
                >
                  Venaball
                </a>
              </li>
            </ul>

            <p className="text-xs font-black uppercase tracking-widest mb-3 opacity-90">
              Suivre VENA
            </p>
            <ul className="space-y-2 text-sm">
              {/*
                LinkedIn = profil perso de Clavel pour l'instant (pas encore de
                page entreprise VENA). À switcher sur la page entreprise quand
                elle sera créée.
              */}
              <li>
                <a
                  href="https://www.linkedin.com/in/ndema-moussa/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="opacity-80 hover:opacity-100 hover:underline"
                >
                  LinkedIn
                </a>
              </li>
              {/* Instagram VENA agence (@vena.amiensnumerique). */}
              <li>
                <a
                  href="https://www.instagram.com/vena.amiensnumerique/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="opacity-80 hover:opacity-100 hover:underline"
                >
                  Instagram
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-vena-cream/15 mt-10 pt-6 text-xs opacity-70 flex flex-col sm:flex-row gap-2 sm:gap-4 justify-between">
          <p>
            © {new Date().getFullYear()} Velito Expertise Numérique Amiens ·
            SASU au capital de 500€
          </p>
          <p>Amiens · Hauts-de-France · France</p>
        </div>
      </div>
    </footer>
  );
}
