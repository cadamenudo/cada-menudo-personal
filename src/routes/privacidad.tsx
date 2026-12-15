import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/components/personal/demo";
import { PRIVACY } from "@/components/personal/legal";
import { LegalPage } from "@/components/personal/legal-page";

export const Route = createFileRoute("/privacidad")({
  head: () => pageHead("Privacidad", "Política de privacidad de Cada Menudo: qué datos se recopilan y cómo se usan."),
  component: () => <LegalPage doc={PRIVACY} />,
});
