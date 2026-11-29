"use client";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { formatPhone, normalizePhone, operatorOf, phoneError } from "@/lib/phone";

export function PhoneInput({ id, value, onChange, className, hint = true }: {
  id?: string; value: string; onChange: (v: string) => void; className?: string; hint?: boolean;
}) {
  const error = value ? phoneError(value) : null;
  const valid = !!value && !error;
  const op = operatorOf(value);
  return (
    <div className="space-y-1">
      <Input id={id} type="tel" inputMode="numeric" autoComplete="tel" placeholder="01XXXXXXXXX"
        value={formatPhone(value)} maxLength={13}
        className={cn("tracking-wide", error && "border-destructive focus-visible:ring-destructive", className)}
        onChange={(e) => onChange(normalizePhone(e.target.value))} />
      {hint && (
        <p className={cn("text-xs", valid ? "text-primary" : error ? "text-destructive" : "text-muted-foreground")}>
          {error ?? (valid ? `✓ সঠিক নম্বর${op ? ` · ${op}` : ""}` : "বাংলা বা ইংরেজি ডিজিটে লিখুন — বন্ধনী/স্পেস ছাড়াই")}
        </p>
      )}
    </div>
  );
}
