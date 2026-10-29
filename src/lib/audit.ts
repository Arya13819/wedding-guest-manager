import { prisma } from "./db";

export async function audit(actor: { id: string; name: string }, action: string, targetId: string | null, detail = "") {
  await prisma.auditLog.create({ data: { actorId: actor.id, actorName: actor.name, targetId, action, detail } });
}
