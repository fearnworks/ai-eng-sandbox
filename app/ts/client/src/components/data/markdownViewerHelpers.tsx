import { alpha, type Theme } from "@mui/material";
import type { ReactNode } from "react";
import type { Components } from "react-markdown";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import remarkGfm from "remark-gfm";

const headingStyles = (theme: Theme) => ({
  "& h1": {
    fontSize: "2.125rem",
    fontWeight: 400,
    lineHeight: 1.235,
    mt: 3,
    mb: 2,
    borderBottom: `1px solid ${theme.palette.divider}`,
    pb: 1,
  },
  "& h2": {
    fontSize: "1.5rem",
    fontWeight: 400,
    lineHeight: 1.334,
    mt: 2.5,
    mb: 1.5,
    borderBottom: `1px solid ${theme.palette.divider}`,
    pb: 0.5,
  },
  "& h3": {
    fontSize: "1.25rem",
    fontWeight: 400,
    lineHeight: 1.6,
    mt: 2,
    mb: 1,
  },
  "& h4": {
    fontSize: "1.125rem",
    fontWeight: 500,
    lineHeight: 1.6,
    mt: 1.5,
    mb: 1,
  },
  "& h5": {
    fontSize: "1rem",
    fontWeight: 700,
    lineHeight: 1.75,
    mt: 1.5,
    mb: 0.75,
  },
  "& h6": {
    fontSize: "0.875rem",
    fontWeight: 700,
    lineHeight: 1.57,
    mt: 1.5,
    mb: 0.75,
  },
});

const textStyles = () => ({
  "& p": {
    fontSize: "1rem",
    lineHeight: 1.5,
    mb: 2,
  },
  "& ul, & ol": {
    fontSize: "1rem",
    lineHeight: 1.5,
    pl: 3,
    mb: 2,
  },
  "& li": {
    mb: 0.5,
  },
});

const codeStyles = (theme: Theme) => ({
  "& code:not(pre code)": {
    backgroundColor:
      theme.palette.mode === "dark" ? alpha(theme.palette.primary.main, 0.15) : alpha(theme.palette.primary.main, 0.08),
    color: theme.palette.text.primary,
    px: 0.75,
    py: 0.25,
    borderRadius: 0.5,
    fontSize: "0.875em",
    fontFamily: "monospace",
  },
  "& pre": {
    backgroundColor:
      theme.palette.mode === "dark" ? alpha(theme.palette.primary.main, 0.12) : alpha(theme.palette.primary.main, 0.05),
    color: theme.palette.text.primary,
    p: 2,
    borderRadius: 1,
    overflow: "auto",
    overflowX: "auto",
    maxWidth: "100%",
    mb: 2,
    "& code": {
      backgroundColor: "transparent",
      color: "inherit",
      padding: 0,
      fontSize: "0.875rem",
      fontFamily: "monospace",
      whiteSpace: "pre",
    },
  },
});

const blockquoteStyles = (theme: Theme) => ({
  "& blockquote": {
    borderLeft: `4px solid ${theme.palette.primary.main}`,
    pl: 2,
    py: 0.5,
    ml: 0,
    color: theme.palette.text.secondary,
    fontStyle: "italic",
    mb: 2,
  },
});

const linkStyles = (theme: Theme) => ({
  "& a": {
    color: theme.palette.primary.main,
    textDecoration: "none",
    "&:hover": {
      textDecoration: "underline",
    },
  },
});

const tableStyles = (theme: Theme) => ({
  "& table": {
    width: "100%",
    maxWidth: "100%",
    borderCollapse: "collapse",
    mb: 2,
    display: "block",
    overflowX: "auto",
    "& th, & td": {
      border: `1px solid ${theme.palette.divider}`,
      padding: theme.spacing(1, 2),
      textAlign: "left",
    },
    "& th": {
      backgroundColor: theme.palette.action.hover,
      fontWeight: 700,
    },
    "& tr:nth-of-type(even)": {
      backgroundColor: theme.palette.action.hover,
    },
  },
});

const miscStyles = (theme: Theme) => ({
  "& input[type='checkbox']": {
    mr: 1,
  },
  "& hr": {
    border: "none",
    borderTop: `1px solid ${theme.palette.divider}`,
    my: 3,
  },
  "& del": {
    color: theme.palette.text.secondary,
  },
});

export const markdownBaseStyles = (theme: Theme) => ({
  width: "100%",
  maxWidth: "100%",
  overflowWrap: "break-word",
  wordBreak: "break-word",
  ...headingStyles(theme),
  ...textStyles(),
  ...codeStyles(theme),
  ...blockquoteStyles(theme),
  ...linkStyles(theme),
  ...tableStyles(theme),
  ...miscStyles(theme),
});

const markdownLink: Components["a"] = ({ href, children }) => (
  <a
    href={href}
    target={href?.startsWith("#") ? undefined : "_blank"}
    rel={href?.startsWith("#") ? undefined : "noopener noreferrer"}
  >
    {children}
  </a>
);

const markdownComponents: Components = {
  a: markdownLink,
};

function sanitizeUrl(url: string): string {
  if (
    url.startsWith("https://") ||
    url.startsWith("http://") ||
    url.startsWith("/") ||
    url.startsWith("./") ||
    url.startsWith("../") ||
    url.startsWith("#")
  ) {
    return url;
  }
  return "";
}

export function renderMarkdownContent(content: string): ReactNode {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[rehypeHighlight]}
      skipHtml
      urlTransform={sanitizeUrl}
      components={markdownComponents}
    >
      {content}
    </ReactMarkdown>
  );
}
