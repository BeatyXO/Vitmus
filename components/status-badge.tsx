import { Badge } from "@/components/ui/badge";

const variantFor = (status: string) => {
  switch (status) {
    case "Verified":
      return "success" as const;
    case "Partially Verified":
      return "warning" as const;
    case "Contradicted":
      return "danger" as const;
    case "Unverified":
    case "Insufficient Evidence":
      return "muted" as const;
    case "Awaiting Verification":
      return "indicator" as const;
    default:
      return "default" as const;
  }
};

export function StatusBadge({ status }: { status: string }) {
  return <Badge variant={variantFor(status)}>{status}</Badge>;
}
