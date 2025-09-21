
"use client";

import { generateAppFromDescription } from "@/ai/flows/generate-app-from-description";
import { translateWeblingoToHtml } from "@/ai/flows/translate-weblingo-to-html";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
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
import { Download, Loader2, Sparkles, Terminal, Play, X, BookText } from "lucide-react";
import React, { useEffect, useState, useTransition, useMemo } from "react";
import { CounterPreview } from "@/components/previews/counter-preview";
import { TodoPreview } from "@/components/previews/todo-preview";
import { BlogPreview } from "@/components/previews/blog-preview";
import { PlaceholderPreview } from "@/components/previews/placeholder-preview";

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
  const [isAiLoading, startAiTransition] = useTransition();
  const [isGeneratingPreview, startPreviewGeneration] = useTransition();
  const { toast } = useToast();
  const debouncedCode = useDebounce(code, 500);
  const [isPreviewFullScreen, setIsPreviewFullScreen] = useState(false);
  const [isSuggestDialogOpen, setSuggestDialogOpen] = useState(false);
  const [appDescription, setAppDescription] = useState("");
  const [customHtml, setCustomHtml] = useState<string | null>(null);

  const isCustomCode = useMemo(() => {
    return !examples.some((ex) => ex.code === code);
  }, [code]);

  useEffect(() => {
    if (isCustomCode) {
      if (debouncedCode.trim() === placeholderApp.code.trim() || debouncedCode.trim() === '') {
        setCustomHtml(null);
        return;
      }
      startPreviewGeneration(async () => {
        try {
          const { html } = await translateWeblingoToHtml({ code: debouncedCode });
          setCustomHtml(html);
        } catch (error) {
          console.error("AI preview generation failed:", error);
          setCustomHtml("<p>Failed to generate preview.</p>");
        }
      });
    } else {
      setCustomHtml(null);
      const matchingExample = examples.find((ex) => ex.code === debouncedCode);
      if (matchingExample && selectedExample.id !== matchingExample.id) {
        setSelectedExample(matchingExample);
      }
    }
  }, [debouncedCode, isCustomCode, selectedExample.id]);

  const handleExampleChange = (exampleId: string) => {
    const example = [...examples, placeholderApp].find((ex) => ex.id === exampleId) || placeholderApp;
    setSelectedExample(example);
    setCode(example.code);
    if (example.id === 'placeholder') {
        setCustomHtml(null);
    }
  };

  const handleGenerateApp = () => {
    if (!appDescription.trim()) return;
    startAiTransition(async () => {
      try {
        const { weblingoCode } = await generateAppFromDescription({ appDescription });
        setCode(weblingoCode);
        setSuggestDialogOpen(false);
        setAppDescription("");
        setSelectedExample(placeholderApp);
      } catch (error) {
        console.error("AI app generation failed:", error);
        toast({
          variant: "destructive",
          title: "AI Generation Failed",
          description: "Could not generate the app. Please try again later.",
        });
      }
    });
  };

  const handleDownload = () => {
    const blob = new Blob([code], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${selectedExample.name.toLowerCase().replace(' ', '-')}.wb`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };
  
  const getPreviewComponent = () => {
    if (isCustomCode) {
      if (isGeneratingPreview) {
        return <PlaceholderPreview isLoading={true} />;
      }
      if (customHtml) {
        return <CustomHtmlPreview html={customHtml} />;
      }
       return <PlaceholderPreview isLoading={false} />;
    }
    const matchingExample = examples.find(ex => ex.code === code);
    return matchingExample ? <matchingExample.component /> : <PlaceholderPreview />;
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
             <Select value={isCustomCode ? 'placeholder' : selectedExample.id} onValueChange={handleExampleChange}>
                <SelectTrigger className="w-[150px] hidden sm:flex">
                  <SelectValue placeholder="Select Example" />
                </SelectTrigger>
                <SelectContent>
                  {[...examples, placeholderApp].map((ex) => (
                    <SelectItem key={ex.id} value={ex.id}>
                      {ex.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm">
                    <BookText />
                    Docs
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                  <DialogHeader>
                    <DialogTitle>How to use Weblingo Playground</DialogTitle>
                    <DialogDescription>
                      Here's a quick guide to get you started.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <p>1. Select an example from the dropdown to see how it works.</p>
                    <p>2. Edit the code in the text area. The live preview will update automatically.</p>
                    <p>3. Click the <Sparkles className="inline-block h-4 w-4" /> button to generate an app from a description.</p>
                    <p>4. Click the <Play className="inline-block h-4 w-4" /> button to see a fullscreen preview.</p>
                    <p>5. Click the <Download className="inline-block h-4 w-4" /> button to download your code.</p>
                  </div>
                </DialogContent>
              </Dialog>
              <Dialog open={isSuggestDialogOpen} onOpenChange={setSuggestDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm">
                    <Sparkles />
                    Suggest
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-lg">
                  <DialogHeader>
                    <DialogTitle>Generate App from Description</DialogTitle>
                    <DialogDescription>
                      Describe the application you want to build, and the AI will generate the Weblingo code for you.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <Textarea
                      value={appDescription}
                      onChange={(e) => setAppDescription(e.target.value)}
                      placeholder="e.g., 'A simple weather app that shows the current temperature for a city.'"
                      className="min-h-[100px]"
                    />
                  </div>
                  <DialogFooter>
                    <Button onClick={handleGenerateApp} disabled={isAiLoading || !appDescription.trim()}>
                      {isAiLoading ? <Loader2 className="animate-spin" /> : "Generate"}
                    </Button>
                  </DialogFooter>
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
