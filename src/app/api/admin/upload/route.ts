import { NextResponse } from "next/server";
import crypto from "crypto";

export const runtime = "nodejs";

export async function POST() {
  try {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (!cloudName || !apiKey || !apiSecret) {
      return NextResponse.json(
        { error: `.env.local дутуу байна: cloud=${!!cloudName}, key=${!!apiKey}, secret=${!!apiSecret}` },
        { status: 500 }
      );
    }

    const timestamp = Math.round(Date.now() / 1000);
    const folder = "archers";
    const transformation = "c_fill,g_auto,w_600,h_600,q_80";

    // Параметрүүдийг цагаан толгойн дарааллаар, дараа нь api_secret залгаад SHA-1
    const toSign = `folder=${folder}&timestamp=${timestamp}&transformation=${transformation}`;
    const signature = crypto.createHash("sha1").update(toSign + apiSecret).digest("hex");

    return NextResponse.json({ signature, timestamp, folder, transformation, apiKey, cloudName });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Upload route алдаа" },
      { status: 500 }
    );
  }
}