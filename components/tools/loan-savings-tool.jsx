"use client";

import * as React from "react";
import { Landmark, PiggyBank, Calculator } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { ToolHeader } from "@/components/tool-header";

const CURRENCIES = [
  { code: "USD", symbol: "$", label: "USD ($)" },
  { code: "EUR", symbol: "€", label: "EUR (€)" },
  { code: "GBP", symbol: "£", label: "GBP (£)" },
  { code: "INR", symbol: "₹", label: "INR (₹)" },
  { code: "KES", symbol: "KSh", label: "KES (KSh)" },
];

function formatMoney(amount, symbol) {
  if (!Number.isFinite(amount)) return `${symbol}0`;
  return `${symbol}${Math.round(amount).toLocaleString("en-US")}`;
}

function formatMoneyExact(amount, symbol) {
  if (!Number.isFinite(amount)) return `${symbol}0.00`;
  return `${symbol}${amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function LoanSavingsTool() {
  const [currencyCode, setCurrencyCode] = React.useState("USD");
  const symbol =
    CURRENCIES.find((c) => c.code === currencyCode)?.symbol || "$";

  // Loan / EMI State
  const [principal, setPrincipal] = React.useState(25000);
  const [annualRate, setAnnualRate] = React.useState(7.5);
  const [tenureYears, setTenureYears] = React.useState(5);

  // Savings State
  const [initialDeposit, setInitialDeposit] = React.useState(2000);
  const [monthlyDeposit, setMonthlyDeposit] = React.useState(300);
  const [savingsRate, setSavingsRate] = React.useState(6.5);
  const [savingsYears, setSavingsYears] = React.useState(10);

  const loanStats = React.useMemo(() => {
    const P = Math.max(0, Number(principal) || 0);
    const r = Math.max(0, Number(annualRate) || 0) / 100 / 12;
    const n = Math.max(1, Math.round((Number(tenureYears) || 1) * 12));

    let emi = 0;
    if (r === 0) {
      emi = P / n;
    } else {
      const factor = Math.pow(1 + r, n);
      emi = (P * r * factor) / (factor - 1);
    }
    const totalPayment = emi * n;
    const totalInterest = Math.max(0, totalPayment - P);
    const principalPct = totalPayment > 0 ? (P / totalPayment) * 100 : 100;

    // Yearly snapshot
    let balance = P;
    const yearly = [];
    for (let yr = 1; yr <= Math.ceil(n / 12); yr++) {
      let yrInterest = 0;
      let yrPrincipal = 0;
      const monthsInYear = Math.min(12, n - (yr - 1) * 12);
      for (let m = 0; m < monthsInYear; m++) {
        const interest = balance * r;
        const paidPrincipal = Math.min(balance, emi - interest);
        yrInterest += interest;
        yrPrincipal += paidPrincipal;
        balance = Math.max(0, balance - paidPrincipal);
      }
      yearly.push({ year: yr, yrPrincipal, yrInterest, balance });
    }

    return { emi, totalPayment, totalInterest, principalPct, yearly };
  }, [principal, annualRate, tenureYears]);

  const savingsStats = React.useMemo(() => {
    const P = Math.max(0, Number(initialDeposit) || 0);
    const PMT = Math.max(0, Number(monthlyDeposit) || 0);
    const r = Math.max(0, Number(savingsRate) || 0) / 100 / 12;
    const years = Math.max(1, Math.round(Number(savingsYears) || 1));

    let balance = P;
    let contributed = P;
    const yearly = [];

    for (let yr = 1; yr <= years; yr++) {
      for (let m = 0; m < 12; m++) {
        balance = balance * (1 + r) + PMT;
        contributed += PMT;
      }
      yearly.push({
        year: yr,
        contributed,
        interestEarned: Math.max(0, balance - contributed),
        balance,
      });
    }

    const totalInterest = Math.max(0, balance - contributed);
    const contributedPct = balance > 0 ? (contributed / balance) * 100 : 100;

    return {
      finalBalance: balance,
      totalContributed: contributed,
      totalInterest,
      contributedPct,
      yearly,
    };
  }, [initialDeposit, monthlyDeposit, savingsRate, savingsYears]);

  return (
    <div className="flex flex-col gap-6">
      <ToolHeader
        icon={Landmark}
        category="Utility & Finance"
        title="Loan, EMI & Savings Estimator"
        description="Calculate monthly loan payments with total interest cost, or project how regular deposits compound over time."
        actions={
          <Select value={currencyCode} onValueChange={setCurrencyCode}>
            <SelectTrigger className="w-32" aria-label="Currency">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {CURRENCIES.map((c) => (
                  <SelectItem key={c.code} value={c.code}>
                    {c.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        }
      />

      <Tabs defaultValue="loan">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="loan">
            <Calculator className="mr-1.5 size-3.5" />
            Loan / EMI
          </TabsTrigger>
          <TabsTrigger value="savings">
            <PiggyBank className="mr-1.5 size-3.5" />
            Compound Savings
          </TabsTrigger>
        </TabsList>

        {/* Loan Tab */}
        <TabsContent value="loan" className="flex flex-col gap-6 pt-4">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-6">
              <CardHeader>
                <CardTitle>Loan Parameters</CardTitle>
                <CardDescription>
                  Adjust principal, interest rate, and tenure to preview EMI instantly.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <FieldGroup>
                  <Field>
                    <div className="flex items-center justify-between">
                      <FieldLabel htmlFor="loan-amount">Loan Amount</FieldLabel>
                      <Badge variant="secondary" className="font-mono">
                        {formatMoney(principal, symbol)}
                      </Badge>
                    </div>
                    <Input
                      id="loan-amount"
                      type="number"
                      min={0}
                      value={principal}
                      onChange={(e) => setPrincipal(Number(e.target.value))}
                      className="font-mono"
                    />
                    <Slider
                      min={1000}
                      max={500000}
                      step={1000}
                      value={[Math.min(500000, Math.max(1000, principal || 0))]}
                      onValueChange={([v]) => setPrincipal(v)}
                    />
                  </Field>

                  <Field>
                    <div className="flex items-center justify-between">
                      <FieldLabel htmlFor="loan-rate">Annual Interest Rate (%)</FieldLabel>
                      <Badge variant="secondary" className="font-mono">
                        {annualRate}%
                      </Badge>
                    </div>
                    <Input
                      id="loan-rate"
                      type="number"
                      step="0.1"
                      min={0}
                      max={50}
                      value={annualRate}
                      onChange={(e) => setAnnualRate(Number(e.target.value))}
                      className="font-mono"
                    />
                    <Slider
                      min={0}
                      max={30}
                      step={0.25}
                      value={[Math.min(30, Math.max(0, annualRate || 0))]}
                      onValueChange={([v]) => setAnnualRate(v)}
                    />
                  </Field>

                  <Field>
                    <div className="flex items-center justify-between">
                      <FieldLabel htmlFor="loan-years">Loan Tenure (Years)</FieldLabel>
                      <Badge variant="secondary" className="font-mono">
                        {tenureYears} {tenureYears === 1 ? "year" : "years"} ({tenureYears * 12} mo)
                      </Badge>
                    </div>
                    <Input
                      id="loan-years"
                      type="number"
                      min={1}
                      max={40}
                      value={tenureYears}
                      onChange={(e) => setTenureYears(Number(e.target.value))}
                      className="font-mono"
                    />
                    <Slider
                      min={1}
                      max={30}
                      step={1}
                      value={[Math.min(30, Math.max(1, tenureYears || 1))]}
                      onValueChange={([v]) => setTenureYears(v)}
                    />
                  </Field>
                </FieldGroup>
              </CardContent>
            </Card>

            <Card className="lg:col-span-6">
              <CardHeader>
                <CardTitle>Payment Summary</CardTitle>
                <CardDescription>
                  Monthly installment and principal vs. interest split.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-6">
                <div className="rounded-xl border border-primary/30 bg-primary/10 p-5">
                  <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                    Monthly EMI
                  </p>
                  <p className="mt-1 font-mono text-3xl font-bold tracking-tight text-primary sm:text-4xl">
                    {formatMoneyExact(loanStats.emi, symbol)}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="rounded-lg border border-border bg-muted/30 p-3">
                    <p className="text-xs text-muted-foreground">Principal</p>
                    <p className="mt-1 font-mono text-base font-semibold text-foreground">
                      {formatMoney(principal, symbol)}
                    </p>
                  </div>
                  <div className="rounded-lg border border-border bg-muted/30 p-3">
                    <p className="text-xs text-muted-foreground">Total Interest</p>
                    <p className="mt-1 font-mono text-base font-semibold text-primary">
                      {formatMoney(loanStats.totalInterest, symbol)}
                    </p>
                  </div>
                  <div className="rounded-lg border border-border bg-muted/30 p-3">
                    <p className="text-xs text-muted-foreground">Total Payable</p>
                    <p className="mt-1 font-mono text-base font-semibold text-foreground">
                      {formatMoney(loanStats.totalPayment, symbol)}
                    </p>
                  </div>
                </div>

                {/* Principal vs Interest Visual Bar */}
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Principal ({loanStats.principalPct.toFixed(1)}%)</span>
                    <span>
                      Interest ({(100 - loanStats.principalPct).toFixed(1)}%)
                    </span>
                  </div>
                  <div className="flex h-3 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full bg-foreground transition-all"
                      style={{ width: `${loanStats.principalPct}%` }}
                    />
                    <div
                      className="h-full bg-primary transition-all"
                      style={{ width: `${100 - loanStats.principalPct}%` }}
                    />
                  </div>
                </div>

                {/* Yearly Snapshot */}
                <div className="max-h-52 overflow-auto rounded-lg border border-border">
                  <table className="w-full text-left text-xs">
                    <thead className="sticky top-0 border-b border-border bg-muted/90 text-muted-foreground">
                      <tr>
                        <th className="px-3 py-2 font-medium">Year</th>
                        <th className="px-3 py-2 font-medium">Principal Paid</th>
                        <th className="px-3 py-2 font-medium">Interest Paid</th>
                        <th className="px-3 py-2 font-medium">Balance</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border font-mono">
                      {loanStats.yearly.map((row) => (
                        <tr key={row.year}>
                          <td className="px-3 py-2 text-muted-foreground">
                            Yr {row.year}
                          </td>
                          <td className="px-3 py-2">
                            {formatMoney(row.yrPrincipal, symbol)}
                          </td>
                          <td className="px-3 py-2 text-primary">
                            {formatMoney(row.yrInterest, symbol)}
                          </td>
                          <td className="px-3 py-2">
                            {formatMoney(row.balance, symbol)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Compound Savings Tab */}
        <TabsContent value="savings" className="flex flex-col gap-6 pt-4">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-6">
              <CardHeader>
                <CardTitle>Savings Plan</CardTitle>
                <CardDescription>
                  Estimate compound growth with monthly compounding.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="sav-initial">Starting Amount</FieldLabel>
                    <Input
                      id="sav-initial"
                      type="number"
                      min={0}
                      value={initialDeposit}
                      onChange={(e) => setInitialDeposit(Number(e.target.value))}
                      className="font-mono"
                    />
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="sav-monthly">Monthly Contribution</FieldLabel>
                    <Input
                      id="sav-monthly"
                      type="number"
                      min={0}
                      value={monthlyDeposit}
                      onChange={(e) => setMonthlyDeposit(Number(e.target.value))}
                      className="font-mono"
                    />
                  </Field>

                  <Field>
                    <div className="flex items-center justify-between">
                      <FieldLabel htmlFor="sav-rate">Expected Annual Return (%)</FieldLabel>
                      <Badge variant="secondary" className="font-mono">
                        {savingsRate}%
                      </Badge>
                    </div>
                    <Slider
                      min={0}
                      max={20}
                      step={0.25}
                      value={[Math.min(20, Math.max(0, savingsRate || 0))]}
                      onValueChange={([v]) => setSavingsRate(v)}
                    />
                  </Field>

                  <Field>
                    <div className="flex items-center justify-between">
                      <FieldLabel htmlFor="sav-years">Time Horizon (Years)</FieldLabel>
                      <Badge variant="secondary" className="font-mono">
                        {savingsYears} years
                      </Badge>
                    </div>
                    <Slider
                      min={1}
                      max={40}
                      step={1}
                      value={[Math.min(40, Math.max(1, savingsYears || 1))]}
                      onValueChange={([v]) => setSavingsYears(v)}
                    />
                  </Field>
                </FieldGroup>
              </CardContent>
            </Card>

            <Card className="lg:col-span-6">
              <CardHeader>
                <CardTitle>Projected Growth</CardTitle>
                <CardDescription>
                  Total accumulated balance and compound interest earned.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-6">
                <div className="rounded-xl border border-primary/30 bg-primary/10 p-5">
                  <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                    Future Value after {savingsYears} Years
                  </p>
                  <p className="mt-1 font-mono text-3xl font-bold tracking-tight text-primary sm:text-4xl">
                    {formatMoney(savingsStats.finalBalance, symbol)}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border border-border bg-muted/30 p-3">
                    <p className="text-xs text-muted-foreground">Total Contributed</p>
                    <p className="mt-1 font-mono text-base font-semibold text-foreground">
                      {formatMoney(savingsStats.totalContributed, symbol)}
                    </p>
                  </div>
                  <div className="rounded-lg border border-border bg-muted/30 p-3">
                    <p className="text-xs text-muted-foreground">Interest Earned</p>
                    <p className="mt-1 font-mono text-base font-semibold text-primary">
                      {formatMoney(savingsStats.totalInterest, symbol)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>
                      Deposits ({savingsStats.contributedPct.toFixed(1)}%)
                    </span>
                    <span>
                      Compound Interest ({(100 - savingsStats.contributedPct).toFixed(1)}%)
                    </span>
                  </div>
                  <div className="flex h-3 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full bg-foreground transition-all"
                      style={{ width: `${savingsStats.contributedPct}%` }}
                    />
                    <div
                      className="h-full bg-primary transition-all"
                      style={{ width: `${100 - savingsStats.contributedPct}%` }}
                    />
                  </div>
                </div>

                <div className="max-h-52 overflow-auto rounded-lg border border-border">
                  <table className="w-full text-left text-xs">
                    <thead className="sticky top-0 border-b border-border bg-muted/90 text-muted-foreground">
                      <tr>
                        <th className="px-3 py-2 font-medium">Year</th>
                        <th className="px-3 py-2 font-medium">Deposited</th>
                        <th className="px-3 py-2 font-medium">Interest</th>
                        <th className="px-3 py-2 font-medium">Balance</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border font-mono">
                      {savingsStats.yearly.map((row) => (
                        <tr key={row.year}>
                          <td className="px-3 py-2 text-muted-foreground">
                            Yr {row.year}
                          </td>
                          <td className="px-3 py-2">
                            {formatMoney(row.contributed, symbol)}
                          </td>
                          <td className="px-3 py-2 text-primary">
                            {formatMoney(row.interestEarned, symbol)}
                          </td>
                          <td className="px-3 py-2">
                            {formatMoney(row.balance, symbol)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
