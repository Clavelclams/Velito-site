/**
 * Champ piège anti-robot (13/11/2026, sorti dans son fichier le 10/12/2026
 * pour servir aussi au formulaire « proposer un emplacement »).
 * Invisible pour un humain (hors écran, aria-hidden, hors tabulation) ; un
 * robot remplit tous les champs : rempli = robot, l'action remercie sans
 * rien enregistrer.
 */
export default function ChampPiege() {
  return (
    <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
      <label>
        Site web <input type="text" name="site_web" tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
    </div>
  );
}
