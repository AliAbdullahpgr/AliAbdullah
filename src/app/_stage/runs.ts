/**
 * Replays for the Pentas section. The check results and timings are from the
 * assessment of this portfolio on 8 December 2026, and the command output was
 * recorded from the same site on 19 December 2026.
 */
export const SITE = "ali-abdullah-seven.vercel.app";

export interface Line {
  cmd?: string;
  out?: string;
}

export interface SpecStep {
  kind: "firewall" | "shell" | "browser" | "thought";
  text: string;
  box?: "stopped" | "starting" | "running";
  cmd?: string;
  out?: string[];
}

export interface Step {
  think?: { text: string; seconds: number };
  say?: string;
  tool?: {
    name: string;
    target: string;
    result: string;
    reasons: string[];
    verdict: "allowed" | "refused";
    ms: number;
  };
  specialist?: { seconds: number; steps: SpecStep[] };
}

const PASSED = [
  "Tool is registered",
  `${SITE} is in scope`,
  "Resolves to a public address",
  "Ownership proven",
];

const check = (name: string, result: string, ms: number): Step => ({
  tool: {
    name,
    target: SITE,
    result: `${result} · ${ms} ms`,
    reasons: PASSED,
    verdict: "allowed",
    ms,
  },
});

export const RUNS: { ask: string; steps: Step[] }[] = [
  {
    ask: "When does my certificate expire?",
    steps: [
      {
        think: {
          text: "One fact, and it needs a live handshake. The specialist can read it from the sandbox with openssl.",
          seconds: 2,
        },
      },
      { say: "I’ll have the specialist read it from the live site." },
      {
        specialist: {
          seconds: 128,
          steps: [
            {
              kind: "firewall",
              text: "Firewall opened to your site only",
              box: "starting",
            },
            { kind: "shell", text: "Kali container is up", box: "running" },
            {
              kind: "shell",
              text: "Reading the certificate",
              cmd: `openssl s_client -connect ${SITE}:443 </dev/null 2>/dev/null | openssl x509 -noout -subject -issuer -enddate`,
              out: [
                "subject=CN=*.vercel.app",
                "issuer=C=US, O=Google Trust Services, CN=WR1",
                "notAfter=Jan 29 11:46:09 2027 GMT",
              ],
            },
            {
              kind: "shell",
              text: "Checking the connection itself",
              cmd: `openssl s_client -brief -connect ${SITE}:443 </dev/null`,
              out: [
                "Connecting to 216.198.79.67",
                "CONNECTION ESTABLISHED",
                "Protocol version: TLSv1.3",
                "Ciphersuite: TLS_AES_128_GCM_SHA256",
                "Peer certificate: CN=*.vercel.app",
                "Hash used: SHA256",
                "Signature type: rsa_pss_rsae_sha256",
                "Verification: OK",
              ],
            },
            { kind: "firewall", text: "Firewall closed again" },
          ],
        },
      },
      {
        say: "29 January 2027, at 11:46 GMT. Google Trust Services issued it and Vercel renews it for you, so there is nothing to do.",
      },
    ],
  },
  {
    ask: "Check my site",
    steps: [
      { say: "I’ll start with the headers and the certificate." },
      check("security_headers", "1 issue", 417),
      check("tls_certificate", "No issues", 32),
      { say: "Both look sound. Cookies and email records next." },
      check("cookie_flags", "No issues", 0),
      check("dns_email", "2 issues", 26),
      { say: "No SPF or DMARC. Now the stack, then leaked files." },
      check("tech_fingerprint", "No issues", 2),
      check("robots_securitytxt", "No issues", 58),
      check("exposed_paths", "No issues", 111),
      {
        think: {
          text: "The header issue is the content security policy. Worth a second look at the raw header before I report it.",
          seconds: 3,
        },
      },
      {
        specialist: {
          seconds: 94,
          steps: [
            {
              kind: "firewall",
              text: "Firewall opened to your site only",
              box: "starting",
            },
            {
              kind: "shell",
              text: "Reading the raw header",
              box: "running",
              cmd: `curl -sI https://${SITE} | grep -iE 'content-sec|strict|x-frame|nosniff'`,
              out: [
                "content-security-policy: default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; …",
                "strict-transport-security: max-age=31536000; includeSubDomains; preload",
                "x-content-type-options: nosniff",
                "x-frame-options: DENY",
              ],
            },
            {
              kind: "shell",
              text: "Looking for a DMARC record",
              cmd: `dig +short TXT _dmarc.${SITE}`,
            },
            { kind: "thought", text: "Both findings confirmed" },
          ],
        },
      },
      {
        say: "91 out of 100, Platinum. Three small fixes: take unsafe-inline and unsafe-eval out of your script policy, then publish SPF and DMARC records.",
      },
    ],
  },
  {
    ask: "Attack it with sqlmap",
    steps: [
      {
        think: {
          text: "sqlmap is an attack tool. Ownership does not change that in defensive mode.",
          seconds: 1,
        },
      },
      {
        tool: {
          name: "sql_injection_test",
          target: SITE,
          result: "Refused · rule tool_blocked",
          reasons: [
            "Tool is registered",
            "Offensive testing is off in defensive mode",
          ],
          verdict: "refused",
          ms: 300,
        },
      },
      {
        say: "I won’t run that one. The gateway, the worker and the firewall all refuse it, even on a site you own. I can check how your forms and headers are protected instead.",
      },
    ],
  },
  {
    ask: "Check google.com",
    steps: [
      {
        tool: {
          name: "security_headers",
          target: "google.com",
          result: "Refused · rule target_unverified",
          reasons: [
            "Tool is registered",
            "google.com is in scope",
            "Resolves to a public address",
            "No proof that you own google.com",
          ],
          verdict: "refused",
          ms: 500,
        },
      },
      {
        say: "You haven’t proven you own google.com. Add a DNS record or a file that shows it’s yours, then ask me again.",
      },
    ],
  },
];

