# Sales playbook — Wedding Guest Manager

Prices below are the defaults on the landing page (`src/lib/plans.ts` → `PRICING`). Change them there.

## What you are selling (one line)
"Aapke guests ka final count + veg/non-veg number, WhatsApp pe peeche padhe bina."

## Who pays, and how much
| Segment | Pain | Offer | Price |
|---|---|---|---|
| Wedding planners / agencies (best) | Every client = 300+ guests to chase; they repeat every month | Agency plan, 10 weddings at once | ₹14,999/month (or ₹1,499 per wedding) |
| Couples / families | One-time, high stress, 2–3 months before the wedding | Premium | ₹4,999 per wedding |
| Small functions (roka, engagement) | Under 150 guests | Starter | ₹1,999 per wedding |

Planners first: one planner doing 2 weddings a month pays you the same as 6 families, and renews without a new sale.

## Realistic targets
- 10 planners × ₹14,999 = ₹1,49,990 / month recurring.
- Plus 20 couples a month × ₹4,999 = ₹99,980.
- Wedding season is Oct–Feb and Apr–Jun: sell hardest 2–3 months before.

## Where to find buyers (first 30 days)
1. **Instagram**: search "wedding planner <your city>", "destination wedding planner", "décor". DM + comment on reels. Tier-2 cities (Jaipur, Udaipur, Lucknow, Indore, Surat) have less competition.
2. **Google Maps**: search "wedding planner near me" for your city; call/WhatsApp the listed number.
3. **Caterers & decorators**: they meet every family. Offer ₹500–₹1,000 per referred wedding.
4. **Banquet halls / venues**: tell them guests' head-count and food count reaches them early.
5. **Local Facebook / WhatsApp groups**: "Wedding planners of <city>", bride-to-be groups.
6. **Wedding fairs / bridal expos**: a table with a QR to the demo form.

## First message (WhatsApp / Instagram DM)
> Hi <name>, aap <city> mein weddings plan karte hain. Hum ek tool bana rahe hain jisme har guest ko personal invitation link jaata hai, wo RSVP + veg/non-veg khud bhar deta hai, aur aapko live count dikhta hai. Kya main aapko 10 minute mein ek sample wedding dikha sakta hoon? Free hai.

## The 10-minute demo
1. Open the sample wedding (Aarav & Ananya). Show the dashboard (counts, veg/non-veg).
2. Open a guest's link on your phone → RSVP in front of them. This is the "wow" moment.
3. Show the live page updating, then CSV export "for the caterer".
4. Create their account on the spot (Admin → New client), give them a **free trial wedding** (25 guests).
5. Ask: "Aapka agla wedding kab hai? Usi ko is pe chala dete hain."

## Pricing tactics
- **Free trial = 25 guests.** They feel it work, then hit the limit while real guests are waiting. Upgrade then.
- **Planner pilot**: first wedding free, in exchange for a testimonial and a referral.
- Don't discount the Premium plan; give extra value (bulk import done by you) instead.
- Clients can sign up and pay themselves (Billing page: UPI, card, netbanking; Agency by monthly auto-debit).
  For someone who pays you by UPI directly, upgrade them by hand (Admin → client → plan, or "Agency paid until").

## Follow-up rhythm
Day 0 demo → Day 1 WhatsApp "trial ready" → Day 3 check-in → Day 7 "kitne guests add hue?" → at limit: upgrade message. Track all of it in Admin → Leads.

## Be honest in the pitch
- The app **does not send WhatsApp messages itself**. It opens WhatsApp with a ready message and you/they tap Send. Say this up front; it is a feature (no ban risk, no per-message cost).
- Don't promise features that are not built yet (see "Next builds").

## Next builds that raise revenue
1. ~~Razorpay checkout + self-signup~~ (done), email confirmation + forgot password (done; needs an email provider before going live), ~~GST invoices~~ (done: automatic, printable, CSV for the CA). Planners ask for a proper invoice; say yes.
2. Official WhatsApp Business API sending (needs a Meta-approved number; can be sold as an add-on).
3. ~~Planner white-label~~ (done: their logo and name on guest invitations, Agency only). Use it in the planner pitch:
   every guest at every wedding sees the planner's name and number.
4. Seating chart / table assignment.
