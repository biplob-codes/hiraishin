"use client";

import { useState, useMemo } from "react";
import { JsonView, allExpanded } from "react-json-view-lite";
import "react-json-view-lite/dist/index.css";
import { Check, Copy } from "lucide-react";
import { Button } from "@repo/ui/components/button";

interface MessageContentViewerProps {
  content: string;
}

type JsonViewStyle = NonNullable<Parameters<typeof JsonView>[0]["style"]>;

const themedStyle: JsonViewStyle = {
  container: "font-mono text-sm bg-transparent",
  basicChildStyle: "ml-4 border-l border-border pl-3",
  label: "text-foreground font-medium",
  clickableLabel: "text-foreground font-medium cursor-pointer",
  nullValue: "text-muted-foreground",
  undefinedValue: "text-muted-foreground",
  stringValue: "text-amber-600 dark:text-amber-400",
  booleanValue: "text-blue-600 dark:text-blue-400",
  numberValue: "text-blue-600 dark:text-blue-400",
  otherValue: "text-foreground",
  punctuation: "text-muted-foreground",
  expandIcon: "text-muted-foreground",
  collapseIcon: "text-muted-foreground",
  collapsedContent: "text-muted-foreground italic",
  noQuotesForStringValues: false,
  quotesForFieldNames: true,
};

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

      <div className="overflow-x-auto px-4 py-4">
        {parsed.error ? (
          <pre className="whitespace-pre-wrap font-mono text-sm text-muted-foreground">
            {content}
          </pre>
        ) : (
          <JsonView
            data={parsed.data}
            shouldExpandNode={allExpanded}
            style={themedStyle}
          />
        )}
      </div>
    </div>
  );
}
