import type { DestinationData } from "@/features/estimator/engine/types";

import { bali } from "./bali";
import { thailand } from "./thailand";

export const destinations: Record<string, DestinationData> = { bali, thailand };
