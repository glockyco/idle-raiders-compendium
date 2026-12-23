import { inventoryReport, type Plan } from "./io.ts";
import { grants } from "./upgradeBooks.ts";
import { data, items, type Stock } from "./rules.ts";
import { assignmentName } from "./Assignments";
export function AssignmentIssues({
  issues,
  substitutions,
}: {
  issues: string[];
  substitutions: string[];
}) {
  if (!issues.length && !substitutions.length) return null;
  return (
    <div className="assignmentIssues">
      {!!issues.length && (
        <>
          <strong>Cannot apply this loadout</strong>
          <ul>
            {[...new Set(issues)].map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </>
      )}
      {!!substitutions.length && (
        <>
          <strong>
            {issues.length ? "Other book changes" : "Book substitutions"}
          </strong>
          <p>
            The planner looks for the original skillbook first, then checks
            matching copies in bag order. Check the replacements before
            applying. Relearning a skill can reset custom values.
          </p>
          <ul>
            {substitutions.map((m, i) => (
              <li key={i}>{m}</li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
// A draft can use books supplied by an unlocked upgrade even if the
// imported party had it switched off. No copies need to be farmed.
export function GrantSteps({
  plan,
  stock,
  fallback,
}: {
  plan: Plan;
  stock: Stock;
  fallback?: string;
}) {
  const steps = Object.entries(grants).filter(
    ([book, key]) =>
      !stock.counts[book] &&
      stock.ai.includes(key) &&
      plan.party.ai.includes(key) &&
      [plan.party, ...Object.values(plan.loadouts)].some((p) =>
        p.roster.some((a) => a.skills.includes(book)),
      ),
  );
  if (!steps.length) return fallback ? <p>{fallback}</p> : null;
  return (
    <>
      {steps.map(([book, key]) => (
        <p key={book}>
          Activate{" "}
          <strong>{data.automation.find((a) => a.id === key)!.title}</strong> in
          the game to get {items[book].name}.
        </p>
      ))}
    </>
  );
}
export function InventoryReview({
  plan,
  stock,
  title = "Draft compatibility",
}: {
  plan: Plan;
  stock: Stock;
  title?: string;
}) {
  const [active, ...others] = inventoryReport(plan, stock);
  const missing = others.filter(
    (o) => o.issues.length || o.substitutions.length,
  );
  return (
    <section className="inventoryReview" aria-label={title}>
      <h3>{title}</h3>
      {active.issues.length ? (
        <details>
          <summary>
            {active.issues.length === 1
              ? "1 conflict"
              : active.issues.length + " conflicts"}{" "}
            · Review details
          </summary>
          <ul>
            {active.issues.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </details>
      ) : null}
      <GrantSteps
        plan={plan}
        stock={stock}
        fallback={
          active.issues.length
            ? undefined
            : "You have the items this party needs."
        }
      />
      {others.length > 0 && (
        <>
          <p>
            Armory assignments · {others.length - missing.length} of{" "}
            {others.length} match exactly.
          </p>
          {missing.map(({ key, issues, substitutions }) => (
            <details key={key}>
              <summary>
                {assignmentName(key)}
                <small>
                  {issues.length ? "Blocked" : "Can use a different book"}
                </small>
              </summary>
              <AssignmentIssues issues={issues} substitutions={substitutions} />
            </details>
          ))}
        </>
      )}
    </section>
  );
}
