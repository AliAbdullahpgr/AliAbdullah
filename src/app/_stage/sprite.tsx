import type { AgentId } from "./agents";

/**
 * The agents as their own marks, split into parts so the mark itself can move:
 * Claude Code steps on its four legs, Codex and Command Code roll, OpenCode
 * waddles, Kiro floats and Antigravity strides on its arch.
 */
const marks: Record<AgentId, React.ReactNode> = {
  claude: (
    <svg viewBox="0 0 24 20" fill="#d97757">
      <path className="legs-a" d="M4.49 16H6v4H4.49zM15 16h1.51v4H15z" />
      <path className="legs-b" d="M7.49 16H9v4H7.49zM18 16h1.49v4H18z" />
      <g className="torso">
        <path className="arm" d="M0 10.95h4v3.1H0z" />
        <path className="arm" d="M20 10.95h4v3.1h-4z" />
        <path d="M3 5h18v12.08H3z" />
        <path
          className="eyes"
          fill="#111"
          d="M6 8.1h1.49v2.85H6zM16.51 8.1H18v2.85h-1.49z"
        />
      </g>
    </svg>
  ),
  codex: (
    <svg viewBox="0 0 24 24" fill="url(#codex-fill)">
      {/* Codex's own colours: a violet-to-blue cloud with a white prompt */}
      <defs>
        <linearGradient id="codex-fill" x1="12" x2="12" y1="0" y2="24" gradientUnits="userSpaceOnUse">
          <stop stopColor="#B1A7FF" />
          <stop offset=".5" stopColor="#7A9DFF" />
          <stop offset="1" stopColor="#3941FF" />
        </linearGradient>
      </defs>
      <g className="roll">
        <path d="M8.086.457a6.105 6.105 0 013.046-.415c1.333.153 2.521.72 3.564 1.7a.117.117 0 00.107.029c1.408-.346 2.762-.224 4.061.366l.063.03.154.076c1.357.703 2.33 1.77 2.918 3.198.278.679.418 1.388.421 2.126a5.655 5.655 0 01-.18 1.631.167.167 0 00.04.155 5.982 5.982 0 011.578 2.891c.385 1.901-.01 3.615-1.183 5.14l-.182.22a6.063 6.063 0 01-2.934 1.851.162.162 0 00-.108.102c-.255.736-.511 1.364-.987 1.992-1.199 1.582-2.962 2.462-4.948 2.451-1.583-.008-2.986-.587-4.21-1.736a.145.145 0 00-.14-.032c-.518.167-1.04.191-1.604.185a5.924 5.924 0 01-2.595-.622 6.058 6.058 0 01-2.146-1.781c-.203-.269-.404-.522-.551-.821a7.74 7.74 0 01-.495-1.283 6.11 6.11 0 01-.017-3.064.166.166 0 00.008-.074.115.115 0 00-.037-.064 5.958 5.958 0 01-1.38-2.202 5.196 5.196 0 01-.333-1.589 6.915 6.915 0 01.188-2.132c.45-1.484 1.309-2.648 2.577-3.493.282-.188.55-.334.802-.438.286-.12.573-.22.861-.304a.129.129 0 00.087-.087A6.016 6.016 0 015.635 2.31C6.315 1.464 7.132.846 8.086.457z" />
        <g fill="#fff">
          <path d="M7.282 8.307a.848.848 0 00-1.473.842l1.694 2.965-1.688 2.848a.849.849 0 001.46.864l1.94-3.272a.849.849 0 00.007-.854l-1.94-3.393z" />
          <path
            className="cursor"
            d="M12.728 14.547a.849.849 0 000 1.695h4.848a.849.849 0 000-1.696h-4.848z"
          />
        </g>
      </g>
    </svg>
  ),
  opencode: (
    <svg viewBox="2 2 20 20" fill="currentColor">
      <g className="waddle">
        {/* The window is dark above and grey below, as in OpenCode's mark */}
        <path fill="#4b4b4b" d="M8 12h8v6H8z" />
        <path fillRule="evenodd" d="M16 6H8v12h8V6zm4 16H4V2h16v20z" />
        <path className="lid" d="M7.9 5.9h8.2v12.2H7.9z" />
      </g>
    </svg>
  ),
  command: (
    <svg viewBox="0 0 24 24" fill="currentColor">
      <g className="roll">
        <path
          fillRule="evenodd"
          d="M19.334 0a4.67 4.67 0 0 0-4.666 4.668v2H9.334v-2A4.67 4.67 0 0 0 4.668 0 4.67 4.67 0 0 0 0 4.668a4.67 4.67 0 0 0 4.668 4.665h2v5.334h-2A4.67 4.67 0 0 0 0 19.334 4.67 4.67 0 0 0 4.668 24a4.67 4.67 0 0 0 4.666-4.666v-2h5.334v2A4.67 4.67 0 0 0 19.334 24 4.67 4.67 0 0 0 24 19.334a4.67 4.67 0 0 0-4.666-4.667h-2V9.333h2A4.67 4.67 0 0 0 24 4.668 4.673 4.673 0 0 0 19.334 0m-2 6.666v-2c0-1.107.893-2 2-2s2 .893 2 2-.893 2-2 2zm-12.668 0c-1.107 0-2-.893-2-2s.893-2 2-2 2 .893 2 2v2zm4.666 8V9.334h5.334v5.334zm10.002 6.667c-1.107 0-2-.893-2-2v-2h2c1.107 0 2 .892 2 2 0 1.107-.893 2-2 2m-14.668 0c-1.107 0-2-.893-2-2 0-1.108.893-2 2-2h2v2c0 1.107-.893 2-2 2"
        />
      </g>
    </svg>
  ),
  kiro: (
    <svg viewBox="4.4 3.2 15.6 17">
      <g className="ghost">
        <path
          fill="#fff"
          stroke="#111"
          strokeWidth=".9"
          strokeLinejoin="round"
          d="M7.97 16.376c-1.644 3.642 1.86 4.556 4.443 2.424.76 2.39 3.608.607 4.631-1.247 2.251-4.084 1.342-8.249 1.108-9.108-1.6-5.859-9.6-5.869-10.976.03-.323 1.033-.328 2.206-.507 3.423-.09.617-.16 1.009-.393 1.655-.139.373-.323.7-.62 1.257-.458.865-.264 2.53 2.101 1.665l.224-.1z"
        />
        <path
          className="eyes"
          fill="#111"
          d="M12.722 10.985c-.656 0-.755-.785-.755-1.252 0-.423.074-.756.218-.97a.61.61 0 01.537-.283c.229 0 .428.095.567.289.159.218.243.55.243.964 0 .785-.303 1.252-.805 1.252zm2.703 0c-.656 0-.755-.785-.755-1.252 0-.423.074-.756.219-.97a.61.61 0 01.536-.283c.229 0 .428.095.567.289.159.218.243.55.243.964 0 .785-.303 1.252-.805 1.252z"
        />
      </g>
    </svg>
  ),
  antigravity: (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      className="stride"
      src="/agents/antigravity-color.svg"
      alt=""
      width={48}
      height={48}
      draggable={false}
    />
  ),
};

export function Sprite({ id }: { id: AgentId }) {
  return (
    <span className={`sprite sprite-${id}`} aria-hidden="true">
      {marks[id]}
    </span>
  );
}
