import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
  {
    variants: {
      variant: {
        default: "border-transparent bg-noir-700 text-noir-100",
        indicator: "border-transparent bg-noir-400 text-noir-900",
        outline: "border-noir-400 text-noir-900",
        success: "border-transparent bg-emerald-700 text-white",
        warning: "border-transparent bg-amber-600 text-white",
        danger: "border-transparent bg-red-700 text-white",
        muted: "border-transparent bg-noir-200 text-noir-900",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
