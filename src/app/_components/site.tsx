import { Nav } from "./nav";
import { TileSymbols } from "./tile-wall";

/** Frame and theme for every page outside the dashboard. */
export function Site({ children }: { children: React.ReactNode }) {
  return (
    <div className="site">
      <TileSymbols />
      <Nav />
      {children}
    </div>
  );
}
