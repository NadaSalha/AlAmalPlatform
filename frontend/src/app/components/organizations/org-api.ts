/**
 * Organization portal API actions.
 *
 * Each function performs exactly the request(s) the original components made
 * (same endpoints, methods and payload fields) — only centralised here so the
 * redesigned pages share one implementation.
 */
import { API_BASE } from "@/lib/api";
import type { InventoryItem, OrgRequest } from "@/types/organization-portal";

async function ensureOk(res: Response) {
  if (!res.ok) throw new Error((await res.text()) || `HTTP ${res.status}`);
  return res;
}

function updateStatus(id: number, body: Record<string, unknown>) {
  return fetch(`${API_BASE}/api/requests/${id}/status`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).then(ensureOk);
}

/** Take a request from the open queue (PENDING → INPROGRESS, assigned to org). */
export function acceptRequest(id: number, orgId: string | number) {
  return updateStatus(id, { status: "INPROGRESS", inventory_id: undefined, organization_id: orgId });
}

/** Return a request to the open queue (unassign from this organization). */
export function releaseRequest(id: number) {
  return updateStatus(id, { status: "PENDING", organization_id: null });
}

/** Decline a request after review. The patient can edit and resubmit. */
export function rejectRequest(id: number) {
  return updateStatus(id, { status: "REJECTED" });
}

/**
 * Grant a prosthetic: mark the request COMPLETED with the inventory item,
 * then decrement that item's quantity (original two-step flow).
 */
export async function grantProsthetic(request: OrgRequest, item: InventoryItem) {
  await updateStatus(request.id, { status: "COMPLETED", inventory_id: item.id });
  await updateInventory(item, { quantity: Math.max(0, item.quantity - 1) });
}

/* ------------------------------------------------------------------------- */

export function createInventoryItem(input: {
  name: string;
  orgId: string | number;
  details: Record<string, string>;
  quantity: number;
}) {
  return fetch(`${API_BASE}/api/prosthetics/create`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: input.name,
      org_id: input.orgId,
      details: input.details,
      quantity: Number(input.quantity),
    }),
  }).then(ensureOk);
}

export function updateInventory(
  item: InventoryItem,
  updates: { name?: string; details?: Record<string, unknown>; quantity?: number }
) {
  return fetch(`${API_BASE}/api/prosthetics/update`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      oldName: item.name,
      details: item.details,
      newName: updates.name ?? item.name,
      newDetails: updates.details ?? item.details,
      quantity: updates.quantity ?? item.quantity,
    }),
  }).then(ensureOk);
}

export function deleteInventoryItem(item: InventoryItem, count?: number) {
  return fetch(`${API_BASE}/api/prosthetics/delete`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: item.name,
      details: item.details,
      // The API deletes up to `count` matching rows; never send 0 (which
      // would delete nothing for an out-of-stock line).
      count: count ?? Math.max(1, Number(item.quantity) || 0),
    }),
  }).then(ensureOk);
}

export function deleteCampaign(id: number) {
  return fetch(`${API_BASE}/api/campaigns/${id}`, { method: "DELETE" }).then(ensureOk);
}

/** True when two detail objects describe the same variant. */
export function isSameDetails(a?: Record<string, unknown> | null, b?: Record<string, unknown> | null) {
  const ka = Object.keys(a ?? {});
  const kb = Object.keys(b ?? {});
  if (ka.length !== kb.length) return false;
  return ka.every((key) => String((a ?? {})[key]) === String((b ?? {})[key]));
}
