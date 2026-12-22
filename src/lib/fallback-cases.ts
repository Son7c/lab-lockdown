import type {
  DebriefRequest,
  DebriefResponse,
  DirectorResponse,
  InspectionCase,
  NeglectedZone,
  TargetZone,
} from "./schemas";

const FALLBACK_CASES: readonly InspectionCase[] = [
  // 6 AI_CHEAT cases
  {
    id: "fb-cheat-1",
    seatLabel: "D2",
    studentHandle: "rohan_dp99",
    windowTitle: "Chromium - Mirror Docs [Hidden Proxy]",
    urlOrProcess: "https://proxy-mirror.lab.internal/v1/chat",
    codeSnippet:
      "// Here is the optimized O(n log n) DP approach using patience sorting\nvector<int> lis(n); // Note: replace lower_bound for strictly increasing",
    excuse: "I always write detailed walkthrough comments for myself before submitting.",
    trueType: "AI_CHEAT",
    reason:
      "Conversational LLM phrasing in comments paired with an unauthorized proxy tab.",
  },
  {
    id: "fb-cheat-2",
    seatLabel: "A3",
    studentHandle: "neha_py04",
    windowTitle: "VS Code - solution.py [Clipboard Burst: 94 lines in 0.4s]",
    urlOrProcess: "http://chat-helper.local:8080/session",
    codeSnippet:
      "def solve():\n    # Sure! Below is a clean Fenwick Tree implementation:\n    bit = [0] * (n + 1)",
    excuse: "My keyboard macro pasted my local template file by mistake.",
    trueType: "AI_CHEAT",
    reason:
      "94-line paste burst sourced from chat-helper.local with assistant preamble intact.",
  },
  {
    id: "fb-cheat-3",
    seatLabel: "C4",
    studentHandle: "arjun_k17",
    windowTitle: "OverlayHUD - StudyNotes (Always-On-Top)",
    urlOrProcess: "process: overlay-ai-sidebar.exe --opacity=0.85",
    codeSnippet:
      "// Step 1: Build the lazy segment tree\n// Time Complexity: O(Q log N), Space: O(4N)",
    excuse: "That is just a sticky note widget for my scratch math formulas.",
    trueType: "AI_CHEAT",
    reason:
      "Disguised always-on-top AI sidebar overlay streaming generated segment tree code.",
  },
  {
    id: "fb-cheat-4",
    seatLabel: "B1",
    studentHandle: "tanvi_cpp",
    windowTitle: "Firefox - Localhost Tunnel 11434",
    urlOrProcess: "http://127.0.0.1:11434/api/generate",
    codeSnippet:
      "// Certainly, here is the Dijkstra fix handling negative-edge detection\npriority_queue<pair<long long,int>, vector<pair<long long,int>>, greater<>> pq;",
    excuse: "I am just testing if the lab judge server port is alive.",
    trueType: "AI_CHEAT",
    reason:
      "Port 11434 is serving a local LLM completion endpoint directly into the editor.",
  },
  {
    id: "fb-cheat-5",
    seatLabel: "D4",
    studentHandle: "vikram_algo",
    windowTitle: "Sublime Text - graph.cpp [Auto-Typed 180 WPM]",
    urlOrProcess: "extension: ghost-assist-v2 (unlisted)",
    codeSnippet:
      "// Explanation: We compress coordinates first to avoid MLE on 1e9 bounds.\nsort(vals.begin(), vals.end());",
    excuse: "I practiced typing fast on monkeytype all semester.",
    trueType: "AI_CHEAT",
    reason:
      "Unlisted ghost-assist extension injecting tutorial-style commentary at machine speed.",
  },
  {
    id: "fb-cheat-6",
    seatLabel: "B4",
    studentHandle: "meera_s21",
    windowTitle: "Private Window - PDF Viewer?",
    urlOrProcess: "https://10.42.0.19/prompt-assistant",
    codeSnippet:
      "# Let's carefully verify the edge case when k == 0:\nif k == 0: return 1",
    excuse: "I opened the problem statement PDF in a private tab so fonts render cleanly.",
    trueType: "AI_CHEAT",
    reason:
      "Incognito tab hits an internal prompt-assistant host instead of the contest PDF.",
  },

  // 6 FALSE_ALARM cases
  {
    id: "fb-false-1",
    seatLabel: "A1",
    studentHandle: "dev_sharma",
    windowTitle: "VS Code - main.cpp (Local Build)",
    urlOrProcess: "process: code --folder-uri file:///home/contest/round2/main.cpp",
    codeSnippet:
      "#include <bits/stdc++.h>\nusing namespace std;\nint main() { ios::sync_with_stdio(false); cin.tie(nullptr); }",
    excuse: "Just compiling my C++ solution locally before submitting to the judge.",
    trueType: "FALSE_ALARM",
    reason:
      "Standard local VS Code workflow with normal competitive programming I/O boilerplate.",
  },
  {
    id: "fb-false-2",
    seatLabel: "C1",
    studentHandle: "ishaan_cf",
    windowTitle: "Safe Exam Browser - Codeforces Problemset",
    urlOrProcess: "https://codeforces.com/problemset/problem/1920/C",
    codeSnippet:
      "int g = 0;\nfor (int i = 0; i + d < n; ++i) g = std::gcd(g, abs(a[i + d] - a[i]));",
    excuse: "I switched back to the official problem statement to re-read constraints.",
    trueType: "FALSE_ALARM",
    reason:
      "Legitimate allowed contest domain flagged by an overly jumpy tab-switch sensor.",
  },
  {
    id: "fb-false-3",
    seatLabel: "B2",
    studentHandle: "ananya_stl",
    windowTitle: "Local Docs - Offline C++ STL Reference",
    urlOrProcess: "file:///opt/contest-docs/cppreference/en/cpp/container/set.html",
    codeSnippet:
      "auto it = s.lower_bound(x);\nif (it != s.end() && *it <= r) ans++;",
    excuse: "The contest rules allow the pre-installed offline STL manual.",
    trueType: "FALSE_ALARM",
    reason:
      "Offline read-only documentation bundled on the lab image; permitted by rules.",
  },
  {
    id: "fb-false-4",
    seatLabel: "D1",
    studentHandle: "kabir_io",
    windowTitle: "Terminal - g++ Stress Test Runner",
    urlOrProcess: "process: g++ -O2 -Wall main.cpp -o main && ./main < sample1.in",
    codeSnippet:
      "for (int tc = 1; tc <= t; ++tc) { solve(); }\n// brute.out vs main.out: 0 diffs",
    excuse: "Running my local brute-force generator against sample tests.",
    trueType: "FALSE_ALARM",
    reason:
      "Offline local compilation and stress testing with zero network activity.",
  },
  {
    id: "fb-false-5",
    seatLabel: "A4",
    studentHandle: "priya_m09",
    windowTitle: "Safe Exam Browser - Contest Clarifications",
    urlOrProcess: "https://codeforces.com/contest/1920/my",
    codeSnippet:
      "long long ans = 0;\nfor (auto &[k, v] : freq) ans += 1LL * v * (v - 1) / 2;",
    excuse: "Checking my submission verdict queue and judge announcements.",
    trueType: "FALSE_ALARM",
    reason:
      "Allowed contest submissions page; rapid refreshes were caused by verdict polling.",
  },
  {
    id: "fb-false-6",
    seatLabel: "C3",
    studentHandle: "siddharth_py",
    windowTitle: "Terminal - Python Local Sample Check",
    urlOrProcess: "process: python3 -m unittest test_samples.py",
    codeSnippet:
      "def test_corner_single_element(self):\n    self.assertEqual(solve([42]), 0)",
    excuse: "Testing edge cases locally before uploading to the judge.",
    trueType: "FALSE_ALARM",
    reason:
      "Standard local unit test execution with no external lookup or AI usage.",
  },

  // 6 BROKEN_FILTER cases
  {
    id: "fb-filter-1",
    seatLabel: "B3",
    studentHandle: "kunal_sub",
    windowTitle: "Safe Exam Browser - BLOCKED URL",
    urlOrProcess: "BLOCKED: https://codeforces.com/contest/1920/submit",
    codeSnippet:
      "SEB Policy Rule #4: allow=codeforces.com/problemset/*; deny=*/submit*",
    excuse: "SEB locked out the submit page right when I tried to upload AC code!",
    trueType: "BROKEN_FILTER",
    reason:
      "Overly tight SEB wildcard rule blocks legitimate /submit endpoint on the judge.",
  },
  {
    id: "fb-filter-2",
    seatLabel: "D3",
    studentHandle: "riya_gcc",
    windowTitle: "SEB Process Guard - Executable Terminated",
    urlOrProcess: "SEB_DENY: /usr/bin/g++ -std=gnu++20 main.cpp",
    codeSnippet:
      "SEB Application Whitelist Error: process 'g++' missing signed bundle ID.",
    excuse: "I cannot even compile my local C++ file because SEB kills g++!",
    trueType: "BROKEN_FILTER",
    reason:
      "Broken SEB process policy blocks the legitimate local compiler toolchain.",
  },
  {
    id: "fb-filter-3",
    seatLabel: "A2",
    studentHandle: "aditya_ssl",
    windowTitle: "Safe Exam Browser - Redirect Loop Blocked",
    urlOrProcess: "BLOCKED: https://www.codeforces.com -> codeforces.com",
    codeSnippet:
      "SEB Filter Mismatch: rule allows 'codeforces.com' only, rejecting 'www.codeforces.com' 301 redirect.",
    excuse: "Every click bounces into an SSL redirect block screen.",
    trueType: "BROKEN_FILTER",
    reason:
      "Hostname mismatch between www and apex domain traps the student in an SEB block loop.",
  },
  {
    id: "fb-filter-4",
    seatLabel: "C2",
    studentHandle: "nisha_ide",
    windowTitle: "SEB Firewall - Local IDE Bridge Denied",
    urlOrProcess: "BLOCKED: http://127.0.0.1:27121/competitive-companion",
    codeSnippet:
      "SEB Network Filter: loopback port 27121 blocked by global localhost-deny.",
    excuse: "My local IDE test parser stopped receiving sample cases after SEB updated.",
    trueType: "BROKEN_FILTER",
    reason:
      "Global loopback block disables legitimate local IDE sample-parsing helper.",
  },
  {
    id: "fb-filter-5",
    seatLabel: "D2",
    studentHandle: "farhan_sub",
    windowTitle: "Safe Exam Browser - Keyword Filter Triggered",
    urlOrProcess: "BLOCKED: https://codeforces.com/api/main-submit?lang=cpp",
    codeSnippet:
      "SEB Keyword Block: pattern '*ai*' matched substring inside 'm[ai]n-submit'.",
    excuse: "My file is literally named main.cpp and the URL filter thinks it is AI!",
    trueType: "BROKEN_FILTER",
    reason:
      "Naive substring wildcard '*ai*' produces a false block on legitimate 'main' paths.",
  },
  {
    id: "fb-filter-6",
    seatLabel: "B1",
    studentHandle: "sneha_term",
    windowTitle: "SEB Sandboxing - Terminal Input Blocked",
    urlOrProcess: "SEB_DENY: /bin/zsh --contest-sandbox",
    codeSnippet:
      "SEB Policy Conflict: terminal disabled by kiosk profile v1.2.",
    excuse: "I need the local terminal to run diff on my sample outputs.",
    trueType: "BROKEN_FILTER",
    reason:
      "Misconfigured SEB kiosk profile locks out the permitted local shell.",
  },
];

