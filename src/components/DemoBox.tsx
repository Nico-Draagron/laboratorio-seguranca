import { ReactNode } from "react";
import { Card } from "@/components/ui/card";

interface DemoBoxProps {
  children: ReactNode;
  title?: string;
  description?: string;
}

export const DemoBox = ({ children, title, description }: DemoBoxProps) => {
  return (
    <Card className="p-6 bg-muted/30 border-2 border-dashed border-primary/30 hover:border-primary/50 transition-colors">
      {title && (
        <div className="mb-4">
          <h4 className="text-lg font-semibold text-foreground mb-1">{title}</h4>
          {description && (
            <p className="text-sm text-muted-foreground">{description}</p>
          )}
        </div>
      )}
      <div className="space-y-4">
        {children}
      </div>
    </Card>
  );
};
