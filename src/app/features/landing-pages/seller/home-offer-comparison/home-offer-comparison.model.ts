export interface HomeOffer {
  price: number;
  concessions: number;
  payoff: number;
  expenses: number;
}

export const MAX_OFFER_AMOUNT = 1_000_000_000;

export function estimateOfferNet(offer: HomeOffer): number | null {
  const amounts = [offer.price, offer.concessions, offer.payoff, offer.expenses];
  if (!amounts.every(value => Number.isFinite(value) && value >= 0 && value <= MAX_OFFER_AMOUNT
      && Math.abs(value * 100 - Math.round(value * 100)) < 0.0001)
      || offer.price < 0.01 || offer.concessions > offer.price) {
    return null;
  }
  const [price, concessions, payoff, expenses] = amounts.map(value => Math.round(value * 100));
  return (price - concessions - payoff - expenses) / 100;
}
