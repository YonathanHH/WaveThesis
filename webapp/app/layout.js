import "@fontsource-variable/manrope/index.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "./style.css";
export const metadata = {
  title: "WaveThesis | Aquifer Explorer",
  description:
    "Explore six basalt contact geometries and compare injection pressure in the Reykjanes study.",
};
export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
