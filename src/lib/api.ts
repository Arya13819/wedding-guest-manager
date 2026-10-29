import { NextResponse } from "next/server";
import { z } from "zod";
import { zodMessage } from "./validators";

export async function parseBody<T extends z.ZodType>(req: Request, schema: T) {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return { error: NextResponse.json({ error: "Invalid request body." }, { status: 400 }) } as const;
  }
  const parsed = schema.safeParse(json);
  if (!parsed.success) return { error: NextResponse.json(zodMessage(parsed.error), { status: 422 }) } as const;
  return { data: parsed.data as z.output<T> } as const;
}

export const serverError = (e: unknown) => {
  console.error(e);
  return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
};
