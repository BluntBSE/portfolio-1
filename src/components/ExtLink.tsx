import type { ReactNode } from "react";

interface ExtLinkProps {
  href: string;
  children: ReactNode;
}

// An external link that opens in a new tab
function ExtLink({ href, children }: ExtLinkProps) {
  return (
    <a href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  );
}

export default ExtLink;
