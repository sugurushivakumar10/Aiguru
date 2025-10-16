import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ChevronRight, LucideIcon } from "lucide-react";

interface ReviewCardProps {
  icon: LucideIcon;
  title: string;
  children: React.ReactNode;
  onEdit?: () => void;
}

export default function ReviewCard({ icon: Icon, title, children, onEdit }: ReviewCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
        <div className="flex items-center gap-2">
          <Icon className="w-5 h-5 text-muted-foreground" />
          <h3 className="font-semibold">{title}</h3>
        </div>
        {onEdit && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onEdit}
            className="text-primary"
            data-testid={`button-edit-${title.toLowerCase().replace(/\s+/g, '-')}`}
          >
            Edit
            <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-2">
        {children}
      </CardContent>
    </Card>
  );
}

export function ReviewItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-medium text-right" data-testid={`text-${label.toLowerCase().replace(/\s+/g, '-')}`}>
        {value}
      </span>
    </div>
  );
}
