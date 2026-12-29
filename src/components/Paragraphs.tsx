/**
 * Plain text → paragraphs. A blank line starts a new paragraph, and a line
 * starting with "## " becomes a section heading.
 */
export default function Paragraphs({ text }: { text: string }) {
  const out: React.ReactNode[] = [];
  text
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean)
    .forEach((block, i) => {
      const lines = block.split("\n");
      if (lines[0].startsWith("## ")) {
        out.push(<h2 key={`h${i}`}>{lines[0].slice(3).trim()}</h2>);
        const rest = lines.slice(1).join("\n").trim();
        if (rest) out.push(<p key={`p${i}`}>{rest}</p>);
      } else {
        out.push(<p key={`p${i}`}>{block}</p>);
      }
    });
  return <>{out}</>;
}
