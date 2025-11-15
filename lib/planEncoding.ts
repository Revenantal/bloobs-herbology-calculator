import {
  compressToEncodedURIComponent,
  decompressFromEncodedURIComponent,
} from "lz-string";

export interface PlanUrlState {
  itemId: string;
  quantity: number;
}

interface EncodedPayloadV1 extends PlanUrlState {
  v: 1;
}

type EncodedPayload = EncodedPayloadV1;

export function encodePlanState(state: PlanUrlState): string {
  const payload: EncodedPayload = {
    v: 1,
    itemId: state.itemId,
    quantity: state.quantity,
  };
  const json = JSON.stringify(payload);
  return compressToEncodedURIComponent(json);
}

export function decodePlanState(encoded: string | string[] | undefined): PlanUrlState | null {
  if (!encoded || Array.isArray(encoded)) {
    return null;
  }

  try {
    let json = decompressFromEncodedURIComponent(encoded);

    // Fallback: if the value went through an extra encode/decode step in the URL,
    // try decoding once before decompressing.
    if (!json) {
      try {
        const onceDecoded = decodeURIComponent(encoded);
        json = decompressFromEncodedURIComponent(onceDecoded);
      } catch {
        // ignore and fall through
      }
    }

    if (!json) return null;

    const parsed = JSON.parse(json) as EncodedPayload;
    if (parsed.v !== 1) return null;
    if (typeof parsed.itemId !== "string") return null;
    if (typeof parsed.quantity !== "number" || !Number.isFinite(parsed.quantity)) return null;

    return {
      itemId: parsed.itemId,
      quantity: parsed.quantity,
    };
  } catch {
    return null;
  }
}
