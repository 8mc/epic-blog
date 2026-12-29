import { Info, Lightbulb, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";

type CalloutProps = {
  type?: "note" | "tip" | "warning";
  children: React.ReactNode;
};

const config = {
  note: { icon: Info, label: "提示" },
  tip: { icon: Lightbulb, label: "建议" },
  warning: { icon: TriangleAlert, label: "注意" },
};

export function Callout({ type = "note", children }: CalloutProps) {
  const { icon: Icon, label } = config[type];

  return (
    <aside
      className={cn(
        "my-8 rounded-xl border p-5",
        type === "warning" && "border-amber-500/30 bg-amber-500/10",
        type === "tip" && "border-primary/30 bg-primary/10",
        type === "note" && "border-border bg-muted/60",
      )}
    >
      <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-foreground">
        <Icon className="h-4 w-4" />
        {label}
      </div>
      <div className="text-sm leading-7 text-muted-foreground">{children}</div>
    </aside>
  );
}
