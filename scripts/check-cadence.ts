import { cadenceKey } from "../src/domain/cadence";
import { HOUSE } from "../src/domain/house";

const keys = HOUSE.map((resident) => cadenceKey(resident.cadence));
if (keys.some((key) => key.length === 0) || new Set(keys).size !== keys.length) {
  console.error("Every jack needs a unique non-empty cadence.");
  process.exit(1);
}
