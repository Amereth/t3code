import { layerSigner } from "@t3tools/client-runtime/dpop-signer";
import * as Effect from "effect/Effect";

import { t3Platform } from "../platform/native.ts";
import { makeLoadOrCreateProofKey } from "./dpop.ts";

// The Keychain-backed key reports as "expo-secure-store", the only native store the contract names.
export const layer = layerSigner({
  keyStore: "expo-secure-store",
  loadOrCreateKey: Effect.suspend(() => makeLoadOrCreateProofKey(t3Platform())),
});
