import type { AltitudeProfile } from "./altitude-profile";
import { elevationChangeOf } from "./elevation-change";
import type { ReliefClass } from "./relief-class";
import type { RouteRelief } from "./route-description";
import { RELIEF_CLASS_FROM_GAIN_PER_KM } from "./route-thresholds";

const reliefClassOf = (gainPerKm: number): ReliefClass =>
  RELIEF_CLASS_FROM_GAIN_PER_KM.find(({ from }) => gainPerKm >= from)?.class ??
  "flat";

/** Relief of a Route of `distance` meters; unknown without a profile. */
export const routeReliefOf = (
  profile: AltitudeProfile | undefined,
  distance: number
): RouteRelief => {
  if (!profile) return { status: "unknown" };
  const { gain, loss } = elevationChangeOf(profile.altitudes);
  const gainPerKm = gain / (distance / 1000);
  return {
    status: "known",
    gain,
    loss,
    gainPerKm,
    class: reliefClassOf(gainPerKm),
  };
};
