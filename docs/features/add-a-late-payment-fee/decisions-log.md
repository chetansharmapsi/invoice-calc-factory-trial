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

## 2026-12-11 — questions from stage groom

1. Answer 1 said 'flat amount in cents' and answer 4 said 'fee grows with days late, with a cap'. What is the flat amount per day late, in cents?
2. What is the cap on the late fee, in cents (or as a maximum number of days charged)?
3. What should calculateInvoice do when no payment date is given? Treat the invoice as not late, or refuse it with an error? Also, should it refuse a payment date before the due date, or a malformed date?
4. How are days late counted? Calendar days between due date and payment date, with the due date given as a date (YYYY-MM-DD) with no time zone? Is paying one day after the due date 1 day late?
5. Because the fee gets no separate field or summary line, the text summary would show Subtotal, Tax and Total that do not add up whenever a fee applies. Is that acceptable, or should formatInvoiceSummary also show the fee?

**chetansharmapsi** (2026-12-11T10:57:54.511Z):

> 1. Answer 1 said 'flat amount in cents' and answer 4 said 'fee grows with days late, with a cap'. What is the flat amount per day late, in cents?
> Answer: as per your recommendation
> 
> 2. What is the cap on the late fee, in cents (or as a maximum number of days charged)?
> Answer: as per your recommendation
> 
> 3. What should calculateInvoice do when no payment date is given? Treat the invoice as not late, or refuse it with an error? Also, should it refuse a payment date before the due date, or a malformed date?
> Answer: Dates optional; no payment date means no fee
> 
> 4. How are days late counted? Calendar days between due date and payment date, with the due date given as a date (YYYY-MM-DD) with no time zone? Is paying one day after the due date 1 day late?
> Answer: Whole calendar days, dates as YYYY-MM-DD strings, payment 1 day after due = 1 day late
> 
> 5. Because the fee gets no separate field or summary line, the text summary would show Subtotal, Tax and Total that do not add up whenever a fee applies. Is that acceptable, or should formatInvoiceSummary also show the fee?
> Answer: Show a Late fee line in the summary only (no change to the calculateInvoice result shape)

