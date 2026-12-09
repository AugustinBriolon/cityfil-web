import Link from "next/link";

import { PROSE_BODY, PROSE_LINK, PROSE_SECTION_TITLE } from "@/components/app/prose";
import type { ArticleBlock, Inline } from "@/lib/content/article";

function Inlines({ inlines }: { inlines: Inline[] }) {
  return inlines.map((inline, index) => {
    if (inline.kind === "text") return inline.text;
    // Site paths stay in the app router; other addresses open as plain links.
    return inline.href.startsWith("/") ? (
      <Link key={index} href={inline.href} className={PROSE_LINK}>
        {inline.text}
      </Link>
    ) : (
      <a key={index} href={inline.href} className={PROSE_LINK} rel="noopener">
        {inline.text}
      </a>
    );
  });
}

/** An article's blocks as text and elements: nothing from the file is ever rendered as HTML. */
export function ArticleBody({ blocks }: { blocks: ArticleBlock[] }) {
  return blocks.map((block, index) => {
    switch (block.kind) {
      case "heading":
        return block.level === 2 ? (
          <h2 key={index} className={PROSE_SECTION_TITLE}>
            {block.text}
          </h2>
        ) : (
          <h3 key={index} className="text-lg font-semibold tracking-tight">
            {block.text}
          </h3>
        );
      case "paragraph":
        return (
          <p key={index} className={PROSE_BODY}>
            <Inlines inlines={block.inlines} />
          </p>
        );
      case "list":
        return (
          <ul key={index} className={`${PROSE_BODY} flex list-disc flex-col gap-1 pl-6`}>
            {block.items.map((item, itemIndex) => (
              <li key={itemIndex}>
                <Inlines inlines={item} />
              </li>
            ))}
          </ul>
        );
      case "table":
        return (
          <div key={index} className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  {block.header.map((cell) => (
                    <th key={cell} scope="col" className="border-b border-border py-2 pr-4 text-left font-semibold">
                      {cell}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row, rowIndex) => (
                  <tr key={rowIndex}>
                    {row.map((cell, cellIndex) => (
                      <td key={cellIndex} className="border-b border-border py-2 pr-4 tabular-nums">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
    }
  });
}
