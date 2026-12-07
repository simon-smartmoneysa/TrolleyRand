# TrolleyRand — Data Provider Rights Review

Review date: 7 December 2026  
Status: Research only. No provider connected, no API key created, no retailer data imported.  
Rule: Do not use any real retailer/product/price data until the rights gate below is satisfied.

## Executive decision

**No provider is cleared for production integration yet.** Loyalty Hub is the strongest candidate found so far because its published API terms expressly permit consumer-facing price-comparison and shopping-list apps, including paid products. However, its own compliance page says its supermarket prices are collected from public retailer websites, not official retailer feeds, and that it is not affiliated with the retailers. The public documents do not establish that it has permission from each retailer to license onward the underlying data for TrolleyRand's intended commercial use. This is an unresolved rights-chain question, not a conclusion that the provider is unlawful.

AZ Labs is not suitable for TrolleyRand's current legal requirement: its Grocery API FAQ says it does not provide a separate data licence from AZ Labs or the retailers and that users must not assume it grants rights over retailer content. Do not integrate it for retailer price/product data unless a separate written agreement changes that position.

Keep the application on synthetic demonstration data until a provider passes the rights gate.

## Candidate 1 — Loyalty Hub Grocery Price API

Links:
- API documentation: https://loyaltyhub.co.za/developers
- API terms: https://loyaltyhub.co.za/developers/terms
- Compliance and data handling: https://loyaltyhub.co.za/developers/compliance

What the published documents say:
- Operator is Buy It Fastest (Pty) Ltd, a South African software business.
- Coverage lists Checkers, Clicks, Dis-Chem, Makro, Pick n Pay, Shoprite and Woolworths. Coverage varies by retailer/product; SPAR is only national specials, while Boxer and Food Lover's Market are not covered.
- Price observations come from retailer public websites. The API distinguishes online, single-store and regional price bases; Checkers and Shoprite have regional options, but regional values are representative of a selected store, not guaranteed at every branch.
- API responses expose update timestamps, last-seen timestamps, product identifiers/barcodes where available, pack sizes, unit prices, promotions and price basis.
- Published terms grant a non-exclusive, non-transferable, revocable licence to use the data in the subscriber's own apps, websites and internal tools, including paid/commercial products. They explicitly permit showing prices to users and building consumer-facing price comparison, shopping-list and basket apps, even where similar to Loyalty Hub.
- Raw data may not be resold, sublicensed, published as a dataset/feed/API, or bulk-exported by users. Displaying prices for products and baskets a user is looking at is allowed.
- Current prices must be refreshed at least every 24 hours; prices older than seven days cannot be shown as current. Older displayed prices must be dated.
- Price displays must include “Prices via Loyalty Hub” close to the price, linked to Loyalty Hub, and an indicative-price disclosure.
- The terms do not grant rights to retailer names, logos, trademarks or product images. Retailer names may be used to identify the price source; other uses need separate rights.
- On account termination, raw data must be deleted within 30 days; non-reconstructive aggregates may be retained.
- Self-serve plans shown on the developer page: Free 100 calls/1,000 rows per month; Starter R199/month; Business R499/month; Scale R999/month; Feed R1,999/month. Paid plans are billed in advance. These prices/limits may change.

Assessment:
- **Commercial app display permission in the API contract: expressly stated.**
- **Authority over upstream retailer data rights: not established by the public documents reviewed.** The compliance page says the data is collected from public retailer websites and is not an official retailer feed; it also says the provider may remove a retailer's data if asked by the retailer or required by law.
- **Product images, logos and trademarks: not cleared by this API licence.**
- **Operational fit:** promising for a later server-side adapter because it provides ZAR, multiple South African retailers, timestamps, barcode matching and normalized unit-price fields. Coverage and price-basis limitations must be shown accurately.
- **Cost fit:** a free evaluation allowance is advertised, but production commercial use still requires legal clearance and a sustainable quota. No account or paid plan has been created.

Before approval, require a written response or signed agreement confirming:
1. The exact rights basis for collecting and licensing each retailer's product/price data in South Africa.
2. That Buy It Fastest has authority to grant TrolleyRand the commercial display and caching permissions in its API terms, including the right to display the data to TrolleyRand users and paid subscribers.
3. Whether retailer terms, access restrictions, database rights, copyright, contractual restrictions or takedown requests affect each retailer's data.
4. Whether barcode/GTIN, product names, pack sizes, categories, promotion data and historical observations are covered, separately from images/logos.
5. Permitted retention, refresh, cache, backup, analytics, user exports, attribution and deletion requirements.
6. Whether the licence survives provider termination for derived metrics and user-facing history, and what must be deleted.
7. Indemnity, liability, notice period, service availability and retailer-removal procedures.
8. Whether a signed agreement can expressly warrant the authority to license these rights, and provide a remedy if that warranty is incorrect.

No email has been sent; these are questions to use only if the user later authorizes provider contact.

## Candidate 2 — AZ Labs Grocery API

Links:
- Product/API information: https://azlabs.co.za/products/grocery-api
- Pricing: https://azlabs.co.za/pricing

What the published documents say:
- The service exposes grocery price search and comparison across South African retailers, with published coverage varying by plan and region.
- Its FAQ states that the API does not come with a data licence from AZ Labs or the retailers and that it does not grant rights over retailer content. The service describes public retail prices as pass-through data and its paid fees as payment for proprietary compute/normalization.
- It is not affiliated with or endorsed by the supermarket chains.
- Pricing and coverage shown on public pages may change; the free allowance is for low-volume evaluation, while higher plans are priced in USD.

Assessment:
- **Does not meet TrolleyRand's data-rights requirement on the public terms reviewed.**
- Do not integrate retailer product/price data from this source unless a new written licence or retailer-authorized data agreement is supplied and reviewed.
- Do not assume that public availability, an API response, a free tier or a paid compute subscription grants rights to republish retailer data.

## Release gate for any provider

Before real data can be enabled, the project must have:
- A written contract/licence or verifiable public licence that covers the actual commercial consumer-comparison use and the provider's authority over the underlying data.
- A retailer-by-retailer and field-by-field permission matrix.
- Confirmed territory, fields, refresh cadence, caching, retention, attribution, end-user display, export restrictions, termination and takedown rules.
- A compliant server-side integration with API keys kept out of browser code.
- Tests for stale/missing prices, regional basis, stock unknown, loyalty prices, promotions, product identity and unit normalization.
- POPIA, CPA, ECT Act, intellectual-property and privacy review before public release.

Until then, all catalogue entries and prices in TrolleyRand remain synthetic fictional examples.
