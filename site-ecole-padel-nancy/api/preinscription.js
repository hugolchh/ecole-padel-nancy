// Reçoit une pré-inscription et l'enregistre dans un espace de stockage privé (Vercel Blob).
import { put } from "@vercel/blob";
import { verifier } from "./_lib/validate.js";

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
  });

export default {
  async fetch(request) {
    if (request.method !== "POST") return json({ ok: false, erreur: "Méthode non autorisée." }, 405);

    // Taille limitée : une pré-inscription fait quelques centaines d'octets.
    const taille = Number(request.headers.get("content-length") || 0);
    if (taille > 8000) return json({ ok: false, erreur: "Demande trop grande." }, 413);

    let brut;
    try {
      brut = await request.json();
    } catch {
      return json({ ok: false, erreur: "Données illisibles." }, 400);
    }

    const resultat = verifier(brut);
    if (!resultat.ok) return json({ ok: false, erreur: resultat.erreur }, 400);

    try {
      await put(
        "preinscriptions/" + resultat.data.date.replace(/[:.]/g, "-") + ".json",
        JSON.stringify(resultat.data),
        { access: "private", addRandomSuffix: true, contentType: "application/json" }
      );
    } catch {
      // On ne journalise pas le contenu : ce sont des données personnelles.
      return json({ ok: false, erreur: "Enregistrement impossible pour le moment." }, 500);
    }

    return json({ ok: true });
  }
};
