"use client";

import { useState } from "react";
import * as math from "mathjs";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function CalculatorPreview() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState("");

  const handleButtonClick = (value: string) => {
    if (result && !"+-*/".includes(value)) {
        setInput(value);
        setResult("");
    } else {
        setInput(input + value);
    }
  };

  const handleClear = () => {
    setInput("");
    setResult("");
  };

  const handleCalculate = () => {
    try {
      if (!input) return;
      // Use mathjs to safely evaluate the expression
      const evalResult = math.evaluate(input);
      setResult(String(evalResult));
      setInput(String(evalResult));
    } catch (error) {
      setResult("Error");
    }
  };
  
  const handleBackspace = () => {
    setInput(input.slice(0, -1));
  };

  const buttons = [
    '7', '8', '9', '/',
    '4', '5', '6', '*',
    '1', '2', '3', '-',
    '0', '.', '=', '+'
  ];

  return (
    <div className="flex items-center justify-center h-full p-4 bg-background">
      <Card className="w-full max-w-xs shadow-lg">
        <CardHeader>
          <CardTitle>Calculator</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-muted rounded-md p-2 mb-4 text-right">
            <Input 
              readOnly 
              value={input || "0"}
              className="text-2xl font-mono h-12 border-0 bg-transparent text-right"
            />
            {result && <div className="text-sm text-muted-foreground min-h-[20px] pr-1">{result}</div>}
          </div>
          <div className="grid grid-cols-4 gap-2">
            <Button variant="secondary" className="col-span-2" onClick={handleClear}>AC</Button>
            <Button variant="secondary" onClick={handleBackspace}>C</Button>
            {buttons.map((btn) => {
              if (btn === '=') {
                return <Button key={btn} onClick={handleCalculate} variant="default">{btn}</Button>;
              }
              return (
                <Button key={btn} onClick={() => handleButtonClick(btn)} variant="outline">{btn}</Button>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
