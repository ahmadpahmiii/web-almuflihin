import { revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import { parseBody } from "next-sanity/webhook";
import {
  getRevalidationTags,
  parseRevalidatePayload,
  SANITY_SIGNATURE_HEADER,
  verifySanitySignature,
} from "@/sanity/revalidate";
import { getServerSanityEnv } from "@/shared/config/env";

export async function POST(request: NextRequest) {
  const { SANITY_REVALIDATE_SECRET } = getServerSanityEnv();
  if (!SANITY_REVALIDATE_SECRET) {
    return NextResponse.json(
      {
        revalidated: false,
        message: "SANITY_REVALIDATE_SECRET belum dikonfigurasi.",
      },
      { status: 503 },
    );
  }

  const signature = request.headers.get(SANITY_SIGNATURE_HEADER);
  if (!signature) {
    return NextResponse.json(
      {
        revalidated: false,
        message: "Header tanda tangan webhook tidak ditemukan.",
      },
      { status: 401 },
    );
  }

  const fallbackRequest = request.clone();
  let body: unknown = null;
  let isValidSignature: boolean | null = null;

  try {
    const parsed = await parseBody<unknown>(
      request,
      SANITY_REVALIDATE_SECRET,
      false,
    );
    body = parsed.body;
    isValidSignature = parsed.isValidSignature;
  } catch {
    const rawBody = await fallbackRequest.text();
    if (!verifySanitySignature(rawBody, signature, SANITY_REVALIDATE_SECRET)) {
      return NextResponse.json(
        {
          revalidated: false,
          message: "Tanda tangan HMAC webhook tidak valid.",
        },
        { status: 401 },
      );
    }
    return NextResponse.json(
      {
        revalidated: false,
        message: "Payload JSON webhook tidak valid.",
      },
      { status: 400 },
    );
  }

  if (isValidSignature !== true) {
    return NextResponse.json(
      {
        revalidated: false,
        message: "Tanda tangan HMAC webhook tidak valid.",
      },
      { status: 401 },
    );
  }

  const validated = parseRevalidatePayload(body);
  if (!validated.success) {
    return NextResponse.json(
      {
        revalidated: false,
        message: "Payload webhook Sanity tidak valid.",
        issues: validated.error.issues.map((issue) => issue.message),
      },
      { status: 400 },
    );
  }

  const tags = getRevalidationTags(validated.data);
  for (const tag of tags) {
    revalidateTag(tag, "max");
  }

  return NextResponse.json(
    {
      revalidated: true,
      tags,
      now: Date.now(),
    },
    { status: 200 },
  );
}
