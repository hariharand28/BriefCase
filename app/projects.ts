import { useEffect, useRef, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { Project, questions } from "./review";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const token = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const db = url && token ? createClient(url, token) : null;

export async function googleEnabled() {
  if (!url || !token) return false;
  try {
    const response = await fetch(new URL("/auth/v1/settings", url), {
      headers: { apikey: token },
      signal: AbortSignal.timeout(5000),
    });
    return response.ok && (await response.json()).external?.google === true;
  } catch {
    return false;
  }
}

export function toRow(p: Project, user_id: string) {
  const count = p.confirmed.length + p.unclear.length + p.missing.length;
  return {
    id: p.id,
    user_id,
    title: p.title,
    original_request: p.source,
    confirmed: p.confirmed,
    unclear: p.unclear,
    missing: p.missing,
    deliverables: p.tasks,
    questions: questions(p),
    completed_tasks: p.completed || [],
    deadline: p.date || null,
    analysis_mode: p.mode,
    readiness_score: Math.round((100 * p.confirmed.length) / (count || 1)),
  };
}

type Change = { id: string; project: Project | null };
export function useProjects(owner: string, email: string) {
  const [items, list] = useState<Project[]>([]);
  const [loaded, ready] = useState(false);
  const [error, fail] = useState("");
  const [saving, setSaving] = useState(false);
  const [attempt, retry] = useState(0);
  const previous = useRef<Project[]>([]);
  const pending = useRef(new Map<string, Change>());
  const running = useRef(false);
  const guestKey = "briefready.v1.guest";
  const queueKey = "briefready.pending." + owner;
  function cache() {
    try {
      if (pending.current.size)
        localStorage.setItem(
          queueKey,
          JSON.stringify([...pending.current.values()]),
        );
      else localStorage.removeItem(queueKey);
    } catch {
      fail("Browser storage is full. Keep this tab open until saved.");
    }
  }
  useEffect(() => {
    if (loaded) return;
    let disposed = false;
    async function load() {
      fail("");
      let rows: Project[] = [];
      if (owner && db) {
        const { data, error } = await db
          .from("projects")
          .select("*")
          .eq("user_id", owner)
          .order("updated_at", { ascending: false });
        if (disposed) return;
        if (error) {
          fail("Could not load cloud history.");
          return;
        }
        rows = data.map((r) => ({
          id: r.id,
          source: r.original_request,
          title: r.title,
          confirmed: r.confirmed || [],
          unclear: r.unclear || [],
          missing: r.missing || [],
          tasks: r.deliverables || [],
          completed: r.completed_tasks || [],
          date: r.deadline || "",
          mode: r.analysis_mode,
          updated: Date.parse(r.updated_at),
        }));
        const changes: Change[] = JSON.parse(
          localStorage.getItem(queueKey) || "[]",
        );
        for (const change of changes) {
          pending.current.set(change.id, change);
          rows = rows.filter((p) => p.id !== change.id);
          if (change.project) rows.unshift(change.project);
        }
        // Keep pre-sync account drafts available without uploading them automatically.
        const legacy: Project[] = JSON.parse(
          localStorage.getItem("briefready.v1." + email) || "[]",
        );
        rows.push(
          ...legacy.filter(
            (p) =>
              !rows.some((x) => x.id === p.id) && !pending.current.has(p.id),
          ),
        );
      } else rows = JSON.parse(localStorage.getItem(guestKey) || "[]");
      if (!disposed) {
        previous.current = rows;
        list(rows);
        ready(true);
      }
    }
    load().catch(() => {
      if (!disposed) fail("Could not open saved history.");
    });
    return () => {
      disposed = true;
    };
  }, [owner, email, attempt, loaded]);

  useEffect(() => {
    if (!loaded) return;
    if (!owner) {
      try {
        localStorage.setItem(guestKey, JSON.stringify(items));
        fail("");
      } catch {
        fail("Unable to save in this browser.");
      }
      return;
    }
    const queue = pending.current;
    const old = new Map(previous.current.map((p) => [p.id, p]));
    for (const project of items) {
      if (old.get(project.id) !== project)
        queue.set(project.id, { id: project.id, project });
      old.delete(project.id);
    }
    for (const id of old.keys()) queue.set(id, { id, project: null });
    previous.current = items;
    if (!queue.size) return;
    cache();
    setSaving(true);
    async function flush() {
      if (running.current || !db) return;
      running.current = true;
      fail("");
      try {
        while (queue.size) {
          const change = queue.values().next().value!;
          const table = db.from("projects");
          const { error } = change.project
            ? await table.upsert(toRow(change.project, owner))
            : await table.delete().eq("user_id", owner).eq("id", change.id);
          if (error) throw error;
          const legacyKey = "briefready.v1." + email;
          const prior = localStorage.getItem(legacyKey);
          if (prior) {
            const legacy: Project[] = JSON.parse(prior);
            localStorage.setItem(
              legacyKey,
              JSON.stringify(legacy.filter((item) => item.id !== change.id)),
            );
          }
          if (queue.get(change.id) === change) queue.delete(change.id);
          cache();
        }
      } catch {
        fail("Cloud save failed. Changes are pending.");
      } finally {
        running.current = false;
        setSaving(false);
      }
    }
    const timer = setTimeout(flush, 450);
    return () => clearTimeout(timer);
  }, [items, loaded, owner, email, attempt]);
  return {
    items,
    list,
    error,
    saving,
    loaded,
    retry: () => retry((i) => i + 1),
  };
}