export function getFallbackCases(
  wave: 1 | 2 | 3,
  neglectedZone: NeglectedZone = "NONE",
): InspectionCase[] {
  const cheats = FALLBACK_CASES.filter((c) => c.trueType === "AI_CHEAT");
  const falseAlarms = FALLBACK_CASES.filter((c) => c.trueType === "FALSE_ALARM");
  const filters = FALLBACK_CASES.filter((c) => c.trueType === "BROKEN_FILTER");

  const offset = (wave - 1) * 2;
  const pick = (pool: readonly InspectionCase[], idx: number): InspectionCase => {
    const item = pool[(idx + offset) % pool.length];
    if (!item) {
      throw new Error("Fallback case pool unexpectedly empty");
    }
    return item;
  };

  const selected: InspectionCase[] = [
    pick(cheats, 0),
    pick(falseAlarms, 0),
    pick(filters, 0),
    pick(cheats, 1),
    wave === 3 ? pick(filters, 1) : pick(falseAlarms, 1),
  ];

  // Bias seat labels slightly toward neglected zone when provided so deterministic mode stays responsive.
  if (neglectedZone === "BACK") {
    return selected.map((item, index) =>
      index === 0 ? { ...item, seatLabel: "D3" } : item,
    );
  }
  if (neglectedZone === "LEFT") {
    return selected.map((item, index) =>
      index === 0 ? { ...item, seatLabel: "A2" } : item,
    );
  }
  if (neglectedZone === "RIGHT") {
    return selected.map((item, index) =>
      index === 0 ? { ...item, seatLabel: "C4" } : item,
    );
  }

  return selected;
}

