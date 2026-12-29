import { z } from "zod";
export const schema = z.object({
  title: z.string().min(1).max(100),
  confirmed: z.array(
    z.object({ text: z.string().min(1), quote: z.string().min(1) }),
  ),
  unclear: z.array(
    z.object({
      text: z.string(),
      quote: z.string().min(1),
      question: z.string(),
      options: z.array(z.string()),
    }),
  ),
  missing: z.array(z.object({ text: z.string(), question: z.string() })),
  tasks: z.array(z.string()),
  date: z.string(),
});
export type Review = z.infer<typeof schema>;
export type Project = Review & {
  id: string;
  source: string;
  mode: string;
  updated: number;
  completed?: number[];
};
export function localReview(source: string): Review {
  const result: Review = {
    title: "Project request",
    confirmed: [],
    unclear: [],
    missing: [],
    tasks: [],
    date: "",
  };
  const kinds = [
    /landing page/i,
    /mobile app/i,
    /website/i,
    /\bapp\b/i,
    /logo/i,
    /brand identity/i,
    /video/i,
    /dashboard/i,
    /poster/i,
    /store\b/i,
  ];
  const product = kinds.map((r) => source.match(r)?.[0]).find(Boolean);
  const features = [
    /contact form/i,
    /online ordering/i,
    /payment gateway/i,
    /online payments?/i,
    /booking system/i,
    /gallery/i,
    /shopping cart/i,
    /product catalog(?:ue)?/i,
    /menu\b/i,
    /blog\b/i,
    /sign[- ]?in/i,
    /logo/i,
    /brand guidelines/i,
    /email templates?/i,
    /push notifications/i,
    /pricing section/i,
    /testimonials/i,
    /waitlist form/i,
    /social media kit/i,
    /order tracking/i,
    /dark mode/i,
    /\b\d+[- ]pages?\b/i,
  ];
  const spec: [RegExp, string, string[]][] = [
    [
      /online ordering/i,
      "How should customers place and pay for orders?",
      [
        "Send an order in chat and pay at pickup",
        "Check out online with a payment provider",
      ],
    ],
    [
      /asap|soon|quickly|urgent(?:ly)?|next week|by friday/i,
      "What exact date should the project be ready?",
      ["First draft due", "Final launch due"],
    ],
    [
      /modern|clean|premium|sleek|bold|fresh|professional/i,
      "Which design direction fits your brand?",
      [
        "Minimal typography and generous spacing",
        "Bold colors and expressive visuals",
      ],
    ],
    [
      /simple|basic|easy/i,
      "What does the first version need to include?",
      ["Only the main user journey", "Full set of supporting screens"],
    ],
    [
      /like last time|same as (?:before|last time)/i,
      "Which parts of the previous project should we reuse?",
      ["Layout only", "Layout and content"],
    ],
    [/a few|some\b/i, "How many items do you need?", []],
    [
      /maybe|might|possibly|optional/i,
      "Which optional items should be included in the quote?",
      [],
    ],
  ];
  for (const re of [product && new RegExp(product, "i"), ...features]) {
    if (!re) continue;
    const match = source.match(re);
    if (!match || result.tasks.includes(match[0])) continue;
    const prefix =
      source
        .slice(0, match.index)
        .split(/[.!?;\n]/)
        .pop() || "";
    if (
      /\b(no|not|without|exclude|maybe|might|possibly|optional|skip|don[’']t|already have|leave|avoid|instead of|previously|last time|or)\b/i.test(
        prefix,
      )
    )
      continue;
    result.confirmed.push({ text: match[0], quote: match[0] });
    result.tasks.push(match[0]);
  }
  if (result.tasks.length)
    result.title =
      result.tasks[0][0].toUpperCase() + result.tasks[0].slice(1) + " brief";
  for (const [i, [pattern, question, options]] of spec.entries()) {
    const quote = source.match(pattern)?.[0];
    if (quote)
      result.unclear.push({
        text: [
          "Ordering and payment method",
          "Exact milestone and delivery date",
          "Visual direction and references",
          "Limits of the first version",
          "Parts of the previous project to reuse",
          "Exact quantity",
          "Whether to include this item",
        ][i],
        quote,
        question,
        options,
      });
  }
  const gaps = [
    [
      "Scope",
      "What exactly should we deliver, and how many items?",
      /\b(\d+[- ]pages?|single page|one.page)\b/i,
    ],
    [
      "Deadline",
      "What is your target delivery date?",
      /asap|deadline|soon|quickly|urgent|next week|by friday|\d{4}-\d\d-\d\d|by \w+ \d+/i,
    ],
    [
      "Content",
      "Who will supply the text, images and brand assets?",
      /provide|supply|send (the|our)|assets ready/i,
    ],
    [
      "Acceptance",
      "What should we demonstrate for final approval?",
      /approved when|complete when|acceptance criteria/i,
    ],
  ] as const;
  for (const [text, question, pattern] of gaps)
    if (!pattern.test(source)) result.missing.push({ text, question });
  const deadline = source.match(
    /(?:due|deadline|deliver(?:y)?|ready|launch|finish|complete|by)[ :]*(?:by )?(\d{4}-\d\d-\d\d)/i,
  );
  if (deadline && Number.isFinite(Date.parse(deadline[1]))) {
    result.date = deadline[1];
    result.confirmed.push({
      text: "Delivery by " + deadline[1],
      quote: deadline[0],
    });
  }
  return result;
}
export function questions(r: Review) {
  return [...r.unclear, ...r.missing].map((x) => x.question).filter(Boolean);
}
export function documentText(p: Project) {
  return [
    p.title,
    "Deadline: " + (p.date || "To be confirmed"),
    "Confirmed",
    ...p.confirmed.map((x) => x.text + (x.quote ? " — “" + x.quote + "”" : "")),
    "Deliverables",
    ...p.tasks.map((t, i) => (p.completed?.includes(i) ? "☑ " : "☐ ") + t),
    "Unclear",
    ...p.unclear.map((x) => "“" + x.quote + "” — " + x.text),
    "Missing",
    ...p.missing.map((x) => x.text + " — To be confirmed"),
    "Questions for the client",
    ...questions(p),
    "Original request",
    p.source,
  ].join("\n");
}
