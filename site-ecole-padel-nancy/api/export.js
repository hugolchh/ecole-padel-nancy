// Export des pré-inscriptions en CSV. Protégé par un mot de passe (variable EXPORT_KEY).
import { list, get } from "@vercel/blob";
import { createHash, timingSafeEqual } from "node:crypto";
import { enCsv } from "./_lib/validate.js";

const empreinte = (s) => createHash("sha256").update(String(s)).digest();

function autorise(request) {
  const attendu = process.env.EXPORT_KEY;
  if (!attendu) return false;
  const recu = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  return timingSafeEqual(empreinte(recu), empreinte(attendu));
}

export default {
  async fetch(request) {
    if (request.method !== "GET") return new Response("Méthode non autorisée.", { status: 405 });
    if (!autorise(request)) {
      return new Response("Accès refusé.", { status: 401, headers: { "Cache-Control": "no-store" } });
    }

    // Liste de tous les enregistrements (par pages).
    const chemins = [];
    let curseur;
    do {
      const page = await list({ prefix: "preinscriptions/", limit: 1000, cursor: curseur });
      for (const b of page.blobs) chemins.push(b.pathname);
      curseur = page.hasMore ? page.cursor : undefined;
    } while (curseur);

    // Lecture par groupes de 10 pour rester léger.
    const lignes = [];
    for (let i = 0; i < chemins.length; i += 10) {
      const groupe = await Promise.all(
        chemins.slice(i, i + 10).map(async (p) => {
          const r = await get(p, { access: "private" });
          if (!r || !r.stream) return null;
          try {
            return JSON.parse(await new Response(r.stream).text());
          } catch {
            return null;
          }
        })
      );
      for (const l of groupe) if (l) lignes.push(l);
    }
    lignes.sort((a, b) => String(a.date).localeCompare(String(b.date)));

    return new Response(enCsv(lignes), {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="preinscriptions.csv"',
        "Cache-Control": "no-store",
        "X-Nombre": String(lignes.length)
      }
    });
  }
};
