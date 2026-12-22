import { readFileSync } from "node:fs";
import path from "node:path";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export const metadata = {
  title: "HUMAN.md — read the file",
};

export default function ReadPage() {
  const raw = readFileSync(path.join(process.cwd(), "content/human.md"), "utf8");

  return (
    <div className="reading">
      <a className="read__back" href="/">
        ← watch
      </a>
      <article className="read">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            h2: ({ children }) => (
              <h2>
                <span className="mk">##</span>
                {children}
              </h2>
            ),
            h3: ({ children }) => (
              <h3>
                <span className="mk">###</span>
                {children}
              </h3>
            ),
          }}
        >
          {raw}
        </ReactMarkdown>
      </article>
    </div>
  );
}
