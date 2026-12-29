import { useState } from "react";
import { db, googleEnabled } from "./projects";
import { Project, questions } from "./review";
import { FileDown, X, ArrowUpRight } from "lucide-react";
export function ServiceIcon({ service }: { service: "calendar" | "mail" }) {
  return (
    <img
      src={service === "calendar" ? "/calendar.png" : "/gmail.png"}
      width="21"
      height="21"
      alt=""
    />
  );
}
export function Brand() {
  return (
    <span className="wordmark">
      <img src="/icon.svg" alt="" width="38" height="38" />
      BriefReady
    </span>
  );
}
export function openCalendar(project: Project, user: string) {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: (project.title.trim() || "Project") + " — delivery",
    details: "Project deadline from BriefReady",
  });
  if (user) params.set("authuser", user);
  const start = new Date(project.date + "T00:00:00Z");
  if (
    Number.isFinite(start.getTime()) &&
    start.toISOString().slice(0, 10) === project.date
  ) {
    // Google uses an exclusive end date for all-day events.
    const end = new Date(start.getTime() + 86400000);
    const format = (value: Date) =>
      value.toISOString().slice(0, 10).replaceAll("-", "");
    params.set("dates", format(start) + "/" + format(end));
  }
  window.open(
    "https://calendar.google.com/calendar/render?" + params,
    "_blank",
    "noopener,noreferrer",
  );
}

export function Google({ project }: { project?: Project }) {
  const [error, setError] = useState(""),
    [busy, wait] = useState(false);
  async function start() {
    wait(true);
    try {
      if (!db || !(await googleEnabled())) {
        setError(
          "Google sign-in is unavailable. The Supabase Google provider must be enabled.",
        );
        return;
      }
      if (project)
        sessionStorage.setItem(
          "resume-brief",
          JSON.stringify({
            id: project.id,
            guest: !(await db.auth.getSession()).data.session,
          }),
        );
      else sessionStorage.removeItem("resume-brief");
      const { error } = await db.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: location.origin + "/",
          queryParams: { prompt: "select_account" },
        },
      });
      if (error) throw error;
    } catch {
      setError("Could not connect. Check your connection and retry.");
    } finally {
      wait(false);
    }
  }
  return (
    <>
      <button className="google" disabled={busy} onClick={start}>
        <img src="/google.svg" width="20" height="20" alt="" />
        {busy ? "Connecting…" : "Continue with Google"}
      </button>
      {error && <p role="alert">{error}</p>}
    </>
  );
}
export function Actions({
  p,
  user,
  print,
  initial,
}: {
  p: Project;
  user: string;
  initial?: string;
  print: (name: string) => void;
}) {
  const [box, show] = useState(initial || ""),
    [name, customer] = useState(""),
    [email, address] = useState("");
  const body =
    "Hi" +
    (name.trim() ? " " + name.trim() : "") +
    ",\n\nCould you clarify these details for " +
    p.title +
    "?\n\n" +
    questions(p)
      .map((q, i) => i + 1 + ". " + q)
      .join("\n") +
    "\n\nThank you!";
  const draft =
    "https://mail.google.com/mail/?" +
    new URLSearchParams({
      view: "cm",
      fs: "1",
      authuser: user,
      to: email,
      su: p.title + " — project questions",
      body,
    });
  return (
    <>
      <button
        data-tip="Open Google Calendar in a new tab to review and save"
        onClick={() => openCalendar(p, user)}
      >
        <ServiceIcon service="calendar" />
        Add to Calendar
      </button>
      <button
        data-tip="Review questions in a Gmail draft"
        onClick={() => show("mail")}
      >
        <ServiceIcon service="mail" />
        Open Gmail
      </button>
      <button
        data-tip="Add a client name and save as PDF"
        onClick={() => show("print")}
      >
        <FileDown />
        Print / PDF
      </button>
      {box && (
        <dialog
          ref={(d) => {
            if (d && !d.open) d.showModal();
          }}
          onCancel={() => show("")}
        >
          <button className="close" aria-label="Close" onClick={() => show("")}>
            <X />
          </button>
          <h2>
            {box === "mail" && <ServiceIcon service="mail" />}
            {box === "mail" ? "Email your client" : "Export project brief"}
          </h2>
          {box !== "print" && !user ? (
            <>
              <p>
                Sign in with Google to use Gmail. This brief will be copied to
                your signed-in workspace. You can still copy or print it as a
                guest.
              </p>
              <Google project={p} />
            </>
          ) : (
            <>
              <label>
                Customer name (optional)
                <input
                  maxLength={80}
                  value={name}
                  onChange={(e) => customer(e.target.value)}
                  placeholder="Name or company"
                />
              </label>
              {box === "print" ? (
                <>
                  <p>
                    Choose Save as PDF in the print window. Turn off browser
                    headers and footers for a clean copy.
                  </p>
                  <button
                    className="primary"
                    onClick={() => {
                      show("");
                      print(name.trim());
                    }}
                  >
                    Print or save PDF
                  </button>
                </>
              ) : (
                <>
                  <label>
                    Client email
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => address(e.target.value)}
                      placeholder="client@example.com"
                    />
                  </label>
                  <p className="mailbody">{body}</p>
                  <a
                    className="primary"
                    href={draft}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open draft in Gmail <ArrowUpRight />
                  </a>
                </>
              )}
            </>
          )}
        </dialog>
      )}
    </>
  );
}
