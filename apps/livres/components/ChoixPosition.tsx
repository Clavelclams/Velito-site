/**
 * Placer une boîte sur la carte, côté bénévole (lot V1.1, 08/12/2026).
 * Remplace la saisie à la main de la latitude et de la longitude.
 *
 * Deux façons, au choix :
 *  - cliquer (ou toucher) l'emplacement sur la carte ;
 *  - « Je suis devant la boîte » : la position du téléphone.
 * Les deux remplissent les champs lat / lng du formulaire. Ces champs restent
 * visibles et modifiables : si la carte ne charge pas, on peut encore taper
 * les nombres. Le serveur vérifie de toute façon que le point est dans la
 * zone de la ville (actions.ts + trigger en base).
 *
 * Ici la position du bénévole SERT : elle devient l'emplacement public de la
 * boîte. C'est voulu et dit à côté du bouton. Pour les habitants (« la plus
 * proche de moi »), la position ne quitte jamais le téléphone.
 */
"use client";

import { useEffect, useRef, useState } from "react";
import type * as L from "leaflet";
import { dansZone, type ZoneVille } from "@/lib/livres/regles";

const champ = "w-full rounded-lg border border-livre-trait bg-white px-3 py-2";

export default function ChoixPosition({
  zone,
  centre,
  zoom,
  nomVille,
  latInitiale,
  lngInitiale,
}: {
  zone: ZoneVille;
  centre: [number, number];
  zoom: number;
  nomVille: string;
  latInitiale?: number;
  lngInitiale?: number;
}) {
  const conteneur = useRef<HTMLDivElement>(null);
  const carte = useRef<L.Map | null>(null);
  const marqueur = useRef<L.Marker | null>(null);
  const [lat, setLat] = useState(latInitiale !== undefined ? String(latInitiale) : "");
  const [lng, setLng] = useState(lngInitiale !== undefined ? String(lngInitiale) : "");
  const [message, setMessage] = useState<string | null>(null);

  // Place (ou déplace) le marqueur et remplit les champs. 6 décimales :
  // environ 10 cm, largement assez pour une boîte.
  const placer = useRef<(la: number, ln: number) => void>(() => {});
  placer.current = (la, ln) => {
    if (!dansZone(la, ln, zone)) {
      setMessage(`Ce point est hors de ${nomVille}.`);
      return;
    }
    setMessage(null);
    setLat(la.toFixed(6));
    setLng(ln.toFixed(6));
    if (marqueur.current) marqueur.current.setLatLng([la, ln]);
    carte.current?.panTo([la, ln]);
  };

  useEffect(() => {
    if (!conteneur.current || carte.current) return;
    let annule = false;
    (async () => {
      const Lf = await import("leaflet");
      await import("leaflet/dist/leaflet.css");
      if (annule || !conteneur.current) return;
      const depart: [number, number] =
        latInitiale !== undefined && lngInitiale !== undefined ? [latInitiale, lngInitiale] : centre;
      const m = Lf.map(conteneur.current, { center: depart, zoom: latInitiale !== undefined ? 17 : zoom });
      Lf.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">les contributeurs OpenStreetMap</a>',
      }).addTo(m);
      const icone = Lf.divIcon({
        className: "",
        html: '<div style="background:#1F6B4A;width:22px;height:22px;border-radius:6px;border:3px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.4)"></div>',
        iconSize: [22, 22],
        iconAnchor: [11, 11],
      });
      marqueur.current = Lf.marker(depart, { icon: icone, draggable: true, opacity: latInitiale !== undefined ? 1 : 0 }).addTo(m);
      marqueur.current.on("dragend", () => {
        const p = marqueur.current!.getLatLng();
        placer.current(p.lat, p.lng);
      });
      m.on("click", (e: L.LeafletMouseEvent) => {
        marqueur.current?.setOpacity(1);
        placer.current(e.latlng.lat, e.latlng.lng);
      });
      carte.current = m;
    })();
    return () => {
      annule = true;
      carte.current?.remove();
      carte.current = null;
      marqueur.current = null;
    };
    // Carte créée une seule fois : les props de départ ne changent pas.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function jeSuisDevant() {
    if (!("geolocation" in navigator)) {
      setMessage("Ce navigateur ne donne pas la position.");
      return;
    }
    setMessage("Recherche de ta position…");
    navigator.geolocation.getCurrentPosition(
      (p) => {
        marqueur.current?.setOpacity(1);
        carte.current?.setZoom(18);
        placer.current(p.coords.latitude, p.coords.longitude);
        if (p.coords.accuracy > 50) {
          setMessage(`Position approximative (à ${Math.round(p.coords.accuracy)} m près) : ajuste en déplaçant le carré vert.`);
        }
      },
      () => setMessage("Position refusée ou introuvable : clique sur la carte."),
      { enableHighAccuracy: true, timeout: 15_000, maximumAge: 0 }
    );
  }

  return (
    <div className="grid gap-2 sm:col-span-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-semibold">Emplacement *</span>
        <button
          type="button"
          onClick={jeSuisDevant}
          className="min-h-[44px] rounded-lg border-2 border-livre-vert px-3 py-2 text-sm font-semibold text-livre-vert"
        >
          Je suis devant la boîte
        </button>
      </div>
      <div
        ref={conteneur}
        className="h-72 w-full overflow-hidden rounded-xl border border-livre-trait"
        role="region"
        aria-label="Carte : clique sur l'emplacement de la boîte"
      />
      <p className="text-xs text-livre-doux">
        Clique sur l&apos;emplacement, ou déplace le carré vert. « Je suis devant la boîte » utilise
        la position de ton téléphone : elle devient l&apos;emplacement public de la boîte.
      </p>
      {message && <p role="status" className="text-sm font-semibold text-livre-abimee">{message}</p>}
      <div className="grid grid-cols-2 gap-3">
        <label className="grid gap-1">
          <span className="text-xs text-livre-doux">Latitude</span>
          <input name="lat" required inputMode="decimal" value={lat} onChange={(e) => setLat(e.target.value)} className={champ} />
        </label>
        <label className="grid gap-1">
          <span className="text-xs text-livre-doux">Longitude</span>
          <input name="lng" required inputMode="decimal" value={lng} onChange={(e) => setLng(e.target.value)} className={champ} />
        </label>
      </div>
    </div>
  );
}
