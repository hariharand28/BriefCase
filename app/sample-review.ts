import type { Review } from "./review";
import { samples } from "./examples";

type Fixture = {
  title: string;
  facts: [string, string][];
  choices: [string, string, string, string, string][];
  gaps: [string, string][];
};
const examples: Fixture[] = [
  {
    title: "The Courtyard · Two-branch website",
    facts: [
      ["Five pages", "Home, Menu, Our Story, Locations and Contact"],
      ["Keep the domain", "keep the existing domain"],
      [
        "Branch-specific availability",
        "A dish can sell out at one branch but be available at the other.",
      ],
      [
        "Editable menu prices",
        "Our shift leads need to change prices without calling a developer.",
      ],
      [
        "Private dinner form",
        "event date, number of guests and a phone number",
      ],
      [
        "Location details",
        "Each location needs its own map and opening hours.",
      ],
    ],
    choices: [
      [
        "Ordering method",
        "WhatsApp message",
        "How should customers order and pay?",
        "Send the order through WhatsApp",
        "Take payment during online checkout",
      ],
      [
        "Early preview",
        "ASAP",
        "What should be ready first?",
        "A staff training preview",
        "A public launch",
      ],
    ],
    gaps: [
      ["Launch date", "What is the exact opening date?"],
      ["Approval", "Who signs off on the complete site?"],
      ["Hosting", "What hosting plan is in place?"],
    ],
  },
  {
    title: "Field Notes Coffee · Retail identity",
    facts: [
      [
        "Primary logo and sticker mark",
        "a primary logo and a small mark for stickers",
      ],
      ["One-colour version", "one colour for our rubber stamp"],
      [
        "Print and web palette",
        "colour palette and type choices for print and web",
      ],
      ["Packaging artwork", "front and back labels"],
      ["Press files", "editable artwork and a press-ready PDF"],
      ["Instagram assets", "a profile image and a few templates for Instagram"],
    ],
    choices: [
      [
        "Visual style",
        "Scandinavian packaging",
        "Which direction should we explore?",
        "Botanical illustrations",
        "Minimal type-led design",
      ],
      [
        "Template quantity",
        "a few templates",
        "How many reusable layouts do you need?",
        "Three launch layouts",
        "Six layouts across feed and stories",
      ],
      [
        "Pack sizes",
        "larger size",
        "Which sizes are included in the first quote?",
        "250 grams only",
        "250 grams and a second size",
      ],
    ],
    gaps: [
      ["Deadline", "When must the printer receive the files?"],
      ["Revisions", "How many revision rounds should we budget for?"],
    ],
  },
  {
    title: "Pace Studio · Class booking app",
    facts: [
      [
        "Mobile class booking",
        "mobile app that lets members book classes themselves",
      ],
      ["Seven-day timetable", "next seven days of classes"],
      ["Branch and trainer filters", "filter by branch and trainer"],
      ["Prevent double bookings", "must never confirm both"],
      ["Waiting list", "we want a waiting list"],
      [
        "Trainer notifications",
        "push notifications for cancellations and trainer changes",
      ],
      ["Attendance reporting", "weekly attendance report"],
    ],
    choices: [
      [
        "Launch platforms",
        "start with Android",
        "Which platforms should the pilot support?",
        "Android first",
        "Android and iOS together",
      ],
      [
        "Cancellation policy",
        "two hours before class",
        "How late can members cancel for free?",
        "Two hours before class",
        "Four hours before class",
      ],
      [
        "Waiting list",
        "automatically book the next person",
        "How should the next member receive a place?",
        "Automatic booking",
        "Offer a place and wait for acceptance",
      ],
    ],
    gaps: [
      ["Pilot date", "When does the challenge start?"],
      [
        "Shared phone numbers",
        "How should family members identify their own accounts?",
      ],
      ["Data access", "How will the vendor supply membership status?"],
    ],
  },
];
export function prepared(source: string): Review | undefined {
  const fixture = examples[samples.findIndex((s) => s[2] === source)];
  if (!fixture) return;
  return {
    title: fixture.title,
    confirmed: fixture.facts.map(([text, quote]) => ({ text, quote })),
    unclear: fixture.choices.map(([text, quote, question, ...options]) => ({
      text,
      quote,
      question,
      options,
    })),
    missing: fixture.gaps.map(([text, question]) => ({ text, question })),
    tasks: fixture.facts.map(([text]) => text),
    date: "",
  };
}
