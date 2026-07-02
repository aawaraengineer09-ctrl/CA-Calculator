/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Format numbers to Indian currency style if needed, or standard clean decimals
export function formatNumber(num: number, decimalPlaces: number = 2): string {
  if (isNaN(num) || !isFinite(num)) return "0.00";
  return num.toLocaleString('en-IN', {
    minimumFractionDigits: decimalPlaces,
    maximumFractionDigits: decimalPlaces
  });
}

// 1. GST Calculator
export interface GSTResult {
  exclusiveAmount: number;
  gstAmount: number;
  cgstAmount: number;
  sgstAmount: number;
  inclusiveAmount: number;
  rate: number;
}

export function calculateGST(amount: number, rate: number, isInclusive: boolean): GSTResult {
  if (isInclusive) {
    const exclusive = (amount * 100) / (100 + rate);
    const gst = amount - exclusive;
    return {
      exclusiveAmount: Number(exclusive.toFixed(2)),
      gstAmount: Number(gst.toFixed(2)),
      cgstAmount: Number((gst / 2).toFixed(2)),
      sgstAmount: Number((gst / 2).toFixed(2)),
      inclusiveAmount: Number(amount.toFixed(2)),
      rate
    };
  } else {
    const gst = (amount * rate) / 100;
    const inclusive = amount + gst;
    return {
      exclusiveAmount: Number(amount.toFixed(2)),
      gstAmount: Number(gst.toFixed(2)),
      cgstAmount: Number((gst / 2).toFixed(2)),
      sgstAmount: Number((gst / 2).toFixed(2)),
      inclusiveAmount: Number(inclusive.toFixed(2)),
      rate
    };
  }
}

// 2. Simple Interest Calculator
export interface SIResult {
  principal: number;
  rate: number;
  timeYears: number;
  interest: number;
  totalAmount: number;
}

export function calculateSimpleInterest(principal: number, rate: number, timeYears: number): SIResult {
  const interest = (principal * rate * timeYears) / 100;
  return {
    principal,
    rate,
    timeYears,
    interest: Number(interest.toFixed(2)),
    totalAmount: Number((principal + interest).toFixed(2))
  };
}

// 3. Compound Interest Calculator
export interface CIYearSchedule {
  year: number;
  openingBalance: number;
  interestEarned: number;
  closingBalance: number;
}

export interface CIResult {
  principal: number;
  rate: number;
  timeYears: number;
  compoundingFrequency: number; // 1 = Yearly, 2 = Half-yearly, 4 = Quarterly, 12 = Monthly, 365 = Daily
  interest: number;
  totalAmount: number;
  schedule: CIYearSchedule[];
}

export function calculateCompoundInterest(
  principal: number,
  rate: number,
  timeYears: number,
  frequency: number
): CIResult {
  const r = rate / 100;
  const n = frequency;
  const t = timeYears;

  // A = P * (1 + r/n)^(n*t)
  const totalAmount = principal * Math.pow(1 + r / n, n * t);
  const interest = totalAmount - principal;

  // Build a year-by-year schedule
  const schedule: CIYearSchedule[] = [];
  let currentBalance = principal;
  for (let i = 1; i <= Math.ceil(t); i++) {
    const yearsForThisStep = i <= t ? 1 : (t - (i - 1));
    const stepClosing = currentBalance * Math.pow(1 + r / n, n * yearsForThisStep);
    const stepInterest = stepClosing - currentBalance;
    schedule.push({
      year: i,
      openingBalance: Number(currentBalance.toFixed(2)),
      interestEarned: Number(stepInterest.toFixed(2)),
      closingBalance: Number(stepClosing.toFixed(2))
    });
    currentBalance = stepClosing;
  }

  return {
    principal,
    rate,
    timeYears,
    compoundingFrequency: frequency,
    interest: Number(interest.toFixed(2)),
    totalAmount: Number(totalAmount.toFixed(2)),
    schedule
  };
}

// 4. Discount Calculator
export interface DiscountResult {
  originalPrice: number;
  discountPercentage: number;
  discountAmount: number;
  finalPrice: number;
}

