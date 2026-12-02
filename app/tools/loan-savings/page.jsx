import { LoanSavingsTool } from "@/components/tools/loan-savings-tool";

export const metadata = {
  title: "Loan, EMI & Savings Estimator",
  description:
    "Calculate monthly loan EMIs with interest breakdown or estimate compound savings growth.",
};

export default function LoanSavingsPage() {
  return <LoanSavingsTool />;
}
