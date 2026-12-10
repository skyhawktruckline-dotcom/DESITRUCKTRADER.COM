// Cookie consent. Analytics must stay off until a stored choice allows it.
// No choice and "reject" both block analytics. The choice itself is stored by the browser.

export type ConsentChoice = "accepted" | "rejected" | "custom";

export type ConsentRecord = {
  v: 1;
  choice: ConsentChoice;
  analytics: boolean;
  functional: boolean;
  at: string;
};

export function consentRecord(choice: Exclude<ConsentChoice, "custom">, at = new Date().toISOString()): ConsentRecord {
  const allow = choice === "accepted";
  return { v: 1, choice, analytics: allow, functional: allow, at };
}

export function customConsent(analytics: boolean, functional: boolean, at = new Date().toISOString()): ConsentRecord {
  return { v: 1, choice: "custom", analytics, functional, at };
}

export function parseConsent(raw: string | null | undefined): ConsentRecord | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<ConsentRecord>;
    if (value.v !== 1) return null;
    if (value.choice !== "accepted" && value.choice !== "rejected" && value.choice !== "custom") return null;
    return {
      v: 1,
      choice: value.choice,
      analytics: value.analytics === true,
      functional: value.functional === true,
      at: typeof value.at === "string" ? value.at : "",
    };
  } catch {
    return null;
  }
}

/** True only after the visitor has opted in. Missing or rejected consent does not allow analytics. */
export function analyticsAllowed(record: ConsentRecord | null | undefined): boolean {
  return record?.analytics === true;
}

/** Sidebar preference cookie. Off until the visitor accepts preferences. */
export function functionalAllowed(record: ConsentRecord | null | undefined): boolean {
  return record?.functional === true;
}
