"use client";

import { Button } from "@repo/ui/components/button";
import { Check, Copy } from "lucide-react";
import { useMemo, useState } from "react";
import "react-json-view-lite/dist/index.css";
import { JsonViewer } from "./JsonViewer";

interface MessageContentViewerProps {
  content: string;
}

export function MessageContentViewer({ content }: MessageContentViewerProps) {
  const [copied, setCopied] = useState(false);

  const parsed = useMemo<{ data: object | unknown[]; error: boolean }>(() => {
    try {
      const result = JSON.parse(content);
      return { data: result, error: false };
    } catch {
      return { data: {}, error: true };
    }
  }, [content]);

  async function handleCopy() {
    const textToCopy = parsed.error
      ? content
      : JSON.stringify(parsed.data, null, 2);
    await navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="rounded-md border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <span className="    text-foreground">Message content</span>

        <Button
          variant="ghost"
          size="sm"
          onClick={handleCopy}
          className="h-7 gap-1.5 text-muted-foreground"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5" />
          ) : (
            <Copy className="h-3.5 w-3.5" />
          )}
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>

      <JsonViewer content={content} />
    </div>
  );
}
