import { useApplications } from "./useApplications.js";

// Compatibility hook used by the tracker feature modules. The underlying
// state lives in useApplications, so this delegates to it.
export function useTracker() {
  return useApplications();
}

export { useApplications };
export default useTracker;
