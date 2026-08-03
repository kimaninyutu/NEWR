export interface CardFundingPayload {
  currency: string;
  amount: string;
  card_number: string;
  card_holder_name: string;
  expiry: string;
  cvc: string;
}

interface FakeApiResponse<T> {
  data: { status: "success"; message: string; data: T };
}

const fakeDelay = <T,>(data: T, ms = 500): Promise<FakeApiResponse<T>> =>
  new Promise((resolve) =>
    setTimeout(() => resolve({ data: { status: "success", message: "", data } }), ms),
  );

/**
 * No card-funding endpoint exists on the business backend yet — this mirrors
 * the shape a real service would return (see the invoice public-payment card
 * flow for the closest precedent) so the UI can be built now and swapped for
 * a real service later.
 */
export const fakeCardFundingApi = {
  initiateFunding: (payload: CardFundingPayload) =>
    fakeDelay(
      { transaction_id: `card_fund_${Date.now()}`, status: "processing", currency: payload.currency },
      1800,
    ),
};
