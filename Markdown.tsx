import ReactMarkdown from "react-markdown";
import gfm from "remark-gfm";

export default function Markdown({ children }: { children: string }) {
  return (
    <div className="prose-eow overflow-x-auto">
      <ReactMarkdown remarkPlugins={[gfm]}>{children}</ReactMarkdown>
    </div>
  );
}
