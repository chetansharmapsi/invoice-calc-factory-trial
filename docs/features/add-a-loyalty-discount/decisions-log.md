## 2026-11-30 — questions from stage groom

1. What is the loyalty discount: a percentage (of the subtotal, or of the amount after the bulk discount) or a fixed amount, and does it have a minimum invoice size?
2. When an invoice is both loyal and large enough for the bulk discount, do both discounts apply? If so, is loyalty calculated on the subtotal or on the amount after the bulk discount?
3. Should `discountCents` keep meaning the bulk discount only (with a new field such as `loyaltyDiscountCents`), or become the total of all discounts?
4. What does the invoice input look like (for example `loyaltyCustomer: true`), and should a value that is not a boolean throw an error?

**chetansharmapsi** (2026-11-30T09:04:51.733Z):

> Loyalty discount:

