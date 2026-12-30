import type { ProjectImage } from "@/lib/types";
import Media from "./Media";

/** A block that is only "[image 3]" places the project's third image there. */
const IMAGE_TAG = /^\[\s*image\s+(\d+)\s*\]$/i;

/** Which images (0-based) the text places inline, so the gallery can skip them. */
export function inlineImageIndexes(text: string): Set<number> {
  const used = new Set<number>();
  for (const block of text.split(/\n\s*\n/)) {
    for (const line of block.split("\n")) {
      const m = line.trim().match(IMAGE_TAG);
      if (m) used.add(Number(m[1]) - 1);
    }
  }
  return used;
}

/**
 * Plain text → paragraphs. A blank line starts a new paragraph, a line
 * starting with "## " becomes a section heading ("### " a smaller one), lines starting with "- " become a list, and a line "[image N]"
 * shows the Nth project image right there.
 */
export default function Paragraphs({ text, images = [] }: { text: string; images?: ProjectImage[] }) {
  const out: React.ReactNode[] = [];
  let para: string[] = [];
  let list: string[] = [];
  let k = 0;
  const flushList = () => {
    if (list.length) {
      out.push(
        <ul key={k++}>
          {list.map((item, i) => {
            // "Label: text" shows the short label in bold.
            const m = item.match(/^([^:]{1,32}):\s+(.+)$/);
            return <li key={i}>{m ? <><strong>{m[1]}:</strong> {m[2]}</> : item}</li>;
          })}
        </ul>,
      );
    }
    list = [];
  };
  const flush = () => {
    const t = para.join("\n").trim();
    if (t) out.push(<p key={k++}>{t}</p>);
    para = [];
    flushList();
  };

  for (const block of text.split(/\n\s*\n/)) {
    for (const raw of block.split("\n")) {
      const line = raw.trim();
      const img = line.match(IMAGE_TAG);
      if (line.startsWith("### ")) {
        flush();
        out.push(<h3 key={k++}>{line.slice(4).trim()}</h3>);
      } else if (line.startsWith("## ")) {
        flush();
        out.push(<h2 key={k++}>{line.slice(3).trim()}</h2>);
      } else if (img) {
        flush();
        const im = images[Number(img[1]) - 1];
        if (im) {
          out.push(
            <figure key={k++} className="inline-figure">
              <Media src={im.url} alt={im.caption || ""} />
              {im.caption && <figcaption>{im.caption}</figcaption>}
            </figure>,
          );
        }
      } else if (/^[-•]\s+/.test(line)) {
        const t = para.join("\n").trim();
        if (t) out.push(<p key={k++}>{t}</p>);
        para = [];
        list.push(line.replace(/^[-•]\s+/, ""));
      } else {
        flushList();
        para.push(raw);
      }
    }
    flush();
  }
  return <>{out}</>;
}
