"use client";
import { useState, useEffect, useRef } from "react";
import { Brand, Google, Actions, openCalendar } from "./connect";
import { db, useProjects } from "./projects";
import {
  ArrowRight,
  ArrowUpRight,
  ArrowLeft,
  Clipboard,
  History,
  Plus,
  Paperclip,
  Globe,
  PenTool,
  Smartphone,
  ChevronDown,
  X,
  Copy,
  Trash2,
  FileText,
  LoaderCircle,
  MessageSquareText,
  CheckCircle2,
  HelpCircle,
  CircleDashed,
  LockKeyhole,
  LayoutGrid,
} from "lucide-react";
import { Project, questions, documentText } from "./review";
import { samples } from "./examples";
import { ServiceIcon } from "./connect";
function Avatar({ photo, name }: { photo: string; name: string }) {
  const [failed, hide] = useState(false);
  return !failed &&
    /^https:\/\/([a-z0-9-]+\.)*googleusercontent\.com\//i.test(photo) ? (
    <img
      alt="Google profile"
      className="portrait"
      referrerPolicy="no-referrer"
      src={photo}
      onError={() => hide(true)}
    />
  ) : (
    <b>{name[0].toUpperCase()}</b>
  );
}
const auth = db?.auth;
function Plane() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!.getContext("2d")!;
    c.setTransform(3, 0, 0, 3, 0, 0);
    c.clearRect(0, 0, 340, 160);
    c.lineJoin = "round";
    c.lineCap = "round";
    function draw(d: string, fill = "", width = 2, color = "#153f34") {
      const path = new Path2D(d);
      c.strokeStyle = color;
      c.lineWidth = width;
      if (fill) {
        c.fillStyle = fill;
        c.fill(path);
      }
      c.stroke(path);
    }
    c.setLineDash([5, 6]);
    draw(
      "M5 111 C44 80 84 160 126 125 C169 89 98 71 105 112 C111 147 177 153 207 85",
      "",
      1.7,
    );
    c.setLineDash([]);
    draw("M166 58 L303 16 L247 123 L221 91 L197 109 L198 76Z", "#fffdf5");
    draw("M166 58 L303 16 L198 76Z", "#b7ebcd");
    draw("M198 76 L303 16 L212 82 L197 109Z", "#388765");
    draw("M197 109 L212 82 L221 91Z", "#153f34");
    draw("M212 82 L303 16 L247 123Z", "#d6f6df");
    for (let i = 0; i < 10; i++)
      draw(
        "M" +
          (219 + i * 3) +
          " " +
          (85 + i * 3.8) +
          " l" +
          (7 + i * 0.5) +
          " -" +
          (5 + i * 0.4),
        "",
        0.9,
        "#599f7d",
      );
    for (const [x, y, r] of [
      [143, 34, 10],
      [295, 99, 12],
      [317, 76, 5],
      [74, 77, 5],
      [253, 11, 4],
    ]) {
      c.save();
      c.translate(x, y);
      c.scale(r / 10, r / 10);
      draw(
        "M0 -12 Q1 -1 9 0 Q1 1 0 12 Q-1 1 -9 0 Q-1 -1 0 -12Z",
        "#61bd85",
        1.5,
      );
      c.restore();
    }
  }, []);
  return <canvas aria-hidden ref={ref} width={1020} height={480} />;
}
export default function Page() {
  const [guest, enter] = useState(false);
  useEffect(() => enter(sessionStorage.getItem("guest") === "yes"), []);
  const [account, identify] = useState<{
    id: string;
    email: string;
    photo: string;
    name: string;
  } | null>(null);
  useEffect(() => {
    if (!auth) {
      identify({ id: "", email: "", photo: "", name: "" });
      return;
    }
    const { data } = auth.onAuthStateChange((_, session) =>
      identify({
        id: session?.user.id || "",
        email: session?.user.email || "",
        photo:
          session?.user.user_metadata.avatar_url ||
          session?.user.user_metadata.picture ||
          "",
        name: session?.user.user_metadata.full_name || "",
      }),
    );
    return () => data.subscription.unsubscribe();
  }, []);
  if (!account) return <main>Opening workspace…</main>;
  if (!guest && !account.id)
    return (
      <main className="entry">
        <section className="poster">
          <Brand />
          <div className="pitch">
            <Plane />
            <h1>
              From a message
              <br />
              to a <em>clear brief.</em>
            </h1>
            <p>
              See what’s agreed, spot the gaps and ask the right questions
              before work begins.
            </p>
          </div>
          <div className="exampleNote">
            <span>Client message</span>
            <p>“We need a modern site with online ordering ASAP.”</p>
            <div>
              <b>Online ordering</b>
              <b>What style?</b>
              <b>Launch date?</b>
            </div>
          </div>
        </section>
        <section className="entryForm">
          <Brand />
          <h2>Welcome</h2>
          <p>
            Sign in to sync your briefs across devices, or try the full review
            as a guest.
          </p>
          <Google />
          <div className="or">or</div>
          <button
            className="primary"
            onClick={() => {
              sessionStorage.setItem("guest", "yes");
              enter(true);
            }}
          >
            Continue as guest <ArrowRight />
          </button>
          <small>
            <LockKeyhole />
            Guest briefs stay in this browser.
          </small>
        </section>
      </main>
    );
  return (
    <Workspace
      key={account.id}
      owner={account.id}
      user={account.email}
      photo={account.photo}
      name={account.name}
      exit={() => {
        sessionStorage.removeItem("guest");
        enter(false);
      }}
    />
  );
}
function Workspace({
  photo,
  name,
  owner,
  user,
  exit,
}: {
  owner: string;
  photo: string;
  name: string;
  user: string;
  exit: () => void;
}) {
  const { items, list, error, saving, loaded, retry } = useProjects(
    owner,
    user,
  );

  const [action, launch] = useState("");
  const [displayName, rename] = useState("");
  const profileKey = "briefready.name." + (owner || "guest");
  useEffect(() => {
    rename(localStorage.getItem(profileKey) || "");
    offline(localStorage.getItem(profileKey + ".local") === "true");
  }, [profileKey]);
  const [view, go] = useState("home"),
    [dialog, popup] = useState(""),
    [input, set] = useState(""),
    [busy, wait] = useState(false),
    [note, toast] = useState(""),
    [id, select] = useState(""),
    [local, offline] = useState(false);
  useEffect(() => {
    if (note) {
      const timer = setTimeout(() => toast(""), 3500);
      return () => clearTimeout(timer);
    }
  }, [note]);
  useEffect(() => {
    if (!loaded || !owner) return;
    const resume = JSON.parse(sessionStorage.getItem("resume-brief") || "null");
    if (!resume) return;
    sessionStorage.removeItem("resume-brief");
    if (items.some((x) => x.id === resume.id)) open(resume.id);
    else if (resume.guest) {
      const guest: Project | undefined = JSON.parse(
        localStorage.getItem("briefready.v1.guest") || "[]",
      ).find((x: Project) => x.id === resume.id);
      if (guest) {
        const copy = { ...guest, id: crypto.randomUUID(), updated: Date.now() };
        list((old) => [copy, ...old]);
        open(copy.id);
      }
    }
  }, [loaded, owner]);
  const p = items.find((x) => x.id === id);
  function open(x: string, service = "") {
    launch(service);
    select(x);
    go("review");
    window.scrollTo(0, 0);
  }
  async function analyze() {
    if (!input.trim()) {
      toast("Paste a request or choose an example.");
      return;
    }
    wait(true);
    try {
      const res = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source: input, local }),
      });
      if (!res.ok) throw Error();
      const data = await res.json();
      const project = {
        ...data,
        source: input,
        updated: Date.now(),
        id: crypto.randomUUID(),
      };
      list((old) => [project, ...old]);
      open(project.id);
    } catch {
      toast("Could not review your request. Please try again.");
    } finally {
      wait(false);
    }
  }
  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      toast("Copied to clipboard");
    } catch {
      toast("Clipboard blocked. Select the text to copy it manually.");
    }
  }
  return (
    <>
      <header>
        <nav>
          <button
            data-tip="Return to your workspace"
            className="logo"
            onClick={() => go("home")}
          >
            <Brand />{" "}
          </button>
          <div className="tabs">
            <button
              className={view !== "history" ? "active" : ""}
              onClick={() => go("home")}
            >
              <LayoutGrid />
              New brief
            </button>
            <button
              className={view === "history" ? "active" : ""}
              title="See recent projects and open questions"
              onClick={() => go("history")}
            >
              <History />
              Dashboard
            </button>
          </div>
          <button
            title="Profile and settings"
            aria-label="Profile and settings"
            className="account"
            onClick={() => popup("account")}
          >
            <Avatar
              photo={photo}
              name={displayName || name || user || "Guest"}
            />
            {(displayName || name || user.split("@")[0] || "Guest").slice(
              0,
              14,
            )}
            <ChevronDown />
          </button>
        </nav>
      </header>
      {error ? (
        <div className="sync" role="alert">
          {error}
          <button onClick={retry}>Retry</button>
        </div>
      ) : (
        owner && (
          <div className="sync" aria-live="polite">
            {!loaded
              ? "Loading projects…"
              : saving
                ? "Saving…"
                : "Cloud history ready"}
          </div>
        )
      )}
      {view === "home" && (
        <main>
          <section className="hero">
            <div>
              <h1>
                Start a <em>new brief</em>
              </h1>
              <p>
                Turn a client message into a clear, actionable project brief.
              </p>
            </div>
            <Plane />
          </section>
          <section className="composer">
            <div className="bar">
              <strong>
                <MessageSquareText />
                Client request
              </strong>
              <button
                data-tip="Paste your clipboard into the request"
                className="paste"
                onClick={async () => {
                  try {
                    set((await navigator.clipboard.readText()).slice(0, 8000));
                  } catch {
                    toast("Paste directly in the text area with Ctrl + V.");
                  }
                }}
              >
                <Clipboard />
                Paste
              </button>
            </div>
            <textarea
              aria-label="Client request"
              maxLength={8000}
              value={input}
              onChange={(e) => set(e.target.value)}
              placeholder="Paste your client’s email, chat, or project request here…"
            />
            <div className="counter">
              {input.length.toLocaleString()} / 8,000
            </div>
            <div className="bar actions">
              <button
                data-tip="Preview how past conversations can guide follow-up questions."
                onClick={() => popup("upload")}
              >
                <Paperclip />
                Previous chat <small>Preview</small>
              </button>
              <button
                className="primary"
                data-tip="Find requirements, gaps and client questions"
                onClick={analyze}
                disabled={busy || !loaded}
              >
                {busy ? (
                  <>
                    <LoaderCircle className="spin" />
                    Reviewing…
                  </>
                ) : (
                  <>
                    Analyze request
                    <ArrowRight />
                  </>
                )}
              </button>
            </div>
          </section>
          <div className="examples">Try an example</div>
          <div className="samples">
            {samples.map(([title, label, value], i) => {
              const Icon = [Globe, PenTool, Smartphone][i];
              return (
                <button
                  key={title}
                  data-tip="Load this sample request into the editor"
                  onClick={() => {
                    set(value);
                    document.querySelector("textarea")?.focus();
                  }}
                >
                  <i>
                    <Icon />
                  </i>
                  <span>
                    {title}
                    <small>
                      {label} · {value.split("\n").length} lines
                    </small>
                  </span>
                  <ArrowUpRight />
                </button>
              );
            })}
          </div>
          <div className="privacy">
            <LockKeyhole />
            {owner
              ? "History syncs to your account."
              : "History stays in this browser."}{" "}
            <button onClick={() => popup("privacy")}>
              {local ? "Rules only" : "Review settings"}
            </button>
          </div>
        </main>
      )}
      {view === "history" && (
        <main>
          <div className="bar">
            <h1>Dashboard</h1>
            <button
              className="primary"
              onClick={() => {
                set("");
                go("home");
              }}
            >
              <Plus />
              New brief
            </button>
          </div>
          <section className="metrics">
            {[
              ["Saved briefs", items.length],
              [
                "Open questions",
                items.reduce((sum, x) => sum + questions(x).length, 0),
              ],
              [
                "Tasks checked",
                items.reduce((sum, x) => sum + (x.completed?.length || 0), 0),
              ],
            ].map(([label, value]) => (
              <div key={label}>
                {label}
                <b>{value}</b>
              </div>
            ))}
          </section>
          <h2>Google integrations</h2>
          <div className="connections">
            {(["mail", "calendar"] as const).map((service) => (
              <button key={service} onClick={() => popup(service)}>
                <ServiceIcon service={service} />
                <span>
                  {service === "mail" ? "Gmail" : "Google Calendar"}
                  <small>
                    {service === "mail"
                      ? "Draft client questions"
                      : "Schedule a delivery date"}
                  </small>
                </span>
                <ArrowUpRight />
              </button>
            ))}
          </div>
          <h2>Recent briefs</h2>
          {!items.length && (
            <p>No saved briefs yet. Create your first brief to see it here.</p>
          )}
          {[...items]
            .sort((a, b) => b.updated - a.updated)
            .map((x) => (
              <div className="card bar" key={x.id}>
                <button onClick={() => open(x.id)}>
                  <FileText />
                  {x.title || "Untitled brief"}
                </button>
                <small>{new Date(x.updated).toLocaleDateString()}</small>
                <button
                  aria-label="Delete brief"
                  onClick={() => {
                    if (confirm("Delete this saved brief?"))
                      list(items.filter((a) => a.id !== x.id));
                  }}
                >
                  <Trash2 />
                </button>
              </div>
            ))}
        </main>
      )}
      {view === "review" && p && (
        <Editor
          initial={action}
          key={p.id}
          user={user}
          p={p}
          back={() => {
            set(p.source);
            go("home");
          }}
          copy={copy}
          update={(changes) =>
            list((old) =>
              old.map((x) =>
                x.id === id ? { ...x, ...changes, updated: Date.now() } : x,
              ),
            )
          }
        />
      )}
      {note && <div role="status">{note}</div>}
      {dialog && (
        <dialog
          ref={(el) => {
            if (el && !el.open) el.showModal();
          }}
          onCancel={() => popup("")}
        >
          <button
            className="close"
            aria-label="Close"
            onClick={() => popup("")}
          >
            <X />
          </button>
          {dialog === "mail" || dialog === "calendar" ? (
            <>
              <h2>
                <ServiceIcon service={dialog} />{" "}
                {dialog === "mail" ? "Gmail" : "Google Calendar"}
              </h2>
              {!owner && dialog === "mail" ? (
                <>
                  <p>
                    Sign in with Google to open a draft with your questions . To
                    take a guest brief with you, sign in from its review screen.
                  </p>
                  <Google />
                </>
              ) : items.length ? (
                <>
                  <p>Choose a brief</p>
                  {items.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        popup("");
                        if (dialog === "calendar") openCalendar(item, user);
                        else open(item.id, dialog);
                      }}
                    >
                      <FileText />
                      {item.title || "Untitled brief"}
                    </button>
                  ))}
                </>
              ) : (
                <button
                  onClick={() => {
                    popup("");
                    go("home");
                  }}
                >
                  Create your first brief <ArrowRight />
                </button>
              )}
            </>
          ) : dialog === "account" ? (
            <>
              <h2>Profile & settings</h2>
              <div className="profileInfo">
                <Avatar
                  photo={photo}
                  name={displayName || name || user || "Guest"}
                />
                <div>
                  <strong>{displayName || name || "Guest"}</strong>
                  <small>{user || "Saved on this device"}</small>
                </div>
              </div>
              <label>
                Display name on this device
                <input
                  maxLength={40}
                  value={displayName}
                  placeholder={user.split("@")[0] || "Guest"}
                  onChange={(e) => {
                    rename(e.target.value);
                    localStorage.setItem(profileKey, e.target.value);
                  }}
                />
              </label>
              <button onClick={() => popup("privacy")}>
                Review settings <ArrowRight />
              </button>
              {!user && <Google />}
              <button
                className="primary"
                disabled={busy || saving}
                onClick={async () => {
                  if (
                    user &&
                    (await auth?.signOut({ scope: "local" }))?.error
                  ) {
                    toast("Could not sign out");
                    return;
                  }
                  exit();
                  popup("");
                }}
              >
                {user ? "Sign out" : "Exit guest mode"}
              </button>
            </>
          ) : dialog === "upload" ? (
            <>
              <h2>Previous chat</h2>
              <p>
                Preview only. Previous conversations will help suggest questions
                for returning clients in a future version.
              </p>
              <button className="google" disabled>
                <Paperclip />
                Upload chat (.txt)
              </button>
            </>
          ) : (
            <>
              <h2>Review settings</h2>
              <p>
                AI review sends your request to an external AI service. Remove
                private and confidential details first. Rules-only mode sends
                text to this app’s server without using external AI.
              </p>
              <label>
                <input
                  type="checkbox"
                  checked={local}
                  onChange={(e) => {
                    offline(e.target.checked);
                    localStorage.setItem(
                      profileKey + ".local",
                      String(e.target.checked),
                    );
                  }}
                />{" "}
                Use rules only
              </label>
            </>
          )}
        </dialog>
      )}
    </>
  );
}
function Editor({
  initial,
  user,
  p,
  update,
  back,
  copy,
}: {
  user: string;
  initial: string;
  p: Project;
  update: (v: Partial<Project>) => void;
  back: () => void;
  copy: (s: string) => void;
}) {
  const [focus, highlight] = useState(""),
    done = p.completed || [];
  function check(completed: number[]) {
    update({ completed });
  }
  const [answer, reply] = useState("");
  const [step, choose] = useState(0);
  const openItems = [...p.unclear, ...p.missing];
  const position = Math.min(step, openItems.length - 1);
  const current = openItems[position];
  function resolve() {
    if (!current || !answer.trim()) return;
    const confirmed = [
      ...p.confirmed,
      {
        text:
          (current.question || current.text) +
          " — Client reply: " +
          answer.trim(),
        quote: "",
      },
    ];
    if (position < p.unclear.length)
      update({
        confirmed,
        unclear: p.unclear.filter((_, i) => i !== position),
      });
    else
      update({
        confirmed,
        missing: p.missing.filter((_, i) => i !== position - p.unclear.length),
      });
    choose(0);
    reply("");
  }
  const total = p.confirmed.length + p.unclear.length + p.missing.length;
  useEffect(() => {
    if (focus)
      document
        .querySelector(".original mark")
        ?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [focus]);
  const index = focus ? p.source.indexOf(focus) : -1;
  const [recipient, prepare] = useState("");
  const [stamp, time] = useState("");
  useEffect(() => {
    function refresh() {
      time(new Date().toLocaleString());
    }
    refresh();
    window.addEventListener("beforeprint", refresh);
    return () => window.removeEventListener("beforeprint", refresh);
  }, []);
  return (
    <main className="review">
      <button onClick={back}>
        <ArrowLeft />
        Edit request
      </button>
      <input
        aria-label="Project title"
        className="title"
        value={p.title}
        onChange={(e) => update({ title: e.target.value })}
      />
      <div className="tools">
        <button
          className="primary"
          data-tip="Copy the edited brief and checklist"
          onClick={() => copy(documentText(p))}
        >
          <Copy />
          Copy brief
        </button>
        <Actions
          initial={initial}
          p={p}
          user={user}
          print={(name) => {
            prepare(name);
            time(new Date().toLocaleString());
            requestAnimationFrame(() =>
              requestAnimationFrame(() => window.print()),
            );
          }}
        />
      </div>
      {current && (
        <section className="resolve">
          <div className="bar">
            <strong>Decisions to confirm</strong>
            <small>{openItems.length} open</small>
          </div>
          <select
            aria-label="Open decision"
            value={position}
            onChange={(e) => {
              choose(Number(e.target.value));
              reply("");
            }}
          >
            {openItems.map((x, i) => (
              <option key={i} value={i}>
                {x.question || x.text || "Untitled decision"}
              </option>
            ))}
          </select>
          <p className="mobileQuestion">{current.question || current.text}</p>

          {position < p.unclear.length &&
            p.unclear[position].options.length > 0 && (
              <div className="choices">
                {p.unclear[position].options.map((option, i) => (
                  <button key={i} onClick={() => reply(option)}>
                    {option}
                  </button>
                ))}
              </div>
            )}
          <div className="answer">
            <input
              aria-label="Client reply"
              placeholder="Enter the client’s actual answer or edit an option above"
              value={answer}
              onChange={(e) => reply(e.target.value)}
            />
            <button
              className="primary"
              disabled={!answer.trim()}
              onClick={resolve}
            >
              Confirm reply
            </button>
          </div>
          <small>
            Confirm only after the client answers. This moves the decision into
            the brief and removes the question from Gmail drafts.
          </small>
        </section>
      )}
      <div className="columns">
        <aside>
          <section className="card">
            <h3>Original request</h3>
            <p className="original">
              {index < 0 ? (
                p.source
              ) : (
                <>
                  {p.source.slice(0, index)}
                  <mark>{focus}</mark>
                  {p.source.slice(index + focus.length)}
                </>
              )}
            </p>
            <small>
              {p.mode === "Prepared example"
                ? "Prepared example"
                : (p.mode || "").toLowerCase().includes("rule")
                  ? "Rule-based review"
                  : "AI review"}{" "}
              · Verify every finding
            </small>
          </section>
          <section className="card">
            <h3>
              Readiness ·{" "}
              {Math.round((100 * p.confirmed.length) / (total || 1))}%
            </h3>
            <progress value={p.confirmed.length} max={total || 1} />
            <small>
              {p.confirmed.length} of {total} findings confirmed
            </small>
            <h3>Delivery date</h3>
            <input
              type="date"
              aria-label="Delivery date"
              value={p.date}
              onChange={(e) => update({ date: e.target.value })}
            />
            <small>
              Add to Calendar opens a new tab. Review the date there and click
              Save.
            </small>{" "}
          </section>
        </aside>
        <div>
          {(
            ["confirmed", "unclear", "missing", "tasks", "questions"] as const
          ).map((k, i) => {
            const rows =
              k === "tasks"
                ? p.tasks.map((text) => ({ text }))
                : k === "questions"
                  ? [...p.unclear, ...p.missing].map((x) => ({
                      text: x.question,
                    }))
                  : p[k];
            const Icon = [
              CheckCircle2,
              HelpCircle,
              CircleDashed,
              FileText,
              MessageSquareText,
            ][i];
            function change(j: number, value?: string) {
              if (k === "questions") {
                const section = j < p.unclear.length ? "unclear" : "missing";
                const offset = section === "missing" ? p.unclear.length : 0;
                update({
                  [section]: p[section].map((x, m) =>
                    m === j - offset ? { ...x, question: value || "" } : x,
                  ),
                });
                return;
              }
              if (value === undefined) {
                update({ [k]: p[k].filter((_, m) => m !== j) });
                if (k === "tasks") check([]);
                return;
              }
              update({
                [k]: p[k].map((x, m) =>
                  m === j
                    ? typeof x === "string"
                      ? value
                      : { ...x, text: value }
                    : x,
                ),
              });
            }
            return (
              <section className="card" key={k}>
                <h3>
                  <Icon />
                  {
                    [
                      "Confirmed",
                      "Unclear",
                      "Missing · To be confirmed",
                      "Deliverables checklist",
                      "Questions for the client",
                    ][i]
                  }
                </h3>
                {!rows.length && <small>No items identified.</small>}
                {rows.map((x, j) => (
                  <div key={j} className="item">
                    <div className="bar">
                      {k === "tasks" && (
                        <input
                          type="checkbox"
                          aria-label="Mark complete"
                          checked={done.includes(j)}
                          onChange={() =>
                            check(
                              done.includes(j)
                                ? done.filter((n) => n !== j)
                                : [...done, j],
                            )
                          }
                        />
                      )}
                      <textarea
                        aria-label={k + " " + (j + 1)}
                        rows={1}
                        value={x.text}
                        onChange={(e) => change(j, e.target.value)}
                      />
                      {k !== "questions" && (
                        <button
                          aria-label="Remove item"
                          onClick={() => change(j)}
                        >
                          <X />
                        </button>
                      )}
                    </div>
                    {(k === "confirmed" || k === "unclear") &&
                      p[k][j].quote && (
                        <button
                          data-tip="Highlight the source message"
                          className="quote"
                          onClick={() => highlight(p[k][j].quote)}
                        >
                          “{p[k][j].quote}”
                        </button>
                      )}
                    {k === "unclear" && p.unclear[j].options.length > 0 && (
                      <details>
                        <summary>Compare interpretations</summary>
                        {p.unclear[j].options.map((o, n) => (
                          <p key={n}>{o}</p>
                        ))}
                      </details>
                    )}
                  </div>
                ))}
                {k === "questions" ? (
                  <button onClick={() => copy(questions(p).join("\n"))}>
                    <Copy />
                    Copy questions
                  </button>
                ) : (
                  <button
                    className="add"
                    onClick={() =>
                      update({
                        [k]: [
                          ...p[k],
                          k === "tasks"
                            ? ""
                            : {
                                text: "",
                                quote: "",
                                question: "",
                                options: [],
                              },
                        ],
                      })
                    }
                  >
                    <Plus />
                    Add item
                  </button>
                )}
              </section>
            );
          })}
        </div>
      </div>
      <article>
        <div className="paperHead">
          <Brand />
          <span>
            PROJECT BRIEF
            <br />
            Generated {stamp}
          </span>
        </div>
        {recipient && <p>Prepared for {recipient}</p>}
        <h1>{p.title}</h1>
        <p>Delivery date · {p.date || "To be confirmed"}</p>
        {Object.entries({
          "Confirmed requirements": p.confirmed.map(
            (x) => x.text + (x.quote ? " — “" + x.quote + "”" : ""),
          ),
          Deliverables: p.tasks.map(
            (t, i) => (done.includes(i) ? "☑ " : "☐ ") + t,
          ),
          Unclear: p.unclear.map(
            (x) => x.text + (x.quote ? " — “" + x.quote + "”" : ""),
          ),
          "Missing · To be confirmed": p.missing.map((x) => x.text),
          "Questions for the client": questions(p),
          "Original request": [p.source],
        }).map(([name, lines]) =>
          lines.length ? (
            <section key={name}>
              <h2>{name}</h2>
              {lines.map((line, j) => (
                <p key={j}>{line}</p>
              ))}
            </section>
          ) : null,
        )}
      </article>
    </main>
  );
}
