/**
 * In-memory store for heavy original customer files & generated Layout.json payloads
 * attached to Photo Frame cart items so we NEVER exceed localStorage quotas.
 */

export interface StoredFrameOriginalFile {
  slotId: string;
  slotLabel: string;
  file: File;
  fileName: string;
  mimeType: string;
  size: number;
}

export interface StoredFrameOrderBundle {
  cartItemId: string;
  layoutId: string;
  layoutSku: string;
  layoutName: string;
  sizeId: string;
  widthIn: number;
  heightIn: number;
  dpi: number;
  bleedIn: number;
  frameColor: string;
  previewDataUrl: string; // Clean un-framed preview PNG for Drive
  layoutJson: Record<string, unknown>;
  originals: StoredFrameOriginalFile[];
}

const bundleStore = new Map<string, StoredFrameOrderBundle>();

export function saveFrameBundle(bundle: StoredFrameOrderBundle): void {
  bundleStore.set(bundle.cartItemId, bundle);
}

export function getFrameBundle(cartItemId: string): StoredFrameOrderBundle | undefined {
  return bundleStore.get(cartItemId);
}

export function removeFrameBundle(cartItemId: string): void {
  bundleStore.delete(cartItemId);
}

export function clearFrameBundles(): void {
  bundleStore.clear();
}

export function getBundlesForCart(cartItemIds: string[]): StoredFrameOrderBundle[] {
  const results: StoredFrameOrderBundle[] = [];
  cartItemIds.forEach(id => {
    const found = bundleStore.get(id);
    if (found) results.push(found);
  });
  return results;
}
