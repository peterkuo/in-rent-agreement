# LAW-SPEC: India Residential Rent Agreement, MTA Deposit Cap & Sec 194-IB Rent TDS (2% Over ₹50k/mo) (`in-rent-agreement`)

## 1. Metadata & Effective Window
- **App Slug**: `in-rent-agreement`
- **Jurisdiction**: India (IN — Income Tax Department / MoHUA Model Tenancy Act)
- **Statute / Scheme**: Income Tax Act Section 194-IB (Amended Effective 1 Oct 2024 – 2026: 2% TDS When Monthly Rent > ₹50,000, Reduced From 5%; 20% Without Landlord PAN) & Model Tenancy Act 2021 Deposit Caps (Max 2 Months Residential / 6 Months Commercial)
- **Active Law Window**: `2024-10-01` to `2027-03-31`
- **Review Due (`reviewDue`)**: `2027-04-01`
- **Currency & Rounding**: INR (₹); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `DRAFT`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Income Tax Department of India (incometaxindia.gov.in) | Section 194-IB TDS on Rent by Individuals/HUF (> ₹50,000/month -> 2% TDS eff. 1 Oct 2024; 20% if No PAN; Form 26QC) | https://www.incometaxindia.gov.in/ |
| S2 | Ministry of Housing & Urban Affairs (MoHUA) | Model Tenancy Act, 2021 — Section 11 Security Deposit Caps (Max 2 Months Residential / 6 Months Non-Residential) | https://mohua.gov.in/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `monthlyRentInr` | number | `> 0` | `60000` | Monthly residential or commercial rent in INR (`> ₹50,000` triggers Sec 194-IB TDS). |
| `leaseMonths` | integer | `1..12` | `12` | Number of months rented in the financial year (typically `11` or `12`). |
| `propertyCategory` | enum | `residential` \| `commercial` | `residential` | MTA deposit cap: `2` months (`residential`), `6` months (`commercial`). |
| `landlordPanProvided` | boolean | `true` \| `false` | `true` | `true` -> `2%` TDS; `false` -> `20%` TDS (capped at last month's rent). |

### 3.2 Core Statutory Constants (2026, S1, S2)
1. **Section 194-IB Threshold**: **`monthlyRentInr > ₹50,000`** (`<= ₹50,000` -> `₹0` TDS).
2. **Section 194-IB TDS Rate**: **`2%`** (`0.02`) of total rent for the financial year (reduced from `5%` eff. 1 Oct 2024); **`20%`** without PAN.
3. **Model Tenancy Act Deposit Cap**: **`2 × monthlyRentInr`** (residential) / **`6 × monthlyRentInr`** (commercial).

### 3.3 Exact Calculation Algorithm
```text
annualRentInr = round2(monthlyRentInr * leaseMonths)
tdsApplicable = (monthlyRentInr > 50000)
tdsRate = landlordPanProvided ? 0.02 : 0.20
tds194IbInr = tdsApplicable ? round2(annualRentInr * tdsRate) : 0
mtaDepositCapInr = round2(monthlyRentInr * ((propertyCategory == 'commercial') ? 6 : 2))
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Monthly rent ₹50,000 exact, 12m -> NOT > ₹50,000 -> ₹0 TDS; MTA residential cap ₹1,00,000)**: `monthlyRentInr=50000, leaseMonths=12, propertyCategory=residential, tdsApplicable=false, tds194IbInr=0, mtaDepositCapInr=100000` (S1, S2).
2. **Case 2 (Monthly rent ₹60,000, 12m, PAN provided -> 2% on ₹7,20,000 = ₹14,400.00 TDS)**: `monthlyRentInr=60000, leaseMonths=12, landlordPanProvided=true, tdsApplicable=true, tds194IbInr=14400` (S1).
3. **Case 3 (11-month agreement at ₹80,000/mo, PAN provided -> 2% on ₹8,80,000 = ₹17,600.00 TDS)**: `monthlyRentInr=80000, leaseMonths=11, landlordPanProvided=true, tds194IbInr=17600` (S1).
4. **Case 4 (Commercial rent ₹1,00,000/mo -> MTA commercial deposit cap 6m = ₹6,00,000)**: `monthlyRentInr=100000, propertyCategory=commercial, mtaDepositCapInr=600000` (S2).
5. **Case 5 (Monthly rent ₹60,000, 12m, NO PAN -> 20% penal TDS rate = ₹1,44,000 [capped at last month rent ₹60,000 under Sec 194-IB(4)])**: `monthlyRentInr=60000, leaseMonths=12, landlordPanProvided=false, tdsApplicable=true` (S1).

## 5. Uncertainties & Open Questions
- Runtime discrepancy (`MISMATCH`, `HIGH`): `calc.js` matches post-Oct-2024 `2%` Sec 194-IB rate and `>₹50,000` threshold (Cases 1–3), but `calc.js` and `app.js` restrict `termMonths` to `11` or `12`, never display `tdsTotal`, and omit commercial 6-month MTA cap (Case 4) and no-PAN `20%` penal TDS rate (Case 5).

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified India Sec 194-IB rent TDS (2% over ₹50,000/mo eff. Oct 2024) and Model Tenancy Act deposit caps (2m residential / 6m commercial) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T4-B7 IN-IT | `implementation-bug` | MISMATCH (HIGH): calc.js matches 2% Sec 194-IB on Cases 1-3, but omits commercial 6-month MTA cap (Case 4) and no-PAN 20% TDS rate (Case 5). | S1, S2 |
