import { Mandala } from "@/components/ornament";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <Mandala className="mb-5 h-14 w-14 text-gold" />
      <h1 className="text-4xl">This invitation link isn’t valid</h1>
      <p className="mt-3 max-w-sm text-sm text-ink-mute">Please check the link you received, or ask the couple to send it again.</p>
    </main>
  );
}
