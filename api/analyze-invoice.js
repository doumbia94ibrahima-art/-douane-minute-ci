// Vercel serverless endpoint: invoice extraction with the OpenAI Responses API.
export const config = { api: { bodyParser: { sizeLimit: "12mb" } } };

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Méthode non autorisée." });
  if (!process.env.INVOICE_ACCESS_CODE) {
    return res.status(503).json({ error: "Le test est verrouillé : le responsable doit configurer INVOICE_ACCESS_CODE dans Vercel." });
  }
  if (req.headers["x-invoice-access-code"] !== process.env.INVOICE_ACCESS_CODE) {
    return res.status(401).json({ error: "Code d’accès incorrect." });
  }
  if (!process.env.OPENAI_API_KEY) {
    return res.status(503).json({ error: "Le service IA n’est pas encore configuré. La clé API doit être ajoutée dans les variables d’environnement Vercel sous OPENAI_API_KEY." });
  }
  try {
    const { filename, mimeType, dataUrl } = req.body || {};
    if (typeof dataUrl !== "string" || !dataUrl.startsWith("data:") || !dataUrl.includes(";base64,")) {
      return res.status(400).json({ error: "Fichier manquant ou invalide." });
    }
    const allowed = ["application/pdf", "image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(mimeType)) return res.status(415).json({ error: "Format non pris en charge." });
    const base64 = dataUrl.split(";base64,")[1] || "";
    if (base64.length > 11_200_000) return res.status(413).json({ error: "Fichier trop volumineux (8 Mo maximum)." });

    const instructions = `Tu es un assistant d'extraction documentaire pour la préparation de dossiers douaniers en Côte d'Ivoire.
Lis la facture commerciale jointe et renvoie UNIQUEMENT un objet JSON valide, sans Markdown, avec exactement cette structure :
{
 "supplier": "nom/adresse du fournisseur ou chaîne vide",
 "importer": "nom/adresse de l'acheteur/importateur ou chaîne vide",
 "invoice_number": "numéro ou chaîne vide",
 "invoice_date": "date au format YYYY-MM-DD ou chaîne vide",
 "shipping_country": "pays d'expédition si clairement indiqué, sinon chaîne vide",
 "incoterm": "code Incoterm et lieu si indiqué, sinon chaîne vide",
 "currency": "code devise ISO 4217 si identifié, sinon chaîne vide",
 "freight_amount": null,
 "insurance_amount": null,
 "items": [
  {"description":"description fidèle de l'article","quantity":null,"unit_value":null,"total_value":null,"origin_country":"pays d'origine explicitement indiqué ou chaîne vide","hs_code_suggestion":""}
 ]
}
Règles : nombres décimaux sans séparateur de milliers; null si absent ou illisible. Ne déduis jamais un pays d'origine à partir du pays d'expédition. N'invente aucune donnée. N'invente aucun code HS : laisse hs_code_suggestion vide pour cette première lecture. Si plusieurs articles figurent sur la facture, crée une ligne par article. Si une valeur est ambiguë, laisse-la vide/null. Le fret et l'assurance ne doivent être renseignés que s'ils apparaissent explicitement sur la facture.`;
    const content = [{ type: "input_text", text: instructions }];
    if (mimeType === "application/pdf") {
      content.push({ type: "input_file", filename: String(filename || "facture.pdf").slice(0, 120), file_data: dataUrl });
    } else {
      content.push({ type: "input_image", image_url: dataUrl, detail: "high" });
    }
    const upstream = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4.1",
        input: [{ role: "user", content }],
        text: { format: { type: "json_object" } },
        max_output_tokens: 5000
      })
    });
    const payload = await upstream.json();
    if (!upstream.ok) {
      console.error("OpenAI invoice analysis error:", payload);
      return res.status(502).json({ error: "Le service d’analyse a refusé la demande. Vérifie la configuration API et réessaie." });
    }
    const output = payload.output_text || (payload.output || []).flatMap(x => x.content || []).find(x => x.type === "output_text")?.text;
    if (!output) return res.status(502).json({ error: "Aucun résultat lisible n’a été retourné." });
    let data;
    try { data = JSON.parse(output); } catch { return res.status(502).json({ error: "La réponse d’analyse n’est pas au format attendu." }); }
    return res.status(200).json({ data });
  } catch (error) {
    console.error("Invoice analysis failed:", error);
    return res.status(500).json({ error: "Erreur interne pendant l’analyse du document." });
  }
}
