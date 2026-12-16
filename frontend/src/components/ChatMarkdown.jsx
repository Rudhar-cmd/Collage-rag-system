import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

function replaceTableBreaks(node, insideCell = false) {
  const isTableContent = insideCell || node.type === "tableCell";

  for (const [index, child] of (node.children ?? []).entries()) {
    if (isTableContent && child.type === "html" && /^<br\s*\/?>$/i.test(child.value)) {
      // Render model-generated line breaks without enabling raw HTML.
      node.children[index] = { type: "break", position: child.position };
    } else {
      replaceTableBreaks(child, isTableContent);
    }
  }
}

function remarkTableBreaks() {
  return (tree) => replaceTableBreaks(tree);
}

function ChatTable({ node, ...tableProps }) {
  const headerRow = node?.children
    .find((child) => child.tagName === "thead")?.children
    .find((child) => child.tagName === "tr");
  const columnCount = headerRow?.children.filter((child) => child.tagName === "th").length ?? 0;
  const isWide = columnCount > 3;
  const canScroll = columnCount >= 3;

  return (
    <div className="message-table" data-columns={columnCount}>
      {canScroll && <p className="message-table-hint">Scroll sideways if needed.</p>}
      <div
        className={isWide ? "message-table-scroll message-table-scroll-wide" : "message-table-scroll"}
        role={canScroll ? "region" : undefined}
        aria-label={canScroll ? "Scrollable table" : undefined}
        tabIndex={canScroll ? 0 : undefined}
      >
        <table {...tableProps} />
      </div>
    </div>
  );
}

const markdownPlugins = [remarkGfm, remarkTableBreaks];
const markdownComponents = { table: ChatTable };

export default function ChatMarkdown({ content, documentReply }) {
  return (
    <ReactMarkdown
      remarkPlugins={markdownPlugins}
      components={markdownComponents}
      disallowedElements={documentReply ? ["img", "a"] : undefined}
      unwrapDisallowed
    >
      {content}
    </ReactMarkdown>
  );
}
