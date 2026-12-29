"use client";

import { useRef, useState, type ReactNode } from "react";

export const uid = () => crypto.randomUUID();

export function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export function Section({ title, hint, children, actions }: { title: string; hint?: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <section className="section">
      <div className="section-head">
        <div>
          <h2>{title}</h2>
          {hint && <p className="muted">{hint}</p>}
        </div>
        {actions}
      </div>
      <div className="section-body">{children}</div>
    </section>
  );
}

type TextProps = {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  placeholder?: string;
  type?: string;
};

export function Text({ label, value, onChange, hint, placeholder, type = "text" }: TextProps) {
  return (
    <label className="field">
      <span>{label}</span>
      <input type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      {hint && <small>{hint}</small>}
    </label>
  );
}

export function Area({ label, value, onChange, hint, placeholder, rows = 5 }: TextProps & { rows?: number }) {
  return (
    <label className="field">
      <span>{label}</span>
      <textarea rows={rows} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      {hint && <small>{hint}</small>}
    </label>
  );
}

export function Toggle({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <label className="toggle">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="toggle-track" aria-hidden />
      <span>
        {label}
        {hint && <small className="muted"> — {hint}</small>}
      </span>
    </label>
  );
}

export function move<T>(list: T[], i: number, dir: -1 | 1): T[] {
  const j = i + dir;
  if (j < 0 || j >= list.length) return list;
  const next = list.slice();
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

export function RowActions({ onUp, onDown, onRemove }: { onUp?: () => void; onDown?: () => void; onRemove?: () => void }) {
  return (
    <div className="row-actions">
      {onUp && <button type="button" className="icon-btn" onClick={onUp} aria-label="Move up">↑</button>}
      {onDown && <button type="button" className="icon-btn" onClick={onDown} aria-label="Move down">↓</button>}
      {onRemove && (
        <button type="button" className="icon-btn danger" onClick={onRemove} aria-label="Remove">✕</button>
      )}
    </div>
  );
}

/** Uploads one or more images and returns their URLs. */
const MAX_SIDE = 3200; // px; plenty for a full-screen view on a retina display
const SHRINK_OVER = 4 * 1024 * 1024; // only touch images bigger than 4 MB

/**
 * Big photos and boards straight from Figma or a phone can be 20+ MB. Before
 * uploading, scale them down to MAX_SIDE and re-encode as high-quality WebP
 * (which keeps transparency). Small images and GIFs are sent as they are.
 */
async function shrinkImage(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.type === "image/gif" || file.size <= SHRINK_OVER) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const w = Math.round(bitmap.width * scale);
    const h = Math.round(bitmap.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, w, h);
    bitmap.close();
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", 0.9));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".webp", { type: "image/webp" });
  } catch {
    return file;
  }
}

export function UploadButton({
  onUploaded,
  multiple,
  label = "Upload image",
  accept = "image/jpeg,image/png,image/webp,image/gif,image/avif",
}: {
  onUploaded: (urls: string[]) => void;
  multiple?: boolean;
  label?: string;
  accept?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setError("");
    const form = new FormData();
    try {
      for (const f of Array.from(files)) form.append("file", await shrinkImage(f));
      const res = await fetch("/api/admin/upload", { method: "POST", body: form });
      const data = await res.json().catch(() => ({ error: `Upload failed (${res.status}). Try fewer or smaller files.` }));
      if (!res.ok) throw new Error(data.error || "Upload failed.");
      onUploaded(data.urls);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <span className="upload">
      <button type="button" className="btn" onClick={() => input.current?.click()} disabled={busy}>
        {busy ? "Uploading…" : label}
      </button>
      <input
        ref={input}
        type="file"
        accept={accept}
        multiple={multiple}
        hidden
        onChange={(e) => upload(e.target.files)}
      />
      {error && <span className="error">{error}</span>}
    </span>
  );
}

/** Editable list of {label, url} links. */
export function LinksEditor({
  links,
  onChange,
}: {
  links: { label: string; url: string }[];
  onChange: (links: { label: string; url: string }[]) => void;
}) {
  return (
    <div className="stack">
      {links.map((l, i) => (
        <div key={i} className="row">
          <input className="input w-md" placeholder="Label (e.g. LinkedIn)" value={l.label} onChange={(e) => onChange(links.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} />
          <input className="input grow" placeholder="https://…" value={l.url} onChange={(e) => onChange(links.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)))} />
          <RowActions
            onUp={i > 0 ? () => onChange(move(links, i, -1)) : undefined}
            onDown={i < links.length - 1 ? () => onChange(move(links, i, 1)) : undefined}
            onRemove={() => onChange(links.filter((_, j) => j !== i))}
          />
        </div>
      ))}
      <div>
        <button type="button" className="btn" onClick={() => onChange([...links, { label: "", url: "" }])}>+ Add link</button>
      </div>
    </div>
  );
}
