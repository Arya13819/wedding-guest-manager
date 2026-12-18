import { redirect } from "next/navigation";
import { PageHeader } from "@/components/ui";
import { requireWedding } from "@/lib/auth";
import { brandingVisible, logoUrl, showsBrandingPage } from "@/lib/branding";
import { prisma } from "@/lib/db";
import { agencyPaid, PLAN_LABEL } from "@/lib/plans";
import { BrandingClient } from "./branding-client";

export const metadata = { title: "Branding" };

export default async function BrandingPage() {
  const { user, wedding, weddings } = await requireWedding();
  if (!showsBrandingPage(user.accountType, weddings.map((w) => w.plan))) redirect("/dashboard");

  const [brand, guest] = await Promise.all([
    prisma.user.findUniqueOrThrow({ where: { id: user.id }, select: { brandName: true, brandTagline: true, brandPhone: true, brandWebsite: true, brandLogoAt: true } }),
    prisma.guest.findFirst({ where: { weddingId: wedding.id }, orderBy: [{ isDemo: "asc" }, { createdAt: "asc" }], select: { token: true } }),
  ]);
  const why = wedding.plan !== "AGENCY"
    ? `This wedding is on the ${PLAN_LABEL[wedding.plan]} plan. Branding shows only on Agency weddings.`
    : agencyPaid(user.agencyUntil) === false
      ? "Your Agency subscription has ended, so branding is hidden until you renew."
      : null;

  return (
    <>
      <PageHeader eyebrow="White-label" title="Your branding" subtitle="Put your name and logo on your clients’ invitations, so every guest knows who planned the celebration." />
      <BrandingClient
        initial={{ brandName: brand.brandName, brandTagline: brand.brandTagline, brandPhone: brand.brandPhone, brandWebsite: brand.brandWebsite, logo: logoUrl(user.id, brand.brandLogoAt) }}
        wedding={{ label: `${wedding.partnerOne} & ${wedding.partnerTwo}`, showBranding: wedding.showBranding, visible: brandingVisible(wedding, { agencyUntil: user.agencyUntil, brandName: brand.brandName }) }}
        blocked={why}
        previewUrl={guest ? `/i/${guest.token}?preview=1` : null}
      />
    </>
  );
}
