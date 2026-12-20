"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { Content } from "@/lib/types";

type Ctx = {
  content: Content | null;
  /** Apply a change to the draft (not saved until save()). */
  update: (fn: (draft: Content) => Content) => void;
  save: () => Promise<boolean>;
  dirty: boolean;
  saving: boolean;
  error: string;
  savedAt: string | null;
};

const ContentCtx = createContext<Ctx | null>(null);

export function useContent() {
  const ctx = useContext(ContentCtx);
  if (!ctx) throw new Error("useContent must be used inside ContentProvider");
  return ctx;
}

export function ContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<Content | null>(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const latest = useRef<Content | null>(null);
  const router = useRouter();

  useEffect(() => {
    fetch("/api/admin/content")
      .then(async (r) => {
        if (r.status === 401) {
          router.replace("/admin/login");
          return;
        }
        const data = (await r.json()) as Content;
        latest.current = data;
        setContent(data);
      })
      .catch(() => setError("Couldn't load content."));
  }, [router]);

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  const update = useCallback((fn: (draft: Content) => Content) => {
    setContent((prev) => {
      if (!prev) return prev;
      const next = fn(structuredClone(prev));
      latest.current = next;
      return next;
    });
    setDirty(true);
  }, []);

  const save = useCallback(async () => {
    if (!latest.current) return false;
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(latest.current),
      });
      if (res.status === 401) {
        setError("Your session expired. Sign in again (your changes are kept in this tab).");
        return false;
      }
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "Save failed.");
      const saved = (await res.json()) as Content;
      latest.current = saved;
      setContent(saved);
      setDirty(false);
      setSavedAt(saved.updatedAt);
      return true;
    } catch (err) {
      setError((err as Error).message);
      return false;
    } finally {
      setSaving(false);
    }
  }, []);

  // Cmd/Ctrl+S saves.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "s") {
        e.preventDefault();
        save();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [save]);

  return (
    <ContentCtx.Provider value={{ content, update, save, dirty, saving, error, savedAt }}>
      {children}
    </ContentCtx.Provider>
  );
}
