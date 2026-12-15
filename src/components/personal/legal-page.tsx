import { PageHeading } from "@/components/personal/shell";
import { lineKind, type LegalDoc } from "@/components/personal/legal";

export function LegalPage({ doc }: { doc: LegalDoc }) {
  return (
    <>
      <PageHeading
        eyebrow="LEGAL"
        title={doc.title}
        description={doc.lines.slice(0, 2).join(" · ")}
      />
      <article className="panel legal-doc">
        {doc.lines.slice(2).map((line, i) => {
          const kind = lineKind(line);
          if (kind === "section") return <h2 key={i}>{line}</h2>;
          if (kind === "subsection") return <h3 key={i}>{line}</h3>;
          return <p key={i}>{line}</p>;
        })}
      </article>
    </>
  );
}
