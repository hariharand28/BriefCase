import "@fontsource-variable/dm-sans";
import "@fontsource/instrument-serif";
import "@fontsource/instrument-serif/400-italic.css";
import "./style.css";
export const metadata = {
  title: "BriefReady — Project workspace",
  description: "Review client messages and draft a clear project brief.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
