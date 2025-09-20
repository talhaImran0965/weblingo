import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Code2 } from "lucide-react";

export function PlaceholderPreview() {
  return (
    <div className="flex items-center justify-center h-full p-8 bg-muted/30">
      <div className="w-full max-w-md text-center">
        <div className="flex justify-center mb-6">
            <Code2 className="w-16 h-16 text-muted-foreground/50" strokeWidth={1.5} />
        </div>
        <h2 className="text-xl font-semibold text-foreground mb-2">Custom Weblingo Code</h2>
        <p className="text-muted-foreground">
          The live preview for custom code is not yet available.
          <br />
          Select one of the examples from the dropdown to see its rendered output.
        </p>
      </div>
    </div>
  );
}