export function calculateDiscount(originalPrice: number, discountPercentage: number): DiscountResult {
  const discountAmount = (originalPrice * discountPercentage) / 100;
  return {
    originalPrice,
    discountPercentage,
    discountAmount: Number(discountAmount.toFixed(2)),
    finalPrice: Number((originalPrice - discountAmount).toFixed(2))
  };
}

// 5. Profit & Loss Calculator
export interface PLResult {
  costPrice: number;
  sellingPrice: number;
  isProfit: boolean;
  amount: number;
  markupPercentage: number; // On Cost
  marginPercentage: number;  // On Selling Price
}

export function calculateProfitLoss(costPrice: number, sellingPrice: number): PLResult {
  const amount = sellingPrice - costPrice;
  const isProfit = amount >= 0;
  const absoluteAmount = Math.abs(amount);
  
  const markupPercentage = costPrice !== 0 ? (absoluteAmount / costPrice) * 100 : 0;
  const marginPercentage = sellingPrice !== 0 ? (absoluteAmount / sellingPrice) * 100 : 0;

  return {
    costPrice,
    sellingPrice,
    isProfit,
    amount: Number(absoluteAmount.toFixed(2)),
    markupPercentage: Number(markupPercentage.toFixed(2)),
    marginPercentage: Number(marginPercentage.toFixed(2))
  };
}

// 6. EMI Calculator
export interface EMIMonthlyRow {
  month: number;
  openingBalance: number;
  emi: number;
  interestPaid: number;
  principalPaid: number;
  closingBalance: number;
}

export interface EMIResult {
  principal: number;
  rateAnnual: number;
  tenureMonths: number;
  monthlyEMI: number;
  totalInterest: number;
  totalPayment: number;
  schedule: EMIMonthlyRow[];
}

