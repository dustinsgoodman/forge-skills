## Summary

Price displays across the catalog, cart, checkout, invoices, gift cards, and the returns desk all depend on pricing settings for currency, tax, rounding, discounts, and other behavior.

Previously, these settings were read in several packages and many had global defaults. A page that forgot one could silently use the cart's behavior or show a price without tax.

This refactor makes those settings explicit and owned by each page:

- **Shared contracts:** Adds `packages/pricing/settings`, containing the 9 settings contracts, plain implementations, and setup helpers.
- **Typed page configuration:** Introduces line-, list-, and page-level configs so each page declares every setting it uses.
- **Page-specific behavior:** Invoices now own their settings instead of reusing the cart's, including dedicated tax rounding and refund display.
- **Simpler wiring:** Removes `PricingSettingsRelay` and the workaround from #588. Line settings now come from the page that renders them.
- **Clearer tax rules:** Separates the store's tax rule from the customer's exemption and replaces null checks with explicit capabilities such as `TaxDisplay.canShowExempt`.

Validation also uncovered and fixed missing settings for invoice refunds and pages with a single line, such as gift cards.

### Regression protection

Adds a pricing test harness that reproduces the production nesting:

`store settings → PricingPageScope → price line`

It verifies that a page's settings resolve to the same values throughout the page and that totals use the same rounding as lines. Cart, invoice, and gift card specs exercise their production configs through this harness.

### Scope and follow-ups

- Missing fields in an existing config are compile-time errors. A page that omits the entire config still fails at runtime with `E_NO_PRICING`.
- `discounts: null` intentionally leaves discounts off because the returns desk never shows them.
- Currency conversion keeps its global default for the partner API; making it required remains follow-up work.
- Per-page configs remain split across their owning packages. Moving them together and renaming the remaining `CartPrice*` exports are separate follow-ups.

## Test Plan

Ran the same targeted set of 86 cart, checkout, invoice, and gift card E2E tests against:

- [Deployed staging baseline](https://ci.example.com/runs/60601)
- [This PR's local storefront](https://ci.example.com/runs/60602)

No hard failure was unique to this branch. The gift card balance-banner failures reproduced against deployed staging and are not regressions from this PR.

Made with [Cursor](https://cursor.com)

Preview: [Staging](https://pr-606.example.com/) | [Storybook](https://pr-606.storybook.example.com/) | [Task](https://tracker.example.com/t/SHOP-606)
