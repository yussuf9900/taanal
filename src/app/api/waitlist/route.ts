import { NextResponse } from "next/server";
import crypto from "node:crypto";

interface WaitlistPayload {
  fullName?: string;
  email?: string;
  role?: "personnel" | "createur" | "business";
  country?: string;
  nicheOrBrand?: string;
  socialUrl?: string;
  acceptedTerms?: boolean;
  marketingOptIn?: boolean;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;
const VALID_ROLES = new Set(["personnel", "createur", "business"]);

// Stockage mémoire léger pour la session runtime (complété par Supabase si configuré)
const recentWaitlist = new Map<
  string,
  {
    code: string;
    fullName: string;
    email: string;
    role: "personnel" | "createur" | "business";
    country: string;
    nicheOrBrand?: string;
    createdAt: string;
  }
>();

export async function POST(request: Request) {
  let body: WaitlistPayload;
  try {
    body = (await request.json()) as WaitlistPayload;
  } catch {
    return NextResponse.json(
      {
        error: "Requête invalide. Merci de réessayer.",
        fields: {},
      },
      { status: 400 }
    );
  }

  const fields: Record<string, string> = {};
  const fullName = (body.fullName || "").trim();
  const email = (body.email || "").trim().toLowerCase();
  const role = body.role;
  const country = (body.country || "Sénégal").trim();
  const nicheOrBrand = (body.nicheOrBrand || "").trim();
  const socialUrl = (body.socialUrl || "").trim();

  if (fullName.length < 2) {
    fields.fullName = "Indique ton prénom ou nom (2 caractères minimum).";
  }
  if (!EMAIL_RE.test(email)) {
    fields.email = "Saisis une adresse e-mail valide (ex. awa@exemple.com).";
  }
  if (!role || !VALID_ROLES.has(role)) {
    fields.role = "Choisis ton profil : Personnel, Créateur ou Marque.";
  }
  if (socialUrl && !/^https?:\/\/.+/i.test(socialUrl)) {
    fields.socialUrl = "Ajoute un lien complet, par exemple https://…";
  }
  if (!body.acceptedTerms) {
    fields.acceptedTerms =
      "Accepte les conditions de pré-inscription pour continuer.";
  }

  if (Object.keys(fields).length > 0) {
    return NextResponse.json(
      {
        error: "Certains champs doivent être corrigés avant l'envoi.",
        fields,
      },
      { status: 422 }
    );
  }

  const existing = recentWaitlist.get(email);
  if (existing) {
    return NextResponse.json(
      {
        ok: true,
        alreadyRegistered: true,
        storageMode: process.env.SUPABASE_URL ? "supabase" : "demo-api",
        pass: existing,
      },
      { status: 200 }
    );
  }

  const hash = crypto
    .createHash("sha256")
    .update(`${email}:${Date.now()}`)
    .digest("hex")
    .slice(0, 6)
    .toUpperCase();

  const pass = {
    code: `TNL-${hash}`,
    fullName,
    email,
    role: role as "personnel" | "createur" | "business",
    country,
    nicheOrBrand: nicheOrBrand || undefined,
    createdAt: new Date().toISOString(),
  };

  recentWaitlist.set(email, pass);

  // Connecteur optionnel Supabase (actif dès que les variables Vercel sont configurées)
  let persistedToSupabase = false;
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (supabaseUrl && supabaseKey) {
    try {
      const res = await fetch(`${supabaseUrl}/rest/v1/waitlist`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
          Prefer: "return=minimal",
        },
        body: JSON.stringify({
          email: pass.email,
          full_name: pass.fullName,
          role: pass.role,
          country: pass.country,
          niche: pass.nicheOrBrand ?? null,
          social_url: socialUrl || null,
          marketing_opt_in: Boolean(body.marketingOptIn),
          referral_code: pass.code,
          created_at: pass.createdAt,
        }),
      });
      persistedToSupabase = res.ok;
    } catch {
      persistedToSupabase = false;
    }
  }

  // Connecteur optionnel Resend (actif dès que RESEND_API_KEY est configuré)
  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey) {
    try {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${resendKey}`,
        },
        body: JSON.stringify({
          from: process.env.WAITLIST_FROM_EMAIL || "Taanal <bonjour@taanal.app>",
          to: [pass.email],
          subject: `Ta pré-inscription Taanal est confirmée (${pass.code})`,
          html: `<p>Bonjour ${pass.fullName},</p><p>Ton Pass Early Adopter Taanal est enregistré sous le code <strong>${pass.code}</strong> (profil : ${pass.role}).</p><p>Ton choix fait émerger.</p>`,
        }),
      });
    } catch {
      // Ne bloque jamais la réponse utilisateur si le relais email est indisponible
    }
  }

  return NextResponse.json(
    {
      ok: true,
      alreadyRegistered: false,
      storageMode: persistedToSupabase ? "supabase" : "demo-api",
      pass,
    },
    { status: 201 }
  );
}
