import { router, type Href } from 'expo-router';

/** Goes back, or to `fallback` when there is nothing to go back to (for example on the web after a reload). */
export function goBack(fallback: Href): void {
  if (router.canGoBack()) router.back();
  else router.replace(fallback);
}
