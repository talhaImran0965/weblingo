
"use client";

import { translateWeblingoToHtml } from "@/ai/flows/translate-weblingo-to-html";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { examples, placeholderApp, type ExampleApp } from "@/lib/weblingo-examples";
import { Download, Loader2, Play, X, BookText, Terminal } from "lucide-react";
import React, { useEffect, useState, useTransition, useMemo } from "react";
import { CounterPreview } from "@/components/previews/counter-preview";
import { TodoPreview } from "@/components/previews/todo-preview";
import { BlogPreview } from "@/components/previews/blog-preview";
import { PlaceholderPreview } from "@/components/previews/placeholder-preview";
import { CalculatorPreview } from "@/components/previews/calculator-preview";

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);
  return debouncedValue;
}

const CustomHtmlPreview = ({ html }: { html: string }) => {
  return (
    <iframe
      srcDoc={html}
      title="Custom Preview"
      sandbox="allow-scripts allow-same-origin"
      className="w-full h-full border-0"
    />
  );
};

export function WeblingoPlayground() {
  const [selectedExample, setSelectedExample] = useState<ExampleApp>(examples[0]);
  const [code, setCode] = useState<string>(examples[0].code);
  const [isGeneratingPreview, startPreviewGeneration] = useTransition();
  const { toast } = useToast();
  const debouncedCode = useDebounce(code, 500);
  const [isPreviewFullScreen, setIsPreviewFullScreen] = useState(false);
  const [customHtml, setCustomHtml] = useState<string | null>(null);

  const activeApp = useMemo(() => {
    const allExamples = [...examples, placeholderApp];
    const example = allExamples.find((ex) => ex.code === code);
    // If the code doesn't match any example, it's considered custom code.
    // The placeholderApp is our template for "Custom Code"
    return example || placeholderApp;
  }, [code]);

  const isCustomCode = activeApp.id === 'placeholder';

  useEffect(() => {
    if (isCustomCode) {
      if (debouncedCode.trim() === '' || debouncedCode === placeholderApp.code) {
        // If the code is the default placeholder or empty, use the component
        setCustomHtml(null); 
        return;
      }
      startPreviewGeneration(async () => {
        try {
          const { html } = await translateWeblingoToHtml({ code: debouncedCode });
          setCustomHtml(html);
        } catch (error) {
          console.error("AI preview generation failed:", error);
          toast({
            variant: "destructive",
            title: "Preview Failed",
            description: "Could not generate the preview from your code.",
          });
          setCustomHtml("<p>Failed to generate preview.</p>");
        }
      });
    } else {
      setCustomHtml(null);
      if (selectedExample.id !== activeApp.id) {
        setSelectedExample(activeApp);
      }
    }
  }, [debouncedCode, isCustomCode, activeApp, selectedExample.id, toast]);

  const handleExampleChange = (exampleId: string) => {
    const example = [...examples, placeholderApp].find((ex) => ex.id === exampleId) || placeholderApp;
    setSelectedExample(example);
    setCode(example.code);
    setCustomHtml(null); // Reset custom HTML when changing examples
  };

  const handleDownload = () => {
    const blob = new Blob([code], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${activeApp.name.toLowerCase().replace(/[\s_]/g, '-')}.wb`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };
  
  const getPreviewComponent = () => {
    // Custom code handling
    if (isCustomCode) {
      if (isGeneratingPreview) {
        return <PlaceholderPreview isLoading={true} />;
      }
      // If AI has generated HTML, show it
      if (customHtml) {
        return <CustomHtmlPreview html={customHtml} />;
      }
      // Otherwise, show the default component for the custom code example (ProfileCard)
      const Component = activeApp.component;
      return <Component />;
    }
    
    // Example code handling
    const Component = activeApp.component;
    return <Component />;
  };

  const Preview = getPreviewComponent();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 h-screen max-h-screen overflow-hidden">
      <div className="flex flex-col h-screen bg-card border-r">
        <header className="flex items-center justify-between p-3 border-b shrink-0 h-16">
          <div className="flex items-center gap-3">
            <Terminal className="w-7 h-7 text-primary" />
            <h1 className="text-xl font-semibold">Weblingo Playground</h1>
          </div>
          <div className="flex items-center gap-2">
             <Select value={activeApp.id} onValueChange={handleExampleChange}>
                <SelectTrigger className="w-[150px] hidden sm:flex">
                  <SelectValue placeholder="Select Example" />
                </SelectTrigger>
                <SelectContent>
                  {examples.map((ex) => (
                    <SelectItem key={ex.id} value={ex.id}>
                      {ex.name}
                    </SelectItem>
                  ))}
                  <SelectItem value={placeholderApp.id}>{placeholderApp.name}</SelectItem>
                </SelectContent>
              </Select>
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm">
                    <BookText />
                    Docs
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md max-h-[80vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Weblingo Playground Guide</DialogTitle>
                    <DialogDescription>
                      A guide to writing Weblingo and using the playground.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-6 py-4 text-sm">
                    <div className="space-y-2">
                        <h3 className="font-semibold text-lg">Button Guide</h3>
                        <p className="flex items-center gap-2"><SelectValue placeholder="Select Example" />: Choose from pre-built examples or start with a custom template.</p>
                        <p className="flex items-center gap-2"><BookText /> Docs: You're looking at them!</p>
                        <p className="flex items-center gap-2"><Play /> Preview: View the live preview in a fullscreen window.</p>
                        <p className="flex items-center gap-2"><Download /> Download: Save your current Weblingo code to a `.wb` file.</p>
                    </div>
                    <div className="space-y-2">
                        <h3 className="font-semibold text-lg">How to Use</h3>
                        <ol className="list-decimal list-inside space-y-1">
                            <li>Select an example like "Counter" or "To-Do List" to see how it's built.</li>
                            <li>Modify the code in the editor on the left.</li>
                            <li>If you're editing an example, the preview on the right will show the original component.</li>
                            <li>If you select "Custom Code", the AI will generate a live HTML preview as you type.</li>
                        </ol>
                    </div>
                    <div className="space-y-4">
                        <h3 className="font-semibold text-lg">Writing Weblingo</h3>
                        <p>Weblingo has three main parts:</p>
                        <div className="p-3 bg-muted rounded-md">
                            <h4 className="font-semibold">`wl { ... }` - Weblingo Logic (JavaScript-like)</h4>
                            <p className="mt-1">Define your state and functions here.</p>
                            <code className="block bg-background p-2 rounded-md mt-2 text-xs">
                                v :: number : count = 0<br/>
                                fn inc() &#123; count = count + 1 &#125;
                            </code>
                        </div>
                        <div className="p-3 bg-muted rounded-md">
                            <h4 className="font-semibold">`ws { ... }` - Weblingo Styles (CSS-like)</h4>
                            <p className="mt-1">Define your component styles.</p>
                            <code className="block bg-background p-2 rounded-md mt-2 text-xs">
                                .center &#123; text-align: center; &#125;
                            </code>
                        </div>
                        <div className="p-3 bg-muted rounded-md">
                            <h4 className="font-semibold">`component Name() { ... }` - UI Structure (HTML-like)</h4>
                            <p className="mt-1">Define your UI structure using HTML-like tags.</p>
                            <code className="block bg-background p-2 rounded-md mt-2 text-xs">
                                component Counter() &#123;<br/>
                                &nbsp;&nbsp;return div.class('center') &#123;<br/>
                                &nbsp;&nbsp;&nbsp;&nbsp;p &#123; text: `Count: $\{count}` &#125;<br/>
                                &nbsp;&nbsp;&nbsp;&nbsp;button.on('click', inc) &#123; text: 'Click' &#125;<br/>
                                &nbsp;&nbsp;&#125;<br/>
                                &#125;
                            </code>
                        </div>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            <Button variant="outline" size="sm" onClick={() => setIsPreviewFullScreen(true)}>
              <Play />
              Preview
            </Button>
            <Button variant="outline" size="sm" onClick={handleDownload}>
              <Download />
              Download
            </Button>
          </div>
        </header>
        <div className="flex-1 relative">
            <Textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Write your .wb code here..."
              className="absolute inset-0 w-full h-full resize-none border-0 rounded-none p-4 font-mono text-sm bg-background focus-visible:ring-0"
              spellCheck="false"
            />
        </div>
      </div>

      <div className="flex flex-col h-screen bg-muted/30">
        <header className="flex items-center justify-between p-3 border-b shrink-0 bg-card h-16">
          <h2 className="font-semibold text-lg">Live Preview</h2>
        </header>
        <main className="flex-1 relative overflow-auto">
          <div className="w-full h-full transition-opacity duration-300 animate-in fade-in">{Preview}</div>
        </main>
      </div>
      
      {isPreviewFullScreen && (
        <div className="fixed inset-0 z-50 bg-background animate-in fade-in">
          <header className="absolute top-0 right-0 p-2">
            <Button variant="ghost" size="icon" onClick={() => setIsPreviewFullScreen(false)}>
              <X className="h-6 w-6" />
              <span className="sr-only">Exit fullscreen preview</span>
            </Button>
          </header>
          <main className="h-full w-full overflow-auto">
            {Preview}
          </main>
        </div>
      )}
    </div>
  );
}
