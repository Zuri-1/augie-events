import { useSyncExternalStore } from "react";

// Today's date in Rock Island, "YYYY-MM-DD". Null while the page is
// prerendered on the server, so screens show their loading state until the
// browser knows the date.
const today = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chicago" }).format(new Date());

const subscribe = () => () => {};

export function useToday(): string | null {
  return useSyncExternalStore(subscribe, today, () => null);
}
