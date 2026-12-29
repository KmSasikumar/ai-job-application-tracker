import { useCallback, useEffect, useState } from "react";
import { APPS_KEY, loadApps, saveApps } from "./lib/storage.js";

/** Applications, saved in the browser, with one step of undo. */
export function useApplications() {
  const [apps, setApps] = useState(loadApps);
  const [toast, setToast] = useState(null); // { message, before }

  // Keep two open tabs in step.
  useEffect(() => {
    const onStorage = e => { if (e.key === APPS_KEY) setApps(loadApps()); };
    addEventListener("storage", onStorage);
    return () => removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 6500);
    return () => clearTimeout(t);
  }, [toast]);

  const commit = useCallback((next, message) => {
    setToast({ message, before: apps });
    setApps(next);
    saveApps(next);
  }, [apps]);

  const undo = useCallback(() => {
    if (!toast) return;
    setApps(toast.before);
    saveApps(toast.before);
    setToast(null);
  }, [toast]);

  return { apps, commit, toast, undo };
}
