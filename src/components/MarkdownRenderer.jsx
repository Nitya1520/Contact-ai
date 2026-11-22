import React from 'react';

/**
 * Lightweight, zero-dependency Markdown renderer for ContactAI.
 * Formats headings, bullet lists, bold text, inline code, and links
 * into modern, accessible Tailwind HTML elements.
 */

// Helper to format inline markdown elements (bold, code, links)
function formatInline(text) {
  if (!text) return '';

  // Tokenize string for code, bold, links
  const tokens = [];
  let remaining = text;
  let keyIdx = 0;

  while (remaining.length > 0) {
    // 1. Inline code: `code`
    const codeMatch = remaining.match(/`([^`]+)`/);
    // 2. Bold text: **bold**
    const boldMatch = remaining.match(/\*\*([^*]+)\*\*/);
    // 3. Link: [label](url)
    const linkMatch = remaining.match(/\[([^\]]+)\]\(([^)]+)\)/);

    // Find whichever comes first
    const matches = [
      codeMatch ? { type: 'code', index: codeMatch.index, match: codeMatch } : null,
      boldMatch ? { type: 'bold', index: boldMatch.index, match: boldMatch } : null,
      linkMatch ? { type: 'link', index: linkMatch.index, match: linkMatch } : null,
    ].filter(Boolean).sort((a, b) => a.index - b.index);

    if (matches.length === 0) {
      tokens.push(<React.Fragment key={keyIdx}>{remaining}</React.Fragment>);
      break;
    }

    const first = matches[0];

    // Push preceding plain text
    if (first.index > 0) {
      tokens.push(
        <React.Fragment key={keyIdx++}>
          {remaining.slice(0, first.index)}
        </React.Fragment>
      );
    }

    if (first.type === 'code') {
      tokens.push(
        <code
          key={keyIdx++}
          className="px-1.5 py-0.5 mx-0.5 text-[11px] font-mono rounded-md bg-slate-200/80 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 border border-slate-300/40 dark:border-slate-700/50"
        >
          {first.match[1]}
        </code>
      );
    } else if (first.type === 'bold') {
      tokens.push(
        <strong
          key={keyIdx++}
          className="font-bold text-slate-800 dark:text-slate-100"
        >
          {first.match[1]}
        </strong>
      );
    } else if (first.type === 'link') {
      tokens.push(
        <a
          key={keyIdx++}
          href={first.match[2]}
          target="_blank"
          rel="noreferrer"
          className="text-indigo-600 dark:text-indigo-400 underline hover:text-indigo-700"
        >
          {first.match[1]}
        </a>
      );
    }

    remaining = remaining.slice(first.index + first.match[0].length);
  }

  return tokens;
}

export default function MarkdownRenderer({ content, className = '' }) {
  if (!content) return null;

  const lines = content.split('\n');
  const elements = [];
  let currentList = [];
  let blockKey = 0;

  function flushList() {
    if (currentList.length > 0) {
      elements.push(
        <ul key={`ul-${blockKey++}`} className="space-y-2 my-2.5 pl-1">
          {currentList.map((item, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2.5 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-300"
            >
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0 shadow-sm" />
              <div className="flex-grow">{formatInline(item)}</div>
            </li>
          ))}
        </ul>
      );
      currentList = [];
    }
  }

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (!trimmed) {
      flushList();
      continue;
    }

    // Bullet point: - Item or * Item
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      const itemText = trimmed.slice(2).trim();
      currentList.push(itemText);
      continue;
    }

    flushList();

    // Headings
    if (trimmed.startsWith('### ')) {
      elements.push(
        <h4
          key={`h4-${blockKey++}`}
          className="text-xs sm:text-sm font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mt-2 mb-1.5 flex items-center gap-1.5"
        >
          {formatInline(trimmed.slice(4))}
        </h4>
      );
    } else if (trimmed.startsWith('## ')) {
      elements.push(
        <h3
          key={`h3-${blockKey++}`}
          className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white mt-3 mb-2"
        >
          {formatInline(trimmed.slice(3))}
        </h3>
      );
    } else if (trimmed.startsWith('# ')) {
      elements.push(
        <h2
          key={`h2-${blockKey++}`}
          className="text-base sm:text-lg font-black text-slate-900 dark:text-white mt-4 mb-2"
        >
          {formatInline(trimmed.slice(2))}
        </h2>
      );
    } else {
      // Normal paragraph
      elements.push(
        <p
          key={`p-${blockKey++}`}
          className="text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-300 my-1.5"
        >
          {formatInline(trimmed)}
        </p>
      );
    }
  }

  flushList();

  return <div className={`space-y-1 ${className}`}>{elements}</div>;
}
