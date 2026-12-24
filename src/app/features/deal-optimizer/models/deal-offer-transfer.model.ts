import type { DealScenarioKind } from './deal-optimizer.model';
export const OFFER_TRANSFER_STATES = ['AK', 'AL', 'AR', 'AZ', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA', 'IA', 'ID', 'IL', 'IN', 'KS', 'KY', 'LA', 'MD', 'ME', 'MI', 'MN', 'MO', 'MS', 'MT', 'NC', 'ND', 'NE', 'NH', 'NM', 'NV', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC', 'SD', 'TN', 'TX', 'UT', 'VA', 'VT', 'WA', 'WI', 'WV', 'WY'] as const;
export type PilotOfferState = typeof OFFER_TRANSFER_STATES[number];
export function isOfferTransferState(code: string): code is PilotOfferState { return (OFFER_TRANSFER_STATES as readonly string[]).includes(code); }
export interface DealOfferTransfer {
  readonly listingId: string;
  readonly state: PilotOfferState;
  readonly strategy: DealScenarioKind;
  readonly purchasePriceInCents: number;
  readonly closingCostCreditInCents: number;
  readonly buydownSubsidyInCents: number;
}
export type TransferResult = { supported: true; terms: DealOfferTransfer } | { supported: false; reason: string };
