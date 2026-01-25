import type { ReactNode } from 'react';

interface CodeBlockProps {
  children: ReactNode;
}

const CodeBlock = ({ children }: CodeBlockProps) => {
  return <pre className="code-block"><code>{children}</code></pre>;
};

export default CodeBlock;
