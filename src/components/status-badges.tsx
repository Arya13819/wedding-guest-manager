import type { FoodPreference, InvitationStatus, RsvpStatus } from "@prisma/client";
import { Leaf, Drumstick } from "lucide-react";
import { Badge } from "./ui";
import { FOOD_LABEL, INVITE_LABEL, RSVP_LABEL } from "@/lib/labels";

export const RsvpBadge = ({ status }: { status: RsvpStatus }) => (
  <Badge tone={status === "CONFIRMED" ? "green" : status === "DECLINED" ? "red" : "amber"}>{RSVP_LABEL[status]}</Badge>
);
export const InviteBadge = ({ status }: { status: InvitationStatus }) => (
  <Badge tone={status === "VIEWED" ? "blue" : status === "SENT" ? "gold" : "neutral"}>{INVITE_LABEL[status]}</Badge>
);
export const FoodTag = ({ food }: { food: FoodPreference | null }) =>
  food ? (
    <span className="inline-flex items-center gap-1.5 text-sm">
      {food === "VEGETARIAN" ? <Leaf className="h-3.5 w-3.5 text-emerald-700" /> : <Drumstick className="h-3.5 w-3.5 text-red-700" />}
      {FOOD_LABEL[food]}
    </span>
  ) : <span className="text-ink-mute">—</span>;