export function calculateEMI(principal: number, rateAnnual: number, tenureMonths: number): EMIResult {
  const r = rateAnnual / 12 / 100;
  const n = tenureMonths;

  let monthlyEMI = 0;
  if (r === 0) {
    monthlyEMI = principal / n;
  } else {
    // EMI = [P * r * (1 + r)^n] / [(1 + r)^n - 1]
    monthlyEMI = (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  }

  const totalPayment = monthlyEMI * n;
  const totalInterest = totalPayment - principal;

  const schedule: EMIMonthlyRow[] = [];
  let balance = principal;
  for (let i = 1; i <= n; i++) {
    const interest = balance * r;
    const principalPaid = monthlyEMI - interest;
    const closing = balance - principalPaid;

    schedule.push({
      month: i,
      openingBalance: Number(balance.toFixed(2)),
      emi: Number(monthlyEMI.toFixed(2)),
      interestPaid: Number(interest.toFixed(2)),
      principalPaid: Number(principalPaid.toFixed(2)),
      closingBalance: Number(Math.max(0, closing).toFixed(2))
    });

    balance = closing;
  }

  return {
    principal,
    rateAnnual,
    tenureMonths,
    monthlyEMI: Number(monthlyEMI.toFixed(2)),
    totalInterest: Number(totalInterest.toFixed(2)),
    totalPayment: Number(totalPayment.toFixed(2)),
    schedule
  };
}

// 7. India Income Tax Calculator (FY 2024-25 / AY 2025-26 rules)
// Under Finance Act 2024, New Regime standard deduction is ₹75,000.
// Slabs New Regime:
// Up to 3L: Nil
// 3L - 7L: 5% (with rebate u/s 87A up to taxable income 7L)
// 7L - 10L: 10%
// 10L - 12L: 15%
// 12L - 15L: 20%
// Above 15L: 30%
// Old Regime slabs (Standard deduction: ₹50,000):
// Up to 2.5L: Nil
// 2.5L - 5L: 5%
// 5L - 10L: 20%
// Above 10L: 30%

export interface IncomeTaxRegimeResult {
  grossSalary: number;
  deductions: number;
  taxableIncome: number;
  standardDeduction: number;
  basicTax: number;
  rebate87A: number;
  cess: number;
  totalTax: number;
  slabsBreakdown: { slab: string; rate: string; tax: number }[];
}

export interface IncomeTaxResult {
  newRegime: IncomeTaxRegimeResult;
  oldRegime: IncomeTaxRegimeResult;
  savingsRegime: "New Regime" | "Old Regime" | "Same";
  savingsAmount: number;
}

export function calculateIncomeTax(
  grossIncome: number,
  deductionsOld: number = 0, // e.g., 80C, 80D, HRA etc.
  deductionsNew: number = 0, // usually 0 except standard deduction
  isSalaried: boolean = true
): IncomeTaxResult {
  const stdDeductionNew = isSalaried ? 75000 : 0;
  const stdDeductionOld = isSalaried ? 50000 : 0;

  // NEW REGIME CALCULATION
  const taxableNew = Math.max(0, grossIncome - stdDeductionNew - deductionsNew);
  let taxNew = 0;
  const breakdownNew: { slab: string; rate: string; tax: number }[] = [];

  const slabsNew = [
    { limit: 300000, rate: 0 },
    { limit: 700000, rate: 0.05 },
    { limit: 1000000, rate: 0.10 },
    { limit: 1200000, rate: 0.15 },
    { limit: 1500000, rate: 0.20 },
    { limit: Infinity, rate: 0.30 }
  ];

  let remainingNew = taxableNew;
  let prevLimitNew = 0;

  for (let i = 0; i < slabsNew.length; i++) {
    const currentSlab = slabsNew[i];
    const width = currentSlab.limit - prevLimitNew;
    if (remainingNew > 0) {
      const taxableInSlab = Math.min(remainingNew, width);
      const slabTax = taxableInSlab * currentSlab.rate;
      taxNew += slabTax;
      if (slabTax > 0 || currentSlab.rate > 0) {
        breakdownNew.push({
          slab: `${prevLimitNew / 100000}L - ${currentSlab.limit === Infinity ? 'Above' : currentSlab.limit / 100000 + 'L'}`,
          rate: `${currentSlab.rate * 100}%`,
          tax: Number(slabTax.toFixed(2))
        });
      }
      remainingNew -= taxableInSlab;
    }
    prevLimitNew = currentSlab.limit;
  }

  // Rebate u/s 87A for New Regime (taxable income up to 7,00,000 gets full rebate)
  let rebateNew = 0;
  if (taxableNew <= 700000) {
    rebateNew = taxNew;
  } else if (taxableNew > 700000 && taxableNew <= 727770) {
    // Marginal relief for New Regime
    const extraIncome = taxableNew - 700000;
    const standardTaxDiff = taxNew - extraIncome;
    if (standardTaxDiff > 0) {
      rebateNew = standardTaxDiff;
    }
  }

  const baseTaxNewAfterRebate = Math.max(0, taxNew - rebateNew);
  const cessNew = baseTaxNewAfterRebate * 0.04;
  const totalTaxNew = baseTaxNewAfterRebate + cessNew;

  // OLD REGIME CALCULATION
  const taxableOld = Math.max(0, grossIncome - stdDeductionOld - deductionsOld);
  let taxOld = 0;
  const breakdownOld: { slab: string; rate: string; tax: number }[] = [];

  const slabsOld = [
    { limit: 250000, rate: 0 },
    { limit: 500000, rate: 0.05 },
    { limit: 1000000, rate: 0.20 },
    { limit: Infinity, rate: 0.30 }
  ];

  let remainingOld = taxableOld;
  let prevLimitOld = 0;

  for (let i = 0; i < slabsOld.length; i++) {
    const currentSlab = slabsOld[i];
    const width = currentSlab.limit - prevLimitOld;
    if (remainingOld > 0) {
      const taxableInSlab = Math.min(remainingOld, width);
      const slabTax = taxableInSlab * currentSlab.rate;
      taxOld += slabTax;
      if (slabTax > 0 || currentSlab.rate > 0) {
        breakdownOld.push({
          slab: `${prevLimitOld / 100000}L - ${currentSlab.limit === Infinity ? 'Above' : currentSlab.limit / 100000 + 'L'}`,
          rate: `${currentSlab.rate * 100}%`,
          tax: Number(slabTax.toFixed(2))
        });
      }
      remainingOld -= taxableInSlab;
    }
    prevLimitOld = currentSlab.limit;
  }

  // Rebate u/s 87A for Old Regime (taxable income up to 5,00,000 gets full rebate up to ₹12,500)
  let rebateOld = 0;
  if (taxableOld <= 500000) {
    rebateOld = Math.min(taxOld, 12500);
  }

  const baseTaxOldAfterRebate = Math.max(0, taxOld - rebateOld);
  const cessOld = baseTaxOldAfterRebate * 0.04;
  const totalTaxOld = baseTaxOldAfterRebate + cessOld;

  let savingsRegime: "New Regime" | "Old Regime" | "Same" = "Same";
  let savingsAmount = 0;
  if (totalTaxNew < totalTaxOld) {
    savingsRegime = "New Regime";
    savingsAmount = totalTaxOld - totalTaxNew;
  } else if (totalTaxOld < totalTaxNew) {
    savingsRegime = "Old Regime";
    savingsAmount = totalTaxNew - totalTaxOld;
  }

  return {
    newRegime: {
      grossSalary: grossIncome,
      deductions: stdDeductionNew + deductionsNew,
      taxableIncome: taxableNew,
      standardDeduction: stdDeductionNew,
      basicTax: Number(taxNew.toFixed(2)),
      rebate87A: Number(rebateNew.toFixed(2)),
      cess: Number(cessNew.toFixed(2)),
      totalTax: Number(totalTaxNew.toFixed(2)),
      slabsBreakdown: breakdownNew
    },
    oldRegime: {
      grossSalary: grossIncome,
      deductions: stdDeductionOld + deductionsOld,
      taxableIncome: taxableOld,
      standardDeduction: stdDeductionOld,
      basicTax: Number(taxOld.toFixed(2)),
      rebate87A: Number(rebateOld.toFixed(2)),
      cess: Number(cessOld.toFixed(2)),
      totalTax: Number(totalTaxOld.toFixed(2)),
      slabsBreakdown: breakdownOld
    },
    savingsRegime,
    savingsAmount: Number(savingsAmount.toFixed(2))
  };
}

// 8. TDS Calculator
export interface TDSSection {
  code: string;
  name: string;
  rateIndividual: number;
  rateOthers: number;
  threshold: number;
}

export const TDS_SECTIONS: TDSSection[] = [
  { code: '194C', name: 'Contractors / Sub-contractors', rateIndividual: 1, rateOthers: 2, threshold: 30000 },
  { code: '194J', name: 'Professional / Technical Services', rateIndividual: 10, rateOthers: 10, threshold: 30000 },
  { code: '194I_LB', name: 'Rent on Land & Building', rateIndividual: 10, rateOthers: 10, threshold: 240000 },
  { code: '194I_PM', name: 'Rent on Plant & Machinery', rateIndividual: 2, rateOthers: 2, threshold: 240000 },
  { code: '194H', name: 'Commission & Brokerage', rateIndividual: 5, rateOthers: 5, threshold: 15000 },
  { code: '194A', name: 'Interest other than Securities', rateIndividual: 10, rateOthers: 10, threshold: 40000 },
  { code: '194DA', name: 'Life Insurance Policy Maturity', rateIndividual: 5, rateOthers: 5, threshold: 100000 },
];

export interface TDSResult {
  sectionCode: string;
  sectionName: string;
  paymentAmount: number;
  rateUsed: number;
  tdsAmount: number;
  netPayment: number;
  isBelowThreshold: boolean;
  threshold: number;
}

export function calculateTDS(
  amount: number,
  sectionIndex: number,
  payeeType: 'Individual' | 'Other',
  forceTDS: boolean = false
): TDSResult {
  const section = TDS_SECTIONS[sectionIndex];
  const rate = payeeType === 'Individual' ? section.rateIndividual : section.rateOthers;
  const isBelowThreshold = amount < section.threshold;

  const tds = (isBelowThreshold && !forceTDS) ? 0 : (amount * rate) / 100;

  return {
    sectionCode: section.code,
    sectionName: section.name,
    paymentAmount: amount,
    rateUsed: rate,
    tdsAmount: Number(tds.toFixed(2)),
    netPayment: Number((amount - tds).toFixed(2)),
    isBelowThreshold,
    threshold: section.threshold
  };
}

// 9. Depreciation Calculator
export interface DeprYearSchedule {
  year: number;
  openingValue: number;
  depreciation: number;
  closingValue: number;
}

export interface DepreciationResult {
  assetCost: number;
  salvageValue: number;
  rate: number;
  usefulLife: number;
  method: 'SLM' | 'WDV';
  schedule: DeprYearSchedule[];
}

export function calculateDepreciation(
  cost: number,
  salvage: number,
  rate: number, // optional or calculated
  usefulLife: number,
  method: 'SLM' | 'WDV'
): DepreciationResult {
  const schedule: DeprYearSchedule[] = [];
  let currentVal = cost;

  if (method === 'SLM') {
    // Standard SLM depr = (Cost - Salvage) / Life
    const annualDepr = Math.max(0, (cost - salvage) / usefulLife);
    for (let i = 1; i <= usefulLife; i++) {
      const deprAmount = Math.min(currentVal - salvage, annualDepr);
      const closing = Math.max(salvage, currentVal - deprAmount);
      schedule.push({
        year: i,
        openingValue: Number(currentVal.toFixed(2)),
        depreciation: Number(deprAmount.toFixed(2)),
        closingValue: Number(closing.toFixed(2))
      });
      currentVal = closing;
    }
  } else {
    // WDV depreciation
    // WDV depr = Opening Value * Rate / 100
    for (let i = 1; i <= usefulLife; i++) {
      let deprAmount = (currentVal * rate) / 100;
      if (currentVal - deprAmount < salvage) {
        deprAmount = Math.max(0, currentVal - salvage);
      }
      const closing = Number((currentVal - deprAmount).toFixed(2));
      schedule.push({
        year: i,
        openingValue: Number(currentVal.toFixed(2)),
        depreciation: Number(deprAmount.toFixed(2)),
        closingValue: closing
      });
      currentVal = closing;
    }
  }

  return {
    assetCost: cost,
    salvageValue: salvage,
    rate,
    usefulLife,
    method,
    schedule
  };
}

// 10. Break-even Calculator
export interface BreakEvenResult {
  fixedCosts: number;
  variableCostPerUnit: number;
  sellingPricePerUnit: number;
  contributionMargin: number;
  contributionMarginRatio: number;
  breakEvenUnits: number;
  breakEvenSales: number;
}

export function calculateBreakEven(
  fixedCosts: number,
  variableCostPerUnit: number,
  sellingPricePerUnit: number
): BreakEvenResult {
  const contributionMargin = sellingPricePerUnit - variableCostPerUnit;
  const contributionMarginRatio = sellingPricePerUnit !== 0 ? contributionMargin / sellingPricePerUnit : 0;
  
  const breakEvenUnits = contributionMargin > 0 ? fixedCosts / contributionMargin : Infinity;
  const breakEvenSales = breakEvenUnits !== Infinity ? breakEvenUnits * sellingPricePerUnit : Infinity;

  return {
    fixedCosts,
    variableCostPerUnit,
    sellingPricePerUnit,
    contributionMargin: Number(contributionMargin.toFixed(2)),
    contributionMarginRatio: Number((contributionMarginRatio * 100).toFixed(2)),
    breakEvenUnits: breakEvenUnits === Infinity ? 0 : Number(Math.ceil(breakEvenUnits)),
    breakEvenSales: breakEvenSales === Infinity ? 0 : Number(breakEvenSales.toFixed(2))
  };
}
