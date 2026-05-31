import React, { useState, ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import { Copy, Check } from "lucide-react";
import { motion } from "motion/react";

interface CodeBlockProps {
  language: string;
  value: string;
}

export function CodeBlock({ language, value }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="my-3 overflow-hidden rounded-lg border border-neutral-800 bg-neutral-950 font-mono text-xs">
      <div className="flex items-center justify-between bg-neutral-900 px-4 py-2 text-neutral-400 select-none">
        <span className="text-[10px] font-semibold uppercase">{language || "code"}</span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-[10px] hover:text-white transition-colors"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-green-400" />
              <span className="text-green-400 font-medium">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              <span>Copy code</span>
            </>
          )}
        </button>
      </div>
      <div className="overflow-x-auto p-4 text-neutral-200 leading-relaxed max-w-full font-mono">
        <pre className="whitespace-pre"><code>{value}</code></pre>
      </div>
    </div>
  );
}

interface StreamingTextProps {
  text: string;
}

function StreamingText({ text }: StreamingTextProps) {
  const words = text.split(/(\s+)/);
  
  return (
    <>
      {words.map((word, i) => {
        if (/^\s+$/.test(word)) {
          return <span key={i}>{word}</span>;
        }
        
        return (
          <motion.span
            key={`${word}-${i}`}
            initial={{ opacity: 0, scale: 0.94, filter: "blur(2px)", y: 2 }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)", y: 0 }}
            transition={{
              duration: 0.24,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="inline-block"
          >
            {word}
          </motion.span>
        );
      })}
    </>
  );
}

interface MarkdownRendererProps {
  content: string;
  isStreaming?: boolean;
}

export default function MarkdownRenderer({ content, isStreaming = false }: MarkdownRendererProps) {
  const animateText = (node: ReactNode): ReactNode => {
    if (typeof node === "string") {
      return <StreamingText text={node} />;
    }
    if (Array.isArray(node)) {
      return node.map((child, index) => <React.Fragment key={index}>{animateText(child)}</React.Fragment>);
    }
    if (React.isValidElement(node)) {
      if (node.props && (node.props as any).children) {
        return React.cloneElement(node, {
          ...(node.props as any),
          children: animateText((node.props as any).children)
        });
      }
    }
    return node;
  };

  return (
    <div className="markdown-body prose prose-invert max-w-none text-xs sm:text-sm text-neutral-200 leading-7 font-sans">
      <ReactMarkdown
        components={{
          code({ node, className, children, ...props }) {
            const match = /language-(\w+)/.exec(className || "");
            const isInline = !match && !String(children).includes("\n");
            const codeString = String(children).replace(/\n$/, "");

            if (!isInline) {
              return (
                <CodeBlock
                  language={match ? match[1] : "code"}
                  value={codeString}
                />
              );
            }

            return (
              <code
                className="rounded bg-neutral-900 px-1.5 py-0.5 font-mono text-xs text-white border border-neutral-800"
                {...props}
              >
                {children}
              </code>
            );
          },
          p({ children }) {
            return (
              <p className="mb-3 last:mb-0 text-neutral-200">
                {isStreaming ? animateText(children) : children}
              </p>
            );
          },
          h1({ children }) {
            return (
              <h1 className="text-lg font-bold text-white mt-4 mb-2">
                {isStreaming ? animateText(children) : children}
              </h1>
            );
          },
          h2({ children }) {
            return (
              <h2 className="text-base font-semibold text-white mt-3 mb-1.5">
                {isStreaming ? animateText(children) : children}
              </h2>
            );
          },
          h3({ children }) {
            return (
              <h3 className="text-sm font-medium text-white mt-2 mb-1">
                {isStreaming ? animateText(children) : children}
              </h3>
            );
          },
          ul({ children }) {
            return <ul className="list-disc pl-5 mb-3 space-y-1 text-neutral-300">{children}</ul>;
          },
          ol({ children }) {
            return <ol className="list-decimal pl-5 mb-3 space-y-1 text-neutral-300">{children}</ol>;
          },
          li({ children }) {
            return (
              <li className="text-neutral-300">
                {isStreaming ? animateText(children) : children}
              </li>
            );
          },
          blockquote({ children }) {
            return (
              <blockquote className="border-l-2 border-neutral-600 pl-4 my-2 italic text-neutral-400">
                {isStreaming ? animateText(children) : children}
              </blockquote>
            );
          },
          a({ href, children }) {
            return (
              <a
                href={href}
                target="_blank"
                referrerPolicy="no-referrer"
                className="text-neutral-300 underline font-medium hover:text-white transition"
              >
                {isStreaming ? animateText(children) : children}
              </a>
            );
          }
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
