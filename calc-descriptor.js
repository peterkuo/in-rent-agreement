'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "in-rent-agreement",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "IN",
    "jurisdiction": "India — Income Tax Department & MoHUA Model Tenancy Act",
    "taxYear": 2026,
    "effectiveFrom": "2024-10-01",
    "effectiveTo": "2027-03-31",
    "reviewDue": "2027-04-01",
    "authority": "Income Tax Department of India & Ministry of Housing and Urban Affairs (MoHUA)",
    "officialUrl": "https://www.incometaxindia.gov.in/",
    "checkedAt": "2026-12-31",
    "timeZone": "Asia/Kolkata",
    "sources": [
      "Income Tax Act, 1961 — Section 194-IB (eff. 1 Oct 2024): 2% TDS when monthly rent > INR 50,000; Section 206AA 20% rate without landlord PAN, capped at last month's rent under Section 194-IB(4) (Form 26QC).",
      "Model Tenancy Act, 2021 (MoHUA) — Section 11: Security deposit capped at 2 months' rent for residential premises and 6 months' rent for non-residential/commercial premises.",
      "Registration Act, 1908 — Section 17: Compulsory registration for leases of 12 months or more; 11-month Leave & License agreements are generally exempt."
    ],
    "exclusions": [
      "Does not compute state-specific e-stamp duty or sub-registrar stamp/registration charges, which vary by state Stamp Act (MH, KA, DL, TG, TN).",
      "Does not cover GST on commercial rent (18% if landlord is GST-registered above threshold) or corporate/audit tenants covered by Section 194-I."
    ],
    "assumptions": [
      "All INR amounts are computed in exact integer paise (1 INR = 100 paise) with HALF_UP rounding to 2 decimal places.",
      "Section 194-IB applies to individuals and HUFs not liable for tax audit under Section 44AB; TDS is deducted once in the last month of the financial year or tenancy via Form 26QC."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "in-rent-agreement-2026",
      "from": "2024-10-01",
      "toExclusive": "2027-04-01",
      "paramsRef": "in2026"
    }
  ],
  "format": {
    "currency": "INR",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "monthlyRentInr",
      "type": "money",
      "min": "100",
      "max": "1000000000",
      "default": "60000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "leaseMonths",
      "type": "integer",
      "min": "1",
      "max": "12",
      "default": "12",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "propertyCategory",
      "type": "enum",
      "options": [
        "residential",
        "commercial"
      ],
      "default": "residential",
      "privacy": "private",
      "required": true
    },
    {
      "id": "landlordPanProvided",
      "type": "enum",
      "options": [
        "true",
        "false"
      ],
      "default": "true",
      "privacy": "private",
      "required": true
    },
    {
      "id": "depositMonths",
      "type": "integer",
      "min": "0",
      "max": "12",
      "default": "2",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "annualEscalationPct",
      "type": "integer",
      "min": "0",
      "max": "20",
      "default": "5",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "in2026": {
      "zero": "0",
      "one": "1",
      "two": "2",
      "six": "6",
      "twelve": "12",
      "twenty": "20",
      "hundred": "100",
      "tdsThresholdPaise": "5000000",
      "validCategoryTable": {
        "residential": "1",
        "commercial": "1"
      },
      "isCommercialTable": {
        "residential": "0",
        "commercial": "1"
      },
      "validPanTable": {
        "true": "1",
        "false": "1"
      },
      "hasPanTable": {
        "true": "1",
        "false": "0"
      }
    }
  },
  "nodes": [
    {
      "id": "guardRent",
      "op": "round.clamp",
      "args": [
        "$in.monthlyRentInr"
      ],
      "hardMin": "100",
      "hardMax": "1000000000",
      "errorField": "monthlyRentInr"
    },
    {
      "id": "guardMonths",
      "op": "round.clamp",
      "args": [
        "$in.leaseMonths"
      ],
      "hardMin": "1",
      "hardMax": "12",
      "errorField": "leaseMonths"
    },
    {
      "id": "guardDepositMonths",
      "op": "round.clamp",
      "args": [
        "$in.depositMonths"
      ],
      "hardMin": "0",
      "hardMax": "12",
      "errorField": "depositMonths"
    },
    {
      "id": "guardEscalation",
      "op": "round.clamp",
      "args": [
        "$in.annualEscalationPct"
      ],
      "hardMin": "0",
      "hardMax": "20",
      "errorField": "annualEscalationPct"
    },
    {
      "id": "catValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validCategoryTable",
        "$in.propertyCategory"
      ]
    },
    {
      "id": "guardCategory",
      "op": "round.clamp",
      "args": [
        "$n.catValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "propertyCategory"
    },
    {
      "id": "panValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validPanTable",
        "$in.landlordPanProvided"
      ]
    },
    {
      "id": "guardPan",
      "op": "round.clamp",
      "args": [
        "$n.panValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "landlordPanProvided"
    },
    {
      "id": "zeroVal",
      "op": "math.add",
      "args": [
        "$p.zero",
        "$p.zero"
      ]
    },
    {
      "id": "isCommercialNum",
      "op": "lookup.exact",
      "args": [
        "$p.isCommercialTable",
        "$in.propertyCategory"
      ],
      "requires": [
        "$n.guardCategory"
      ]
    },
    {
      "id": "isCommercial",
      "op": "logic.eq",
      "args": [
        "$n.isCommercialNum",
        "$p.one"
      ]
    },
    {
      "id": "hasPanNum",
      "op": "lookup.exact",
      "args": [
        "$p.hasPanTable",
        "$in.landlordPanProvided"
      ],
      "requires": [
        "$n.guardPan"
      ]
    },
    {
      "id": "hasPan",
      "op": "logic.eq",
      "args": [
        "$n.hasPanNum",
        "$p.one"
      ]
    },
    {
      "id": "noPan",
      "op": "logic.not",
      "args": [
        "$n.hasPan"
      ]
    },
    {
      "id": "annualRentInr",
      "op": "math.mul",
      "args": [
        "$in.monthlyRentInr",
        "$in.leaseMonths"
      ],
      "requires": [
        "$n.guardRent",
        "$n.guardMonths"
      ]
    },
    {
      "id": "tdsApplicable",
      "op": "logic.gt",
      "args": [
        "$in.monthlyRentInr",
        "$p.tdsThresholdPaise"
      ],
      "requires": [
        "$n.guardRent"
      ]
    },
    {
      "id": "tdsRateRaw",
      "op": "logic.if",
      "args": [
        "$n.hasPan",
        "$p.two",
        "$p.twenty"
      ]
    },
    {
      "id": "tdsRatePct",
      "op": "math.add",
      "args": [
        "$n.tdsRateRaw",
        "$p.zero"
      ]
    },
    {
      "id": "tdsCalcRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.annualRentInr",
        "$n.tdsRatePct",
        "$p.hundred"
      ]
    },
    {
      "id": "rawTdsInr",
      "op": "logic.if",
      "args": [
        "$n.tdsApplicable",
        "$n.tdsCalcRaw",
        "$n.zeroVal"
      ]
    },
    {
      "id": "rawExceedsLastMonth",
      "op": "logic.gt",
      "args": [
        "$n.rawTdsInr",
        "$in.monthlyRentInr"
      ],
      "requires": [
        "$n.guardRent"
      ]
    },
    {
      "id": "noPanAndApplicable",
      "op": "logic.and",
      "args": [
        "$n.noPan",
        "$n.tdsApplicable"
      ]
    },
    {
      "id": "tdsCappedByLastMonth",
      "op": "logic.and",
      "args": [
        "$n.noPanAndApplicable",
        "$n.rawExceedsLastMonth"
      ]
    },
    {
      "id": "tds194IbInr",
      "op": "logic.if",
      "args": [
        "$n.tdsCappedByLastMonth",
        "$in.monthlyRentInr",
        "$n.rawTdsInr"
      ]
    },
    {
      "id": "netLastMonthRentInr",
      "op": "math.sub",
      "args": [
        "$in.monthlyRentInr",
        "$n.tds194IbInr"
      ],
      "requires": [
        "$n.guardRent"
      ]
    },
    {
      "id": "mtaCapMonthsRaw",
      "op": "logic.if",
      "args": [
        "$n.isCommercial",
        "$p.six",
        "$p.two"
      ]
    },
    {
      "id": "mtaCapMonths",
      "op": "math.add",
      "args": [
        "$n.mtaCapMonthsRaw",
        "$p.zero"
      ]
    },
    {
      "id": "mtaDepositCapInr",
      "op": "math.mul",
      "args": [
        "$in.monthlyRentInr",
        "$n.mtaCapMonths"
      ],
      "requires": [
        "$n.guardRent"
      ]
    },
    {
      "id": "actualDepositInr",
      "op": "math.mul",
      "args": [
        "$in.monthlyRentInr",
        "$in.depositMonths"
      ],
      "requires": [
        "$n.guardRent",
        "$n.guardDepositMonths"
      ]
    },
    {
      "id": "exceedsMtaCap",
      "op": "logic.gt",
      "args": [
        "$n.actualDepositInr",
        "$n.mtaDepositCapInr"
      ]
    },
    {
      "id": "depositDiff",
      "op": "math.sub",
      "args": [
        "$n.actualDepositInr",
        "$n.mtaDepositCapInr"
      ]
    },
    {
      "id": "excessOverMtaInr",
      "op": "logic.if",
      "args": [
        "$n.exceedsMtaCap",
        "$n.depositDiff",
        "$n.zeroVal"
      ]
    },
    {
      "id": "upfrontMoveInInr",
      "op": "math.add",
      "args": [
        "$in.monthlyRentInr",
        "$n.actualDepositInr"
      ],
      "requires": [
        "$n.guardRent"
      ]
    },
    {
      "id": "escFactor",
      "op": "math.add",
      "args": [
        "$p.hundred",
        "$in.annualEscalationPct"
      ],
      "requires": [
        "$n.guardEscalation"
      ]
    },
    {
      "id": "year2MonthlyRentInr",
      "op": "math.mulDivRound",
      "args": [
        "$in.monthlyRentInr",
        "$n.escFactor",
        "$p.hundred"
      ],
      "requires": [
        "$n.guardRent"
      ]
    },
    {
      "id": "registrationRequired",
      "op": "logic.gte",
      "args": [
        "$in.leaseMonths",
        "$p.twelve"
      ],
      "requires": [
        "$n.guardMonths"
      ]
    }
  ],
  "outputs": [
    {
      "id": "tds194IbInr",
      "ref": "$n.tds194IbInr",
      "type": "money",
      "primary": true
    },
    {
      "id": "rawTdsInr",
      "ref": "$n.rawTdsInr",
      "type": "money",
      "primary": false
    },
    {
      "id": "tdsApplicable",
      "ref": "$n.tdsApplicable",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "tdsRatePct",
      "ref": "$n.tdsRatePct",
      "type": "integer",
      "primary": false
    },
    {
      "id": "tdsCappedByLastMonth",
      "ref": "$n.tdsCappedByLastMonth",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "annualRentInr",
      "ref": "$n.annualRentInr",
      "type": "money",
      "primary": false
    },
    {
      "id": "netLastMonthRentInr",
      "ref": "$n.netLastMonthRentInr",
      "type": "money",
      "primary": false
    },
    {
      "id": "mtaCapMonths",
      "ref": "$n.mtaCapMonths",
      "type": "integer",
      "primary": false
    },
    {
      "id": "mtaDepositCapInr",
      "ref": "$n.mtaDepositCapInr",
      "type": "money",
      "primary": false
    },
    {
      "id": "actualDepositInr",
      "ref": "$n.actualDepositInr",
      "type": "money",
      "primary": false
    },
    {
      "id": "excessOverMtaInr",
      "ref": "$n.excessOverMtaInr",
      "type": "money",
      "primary": false
    },
    {
      "id": "exceedsMtaCap",
      "ref": "$n.exceedsMtaCap",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "upfrontMoveInInr",
      "ref": "$n.upfrontMoveInInr",
      "type": "money",
      "primary": false
    },
    {
      "id": "year2MonthlyRentInr",
      "ref": "$n.year2MonthlyRentInr",
      "type": "money",
      "primary": false
    },
    {
      "id": "registrationRequired",
      "ref": "$n.registrationRequired",
      "type": "boolean",
      "primary": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "advanced"
      },
      {
        "type": "kpi"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