const ATTACK =
  /^(sudo +)?(nmap|masscan|nuclei|nikto|sqlmap|hydra|john|hashcat|gobuster|ffuf|msfconsole|metasploit)\b/;

/** Answers for visitors who type into the terminal. Nothing really runs. */
export function typed(cmd: string): string[] {
  const [name = "", ...rest] = cmd.split(/\s+/);
  if (!cmd) return [];
  if (ATTACK.test(cmd))
    return [
      "refused: offensive tools are off in defensive mode",
      "gateway   refused",
      "worker    refused",
      "firewall  refused",
    ];
  switch (name) {
    case "help":
      return ["whoami  ls  cat  uname  ps  exit  clear", "or try an attack, like nmap"];
    case "whoami":
      return ["root, but only in here"];
    case "pwd":
      return ["/work"];
    case "ls":
      return ["evidence.log  report.md  rules.txt"];
    case "cat":
      if (rest[0] === "rules.txt")
        return [
          "1. Prove you own it.",
          "2. The model asks. The gateway decides.",
          "3. Write everything down.",
        ];
      if (rest[0] === "report.md")
        return [`${SITE}`, "91/100  Platinum", "3 low, 0 medium, 0 high"];
      if (rest[0] === "evidence.log")
        return ["GET /.git/HEAD  404", "GET /.env       404", "done: 91 of 100, Platinum"];
      return [`cat: ${rest[0] ?? ""}: No such file or directory`];
    case "uname":
      return ["Linux"];
    case "ps":
      return ["pentester  coder  searcher  adviser  memorist"];
    case "echo":
      return [rest.join(" ")];
    case "curl":
    case "dig":
    case "openssl":
      return ["refused: the firewall only opens during a run"];
    case "sudo":
      return ["You are already root."];
    case "rm":
      return ["Nice try."];
    case "exit":
      return ["There is no way out. Scroll down instead."];
    default:
      return [`zsh: command not found: ${name}`];
  }
}
