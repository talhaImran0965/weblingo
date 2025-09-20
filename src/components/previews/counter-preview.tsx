"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function CounterPreview() {
  const [count, setCount] = useState(0);

  return (
    <div className="flex items-center justify-center h-full p-8 bg-background">
      <Card className="w-full max-w-sm text-center shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Counter</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-6 pt-2 pb-8">
          <p className="text-6xl font-bold text-primary">{count}</p>
          <Button onClick={() => setCount(count + 1)} size="lg">
            Click me
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
