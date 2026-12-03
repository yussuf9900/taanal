import { NextResponse } from "next/server";
import crypto from "node:crypto";

interface VoteBody {
  creatorId?: string;
  currentBalance?: number;
}

const COOLDOWN_MS = 168 * 60 * 60 * 1000; // 168 heures (règle PRD F05)

const idempotencyStore = new Map<
  string,
  {
    creatorId: string;
    response: {
      voteId: string;
      creatorId: string;
      remaining: number;
      nextAllowedAt: string;
      analyticsPending: boolean;
      recordedAt: string;
    };
  }
>();

export async function POST(request: Request) {
  const idempotencyKey = request.headers.get("Idempotency-Key")?.trim();
  if (!idempotencyKey || idempotencyKey.length < 8) {
    return NextResponse.json(
      {
        code: "IDEMPOTENCY_KEY_REQUIRED",
        error: "Clé d'idempotence manquante pour sécuriser la transaction.",
      },
      { status: 422 }
    );
  }

  let body: VoteBody;
  try {
    body = (await request.json()) as VoteBody;
  } catch {
    return NextResponse.json(
      { code: "INVALID_BODY", error: "Corps de requête invalide." },
      { status: 400 }
    );
  }

  const creatorId = (body.creatorId || "").trim();
  if (!creatorId) {
    return NextResponse.json(
      { code: "CREATOR_REQUIRED", error: "Créateur cible requis." },
      { status: 422 }
    );
  }

  const existing = idempotencyStore.get(idempotencyKey);
  if (existing) {
    if (existing.creatorId !== creatorId) {
      return NextResponse.json(
        {
          code: "IDEMPOTENCY_CONFLICT",
          error:
            "Cette clé d'idempotence a déjà été utilisée pour un autre créateur.",
        },
        { status: 409 }
      );
    }
    return NextResponse.json(existing.response, { status: 200 });
  }

  const currentBalance =
    typeof body.currentBalance === "number" ? body.currentBalance : 74;
  if (currentBalance <= 0) {
    return NextResponse.json(
      {
        code: "QUOTA_EXHAUSTED",
        error:
          "Solde mensuel épuisé (0 / 100 votes). Prochaine attribution au début du prochain cycle.",
      },
      { status: 409 }
    );
  }

  const now = Date.now();
  const response = {
    voteId: `vt_${crypto.randomBytes(6).toString("hex")}`,
    creatorId,
    remaining: Math.max(0, currentBalance - 1),
    nextAllowedAt: new Date(now + COOLDOWN_MS).toISOString(),
    analyticsPending: true,
    recordedAt: new Date(now).toISOString(),
  };

  idempotencyStore.set(idempotencyKey, { creatorId, response });

  return NextResponse.json(response, { status: 201 });
}
