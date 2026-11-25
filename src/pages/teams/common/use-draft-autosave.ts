import { useCallback, useEffect, useRef } from "react";

// Saves a hire wizard as a draft in the background each time the user moves
// to the next step, so a session timeout can't lose the steps already filled
// in. Saves run one at a time, so a fast double Next can't create two hires.
// A failed autosave is only logged: the user can still save by hand, and the
// next step's autosave tries again.
export function useDraftAutosave(save: () => Promise<void>) {
  const saveRef = useRef(save);
  useEffect(() => {
    saveRef.current = save;
  });
  const queue = useRef<Promise<void>>(Promise.resolve());

  const autosave = useCallback(() => {
    queue.current = queue.current
      .then(() => saveRef.current())
      .catch((error: unknown) => console.warn("Draft autosave failed", error));
  }, []);

  // Await before a manual save or submit, so it sees the hire id an
  // in-flight autosave creates instead of creating a second hire.
  const settle = useCallback(() => queue.current, []);

  return { autosave, settle };
}

// The wizard stage in the address bar, 1-based to match what users see
// ("?stage=5" is Stage 5).
const STAGE_PARAM = "stage";

// Points the address bar at the saved draft and its current stage without
// remounting the wizard, so returning after a session timeout (or a reload)
// reopens the draft where the user left it. The route guards read
// window.location for this reason: the router doesn't see this change.
export function showDraftInAddressBar(path: string, step = 0) {
  const url = step > 0 ? `${path}?${STAGE_PARAM}=${step + 1}` : path;
  window.history.replaceState(window.history.state, "", url);
}

// The 0-based step to reopen a draft at, read once when the wizard mounts.
export function readDraftStep() {
  const stage = Number(
    new URLSearchParams(window.location.search).get(STAGE_PARAM),
  );
  return Number.isInteger(stage) && stage > 1 ? stage - 1 : 0;
}

// Where a resumed draft opens: its saved stage, but never past Review. The
// steps after Review need the hire submitted, which the draft isn't.
export function resumeDraftStep(steps: { id: string }[], step: number) {
  const review = steps.findIndex(({ id }) => id === "review");
  return Math.min(step, review >= 0 ? review : steps.length - 1);
}
