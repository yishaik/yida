# יידה · Yida

A 5-minute Hebrew **§11 notice** generator for Israeli small businesses.

Not a lawyer. Not a GDPR policy. Not a claim that the customer is compliant.

## What V1 is

1. A filled-in Hebrew notice under Protection of Privacy Law **§11** (as expanded by Amendment 13).
2. A 4-line WhatsApp pin.
3. A one-page drawer file (`מסמך הגדרות מאגר`).

No cookie banner. No DPO. No consent log. Those are later.

## Facts locked in the copy (do not invent more law)

Source: [Simple Web guide](https://www.simple-web.co.il/blog/privacy-law-amendment-13-business-guide), updated July 2026.

- Amendment 13 in force **14 Aug 2025**.
- §11 notice: purpose; required vs voluntary; controller identity; who may receive the data; access/correction rights (§§13–14).
- Deletion only if the data is wrong / incomplete / unclear / outdated — **not** a GDPR right to be forgotten. **No** data portability.
- No minimum size: a contact form with 50 leads still counts.
- Fine structure as that guide states it: ₪50 per person not given the §11 notice, floor ₪30,000. Labelled as a **public guide’s reading of §23כו**, not a judgment.
- Agencies advertise basic site adaptation at ₪2,500–5,000. Our **₪249** is arithmetic vs that list, not a market study.

## Run locally

```bash
cd yida
python3 -m http.server 8765
```

Open http://127.0.0.1:8765/

Works as plain files too (`index.html`). All generation is in-browser. No backend, no keys.

## Files

- `index.html` — landing + form + outputs
- `notice.html` — shareable notice from the URL hash
- `app.js` — form, Hebrew notice, WhatsApp pin, drawer file
- `styles.css` — paper / navy ink

## Price (demo)

₪249 one-time for the files. Tonight the generator is free (demo). No Bit, no card.

Tel Aviv · 2026 · This is not legal advice.
