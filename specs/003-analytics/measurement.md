# 003 Analytics: measurement

## Before release

| Check | Covers | How |
| --- | --- | --- |
| Nothing loads without an ID | R4 | `npm test` |
| Spice and order events are recorded | R2 | `npm test` |
| Personal details are never in an event | R3 | `npm test` |

## After release

| Measure | Where we read it | Target |
| --- | --- | --- |
| A test visit and test order appear | Analytics, Realtime | Within a few minutes |
| WhatsApp orders compared with `generate_lead` | WhatsApp and Analytics | Checked weekly |