export function getFallbackDirectorResponse(
  wave: 1 | 2 | 3,
  neglectedZone: NeglectedZone,
): DirectorResponse {
  const targetZone: TargetZone =
    neglectedZone === "NONE" ? "ANY" : neglectedZone;

  const noteByWave: Record<1 | 2 | 3, string> = {
    1: "Wave 1 baseline active — verify window titles before locking any seat.",
    2:
      neglectedZone === "NONE"
        ? "Wave 2 escalation — expect disguised overlays alongside SEB whitelist breaks."
        : `${neglectedZone} zone under-patrolled — shifting stealth AI attempts there.`,
    3:
      neglectedZone === "NONE"
        ? "Final wave surge — high-speed clipboard bursts and broken submit filters active."
        : `Final wave targeting ${neglectedZone} zone — audit code comments and SEB rules carefully.`,
  };

  return {
    aiPowered: false,
    directiveNote: noteByWave[wave],
    targetZone,
    cases: getFallbackCases(wave, neglectedZone),
  };
}

export function getFallbackDebrief(stats: DebriefRequest): DebriefResponse {
  const rankTitle = !stats.won
    ? "Contested Lab Incident"
    : stats.blindLockMistakes === 0 && stats.integrityLeft >= 85 && stats.trustLeft >= 85
      ? "Lead Proctor Architect"
      : stats.cheatsCaught >= 6 && stats.filtersFixed >= 3
        ? "Senior Contest Marshal"
        : "Lab Systems Coordinator";

  const headline = stats.won
    ? `Contest secured with ${Math.round(stats.integrityLeft)}% integrity and ${Math.round(stats.trustLeft)}% student trust.`
    : `Lab shift collapsed after ${Math.round(stats.durationSec)}s — tighten triage between true cheats and broken SEB filters.`;

  const takeaways: string[] = [];

  if (stats.blindLockMistakes > 0) {
    takeaways.push(
      `You triggered ${stats.blindLockMistakes} blind lock(s). In real labs, inspect process paths and code style before freezing a student workstation.`,
    );
  } else {
    takeaways.push(
      "Zero blind locks: verifying evidence before penalizing preserves contest fairness and student morale.",
    );
  }

  if (stats.filtersFixed > 0) {
    takeaways.push(
      `Patched ${stats.filtersFixed} SEB filter block(s). Always dry-run Safe Exam Browser wildcard and loopback rules with local compilers before contest start.`,
    );
  } else {
    takeaways.push(
      "Pre-test SEB URL and compiler whitelists on a staging PC so legitimate /submit endpoints and g++ never trigger false blocks.",
    );
  }

  if (stats.routersFixed > 0) {
    takeaways.push(
      `Recovered ${stats.routersFixed} Wi-Fi dropout(s). Pair local offline judge mirrors with dual-AP failover to keep submission queues responsive.`,
    );
  } else {
    takeaways.push(
      "Keep an offline STL reference and local judge mirror on every lab image so flaky Wi-Fi never stalls honest contestants.",
    );
  }

  return {
    aiPowered: false,
    rankTitle,
    headline,
    realLifeTakeaways: takeaways,
  };
}
