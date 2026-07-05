import { NextRequest } from "next/server";

export const runtime = "nodejs";

/**
 * HD photoreal try-on via Replicate's IDM-VTON model.
 * POST creates a prediction, GET polls it — split so we never outlive the
 * serverless timeout. Returns 503 until REPLICATE_API_TOKEN is configured
 * in Netlify env vars; the UI degrades gracefully.
 */

const REPLICATE_BASE = "https://api.replicate.com/v1";
const MODEL_PATH = "cuuupid/idm-vton";

function authHeaders(token: string) {
  return {
    "Authorization": `Bearer ${token}`,
    "Content-Type": "application/json",
  };
}

export async function POST(req: NextRequest) {
  const token = process.env.REPLICATE_API_TOKEN;
  if (!token) {
    return Response.json({ error: "HD rendering isn't configured yet" }, { status: 503 });
  }

  const { personImage, garmentImage, garmentName } = await req.json() as {
    personImage: string;   // data URL or https URL of the user's photo
    garmentImage: string;  // https URL of the garment photo
    garmentName?: string;
  };
  if (!personImage || !garmentImage) {
    return Response.json({ error: "personImage and garmentImage are required" }, { status: 400 });
  }

  const res = await fetch(`${REPLICATE_BASE}/models/${MODEL_PATH}/predictions`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify({
      input: {
        human_img: personImage,
        garm_img: garmentImage,
        garment_des: garmentName ?? "clothing item",
      },
    }),
  });

  if (!res.ok) {
    return Response.json({ error: "Failed to start HD render" }, { status: 502 });
  }
  const prediction = await res.json();
  return Response.json({ id: prediction.id, status: prediction.status });
}

export async function GET(req: NextRequest) {
  const token = process.env.REPLICATE_API_TOKEN;
  if (!token) {
    return Response.json({ error: "HD rendering isn't configured yet" }, { status: 503 });
  }
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return Response.json({ error: "id is required" }, { status: 400 });

  const res = await fetch(`${REPLICATE_BASE}/predictions/${id}`, {
    headers: authHeaders(token),
  });
  if (!res.ok) {
    return Response.json({ error: "Failed to check render status" }, { status: 502 });
  }
  const prediction = await res.json();
  return Response.json({
    status: prediction.status,           // starting | processing | succeeded | failed | canceled
    output: prediction.output ?? null,   // image URL when succeeded
  });
}
