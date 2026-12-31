# LAW-SPEC: India Rent Agreement, MTA Deposit Cap & Sec 194-IB Rent TDS (2% / 20% No-PAN Over ₹50k/mo) (`in-rent-agreement`)

## 1. Metadata & Effective Window
- **App Slug**: `in-rent-agreement`
- **Jurisdiction**: India (IN — Income Tax Department / MoHUA Model Tenancy Act)
- **Statute / Scheme**: Income Tax Act Section 194-IB (Amended Effective 1 Oct 2024 – 2026: 2% TDS When Monthly Rent > ₹50,000, Reduced From 5%; Section 206AA 20% Without Landlord PAN, Capped at Last Month's Rent Under Section 194-IB(4)) & Model Tenancy Act 2021 Section 11 Security Deposit Caps (Max 2 Months Residential / 6 Months Commercial)
- **Active Law Window**: `2024-10-01` to `2027-03-31`
- **Review Due (`reviewDue`)**: `2027-04-01`
- **Currency & Rounding**: INR (₹); exact integer paise (1 INR = 100 paise) rounded `HALF_UP` to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Income Tax Department of India (incometaxindia.gov.in) | Section 194-IB TDS on Rent by Individuals/HUF (> ₹50,000/month -> 2% TDS eff. 1 Oct 2024; Sec 206AA 20% if No PAN capped at last month's rent under Sec 194-IB(4); Form 26QC) | https://www.incometaxindia.gov.in/ |
| S2 | Ministry of Housing & Urban Affairs (MoHUA) | Model Tenancy Act, 2021 — Section 11 Security Deposit Caps (Max 2 Months Residential / 6 Months Non-Residential / Commercial) | https://mohua.gov.in/ |
| S3 | Legislative Department, Ministry of Law & Justice (India Code) | The Registration Act, 1908 — Section 17 (Compulsory registration for leases of 12 months or more; 11-month Leave & License exempt) | https://www.indiacode.nic.in/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `monthlyRentInr` | money (INR) | `1.00 .. 10000000.00` | `60000.00` | Monthly residential or commercial rent in INR (ungrouped, ≤ 2 decimal places; `> ₹50,000.00` triggers Sec 194-IB TDS). |
| `leaseMonths` | integer | `1 .. 12` | `12` | Number of months rented in the financial year (`11` = exempt from Reg. Act s.17; `12` = compulsory registration). |
| `propertyCategory` | enum | `residential` \| `commercial` | `residential` | MTA Section 11 deposit cap: `2` months (`residential`), `6` months (`commercial`). |
| `landlordPanProvided` | enum | `true` \| `false` | `true` | `true` -> `2%` TDS; `false` -> `20%` Sec 206AA penal TDS, capped at last month's rent under Sec 194-IB(4). |
| `depositMonths` | integer | `0 .. 12` | `2` | Actual security deposit demanded by landlord in months of rent (compared against MTA statutory cap). |
| `annualEscalationPct` | integer | `0 .. 20` | `5` | Annual rent escalation percentage (0%–20%) for Year-2 monthly rent projection. |

### 3.2 Core Statutory Constants (2026, S1, S2, S3)
1. **Section 194-IB Threshold**: **`monthlyRentInr > ₹50,000.00`** (`<= ₹50,000.00` -> `₹0.00` TDS).
2. **Section 194-IB TDS Rate**: **`2%`** (`0.02`) of total rent for the financial year when landlord PAN is furnished (reduced from `5%` eff. 1 Oct 2024); **`20%`** (`0.20`) under Section 206AA when landlord PAN is not furnished, **capped at 1 month's rent (`monthlyRentInr`) under Section 194-IB(4)**.
3. **Model Tenancy Act Section 11 Deposit Cap**: **`2 × monthlyRentInr`** (residential) / **`6 × monthlyRentInr`** (commercial / non-residential).
4. **Registration Act Section 17 Threshold**: **`leaseMonths >= 12`** triggers compulsory registration (`1..11` months generally exempt from compulsory registration).

### 3.3 Exact Calculation Algorithm (Integer Paise, `HALF_UP`)
```text
annualRentInr        = monthlyRentInr * leaseMonths
tdsApplicable        = (monthlyRentInr > 50000.00)
tdsRatePct           = (landlordPanProvided == "true") ? 2 : 20
rawTdsInr            = tdsApplicable ? roundHalfUp(annualRentInr * tdsRatePct / 100) : 0
tdsCappedByLastMonth = tdsApplicable && (landlordPanProvided == "false") && (rawTdsInr > monthlyRentInr)
tds194IbInr          = tdsCappedByLastMonth ? monthlyRentInr : rawTdsInr
netLastMonthRentInr  = monthlyRentInr - tds194IbInr
mtaCapMonths         = (propertyCategory == "commercial") ? 6 : 2
mtaDepositCapInr     = monthlyRentInr * mtaCapMonths
actualDepositInr     = monthlyRentInr * depositMonths
exceedsMtaCap        = (actualDepositInr > mtaDepositCapInr)
excessOverMtaInr     = exceedsMtaCap ? (actualDepositInr - mtaDepositCapInr) : 0
upfrontMoveInInr     = monthlyRentInr + actualDepositInr
year2MonthlyRentInr  = roundHalfUp(monthlyRentInr * (100 + annualEscalationPct) / 100)
registrationRequired = (leaseMonths >= 12)
```

## 4. Independent Ground-Truth Spot Checks (6 Cases)
1. **Case 1 (Monthly rent ₹50,000 exact, 12m -> NOT > ₹50,000 -> ₹0 TDS; MTA residential cap ₹1,00,000)**: `monthlyRentInr=50000.00, leaseMonths=12, propertyCategory=residential, landlordPanProvided=true` -> `tdsApplicable=false, tds194IbInr=0.00, mtaCapMonths=2, mtaDepositCapInr=100000.00` (S1, S2).
2. **Case 2 (Monthly rent ₹60,000, 12m, PAN provided -> 2% on ₹7,20,000 = ₹14,400.00 TDS)**: `monthlyRentInr=60000.00, leaseMonths=12, landlordPanProvided=true` -> `annualRentInr=720000.00, tdsApplicable=true, tdsRatePct=2, rawTdsInr=14400.00, tds194IbInr=14400.00, netLastMonthRentInr=45600.00` (S1).
3. **Case 3 (11-month agreement at ₹80,000/mo, PAN provided -> 2% on ₹8,80,000 = ₹17,600.00 TDS; Reg. Act s.17 exempt)**: `monthlyRentInr=80000.00, leaseMonths=11, landlordPanProvided=true` -> `annualRentInr=880000.00, tds194IbInr=17600.00, registrationRequired=false` (S1, S3).
4. **Case 4 (Commercial rent ₹1,00,000/mo -> MTA commercial deposit cap 6m = ₹6,00,000.00)**: `monthlyRentInr=100000.00, leaseMonths=12, propertyCategory=commercial, depositMonths=6` -> `mtaCapMonths=6, mtaDepositCapInr=600000.00, exceedsMtaCap=false, excessOverMtaInr=0.00` (S2).
5. **Case 5 (Monthly rent ₹60,000, 12m, NO PAN -> 20% raw TDS ₹1,44,000.00 capped at last month's rent ₹60,000.00 under Sec 194-IB(4))**: `monthlyRentInr=60000.00, leaseMonths=12, landlordPanProvided=false` -> `tdsApplicable=true, tdsRatePct=20, rawTdsInr=144000.00, tdsCappedByLastMonth=true, tds194IbInr=60000.00, netLastMonthRentInr=0.00` (S1).
6. **Case 6 (Short 3-month tenancy at ₹60,000/mo, NO PAN -> 20% raw TDS ₹36,000.00 < ₹60,000.00 -> NOT capped)**: `monthlyRentInr=60000.00, leaseMonths=3, landlordPanProvided=false` -> `annualRentInr=180000.00, rawTdsInr=36000.00, tdsCappedByLastMonth=false, tds194IbInr=36000.00, netLastMonthRentInr=24000.00` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified India Sec 194-IB rent TDS (2% over ₹50,000/mo eff. Oct 2024) and Model Tenancy Act deposit caps (2m residential / 6m commercial) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T4-B7 IN-IT | `implementation-bug` | MISMATCH (HIGH): calc.js matches 2% Sec 194-IB on Cases 1-3, but omits commercial 6-month MTA cap (Case 4) and no-PAN 20% TDS rate (Case 5). | S1, S2 |
| 2026-12-31 | antigravity-t1-upgrade | `verified-enacted-in-force` | Fixed commercial 6-month MTA deposit cap (Case 4) and no-PAN 20% Sec 206AA TDS with Sec 194-IB(4) last-month-rent cap (Cases 5–6); upgraded to calculator-kit v1.2 single-engine descriptor with 34 hand-calculated Oracles. | S1, S2, S3 |
