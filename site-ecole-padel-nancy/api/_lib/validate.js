// Vérification des réponses du formulaire. Le dossier "_lib" n'est pas publié comme fonction.

const PARCOURS = ["competition", "perfectionnement", "ne-sait-pas"];
const CRENEAUX = ["semaine-matin", "semaine-midi", "semaine-soir", "weekend"];
const PRIX = ["moins-10", "10-15", "15-20", "20-25", "plus-25"];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function texte(v, max) {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

// Renvoie { ok: true, data } ou { ok: false, erreur }.
// Seuls les champs prévus sont gardés : tout le reste est ignoré.
export function verifier(brut) {
  if (!brut || typeof brut !== "object") return { ok: false, erreur: "Données illisibles." };

  if (brut.consentement !== true) return { ok: false, erreur: "Le consentement est obligatoire." };

  const email = texte(brut.email, 120).toLowerCase();
  if (!EMAIL.test(email)) return { ok: false, erreur: "Adresse e-mail invalide." };

  const niveau = texte(brut.niveau, 120);
  const club = texte(brut.club, 80);
  if (!niveau || !club) return { ok: false, erreur: "Niveau et club sont obligatoires." };

  if (!PARCOURS.includes(brut.parcours)) return { ok: false, erreur: "Parcours invalide." };
  if (!PRIX.includes(brut.prix)) return { ok: false, erreur: "Fourchette de prix invalide." };

  const creneaux = Array.isArray(brut.creneaux)
    ? brut.creneaux.filter((c) => CRENEAUX.includes(c))
    : [];

  return {
    ok: true,
    data: {
      date: new Date().toISOString(),
      prenom: texte(brut.prenom, 60),
      email,
      niveau,
      classement: texte(brut.classement, 60),
      parcours: brut.parcours,
      club,
      creneaux: [...new Set(creneaux)],
      prix: brut.prix
    }
  };
}

// Évite qu'un tableur interprète une cellule comme une formule.
function cellule(v) {
  let s = String(v ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return '"' + s.replace(/"/g, '""') + '"';
}

export const COLONNES = ["date", "prenom", "email", "niveau", "classement", "parcours", "club", "creneaux", "prix"];

export function enCsv(lignes) {
  const entete = COLONNES.join(",");
  const corps = lignes.map((l) =>
    COLONNES.map((c) => cellule(Array.isArray(l[c]) ? l[c].join(" | ") : l[c])).join(",")
  );
  // BOM pour qu'Excel lise correctement les accents
  return "﻿" + [entete, ...corps].join("\r\n") + "\r\n";
}
