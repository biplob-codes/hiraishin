import { Badge } from "@repo/ui/components/badge";
import { cn } from "@repo/ui/lib/utils";
import {
  CheckCircle2,
  XCircle,
  CircleSlash,
  Clock,
  RotateCw,
} from "lucide-react";

type WebhookDeliveryStatus =
  | "PENDING"
  | "RETRYING"
  | "SUCCEEDED"
  | "FAILED"
  | "CANCELLED";

interface WebhookStatusBadgeProps {
  status: WebhookDeliveryStatus;
}

const STATUS_CONFIG: Record<
  WebhookDeliveryStatus,
  { label: string; icon: React.ElementType; className: string }
> = {
  SUCCEEDED: {
    label: "Succeeded",
    icon: CheckCircle2,
    className:
      "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
  },
  FAILED: {
    label: "Failed",
    icon: XCircle,
    className: "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400",
  },
  CANCELLED: {
    label: "Cancelled",
    icon: CircleSlash,
    className:
      "bg-zinc-100 text-zinc-600 dark:bg-zinc-500/10 dark:text-zinc-400",
  },
  PENDING: {
    label: "Pending",
    icon: Clock,
    className:
      "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
  },
  RETRYING: {
    label: "Retrying",
    icon: RotateCw,
    className:
      "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400",
  },
};

export function WebhookStatusBadge({ status }: WebhookStatusBadgeProps) {
  const config = STATUS_CONFIG[status];
  const Icon = config.icon;

  return (
    <Badge
      variant="secondary"
      className={cn("gap-1 border-0 font-medium", config.className)}
    >
      <Icon className="h-3 w-3" />
      {config.label}
    </Badge>
  );
}
