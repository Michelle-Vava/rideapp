// Local, Canada-leaning demo places (extend as needed)
import type { Place } from "../store/tripsStore";

export const DEMO_PLACES: Place[] = [
  { id: "p-hfx", name: "Halifax", address: "Halifax, NS", lat: 44.6488, lng: -63.5752 },
  { id: "p-dtm", name: "Dartmouth", address: "Dartmouth, NS", lat: 44.6666, lng: -63.5670 },
  { id: "p-bed", name: "Bedford", address: "Bedford, NS", lat: 44.7360, lng: -63.6536 },
  { id: "p-sack", name: "Lower Sackville", address: "NS", lat: 44.7730, lng: -63.6740 },
  { id: "p-wolf", name: "Wolfville", address: "NS", lat: 45.0910, lng: -64.3605 },
  { id: "p-truro", name: "Truro", address: "NS", lat: 45.3653, lng: -63.2794 },
  { id: "p-chlt", name: "Charlottetown", address: "PE", lat: 46.2382, lng: -63.1311 },
  // keep a couple outside NS to prove it's not hard-coded to SF
  { id: "p-sj", name: "Saint John", address: "NB", lat: 45.2733, lng: -66.0633 },
  { id: "p-moncton", name: "Moncton", address: "NB", lat: 46.0878, lng: -64.7782 },
];
