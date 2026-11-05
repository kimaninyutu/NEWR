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

// Points the address bar at the saved draft without remounting the wizard,
// so returning after a session timeout (or a reload) reopens the draft.
export function showDraftInAddressBar(path: string) {
  window.history.replaceState(window.history.state, "", path);
}
