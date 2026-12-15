import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/components/personal/demo";
import { TERMS } from "@/components/personal/legal";
import { LegalPage } from "@/components/personal/legal-page";

export const Route = createFileRoute("/terminos")({
  head: () => pageHead("Términos", "Términos y condiciones de uso de Cada Menudo."),
  component: () => <LegalPage doc={TERMS} />,
});
