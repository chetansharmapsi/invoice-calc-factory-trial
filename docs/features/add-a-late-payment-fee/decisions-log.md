## 2026-12-10 — questions from stage groom

1. How is the late fee calculated: a flat amount, a percentage, or something else? What is the value, and what is it applied to (subtotal, amount after discount, or total with tax)?
2. What makes an invoice 'paid late'? Which dates does the library receive (due date and payment date), and is there a grace period? What happens when the invoice is still unpaid past its due date?
3. Is the late fee itself taxed? In the order of calculation, does it go before tax (and so affect tax) or after tax (and so leave tax unchanged)?
4. Is the fee fixed, or does it grow with how late the payment is (for example per day or per month)? Is there a cap?
5. Should the late fee be shown on the invoice as its own amount (a new field in the calculateInvoice result and a line in the text summary), as discounts are?
6. Who owns this rule (billing team?), and should it be added to docs/domain/pricing-rules.md? The factory cannot write business rules itself.

**chetansharmapsi** (2026-12-10T15:07:57.256Z):

> 1. How is the late fee calculated: a flat amount, a percentage, or something else? What is the value, and what is it applied to (subtotal, amount after discount, or total with tax)?
> Answer: Flat amount in cents
> 
> 2. What makes an invoice 'paid late'? Which dates does the library receive (due date and payment date), and is there a grace period? What happens when the invoice is still unpaid past its due date?
> Answer: Late = payment date after due date, no grace period
> 
> 3. Is the late fee itself taxed? In the order of calculation, does it go before tax (and so affect tax) or after tax (and so leave tax unchanged)?
> Answer: Added after tax, not taxed
> 
> 4. Is the fee fixed, or does it grow with how late the payment is (for example per day or per month)? Is there a cap?
> Answer: Fee grows with days late, with a cap
> 
> 5. Should the late fee be shown on the invoice as its own amount (a new field in the calculateInvoice result and a line in the text summary), as discounts are?
> Answer: No, only included in the total
> 
> 6. Who owns this rule (billing team?), and should it be added to docs/domain/pricing-rules.md? The factory cannot write business rules itself.
> Answer: Agent suggests: Billing team confirms the rule and updates docs/domain/pricing-rules.md. Why: The file says 'Owner: billing team. These are the rules the business has agreed. Code follows this file.'

