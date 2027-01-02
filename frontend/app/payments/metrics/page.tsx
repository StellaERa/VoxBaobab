import { redirect } from "next/navigation";

export default function LegacyPaymentMetricsPage(): null {
  redirect("/admin/payments/metrics");
  return null;
}
