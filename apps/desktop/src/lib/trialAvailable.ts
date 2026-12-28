/** Trial countdowns and notices only belong to a build with paid features. */
import { pro } from "./pro";

export function trialUiAvailable(): boolean {
  return pro !== null;
}
