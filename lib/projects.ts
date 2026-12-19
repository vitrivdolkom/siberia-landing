export type Project = {
  name: string;
  id: string;
  type: "Packages" | "Tools";
  summary: string;
  short?: string;
  detail: string;
  packages?: string[];
  docs: string;
};

export const projects: Project[] = [
  {
    name: "ReactUse",
    id: "reactuse",
    type: "Packages",
    summary: "React hooks for browser APIs, state, sensors and everyday UI interactions.",
    detail:
      "Try a hook in an interactive demo, then copy the example or install the library. Import only the hooks your component uses.",
    packages: ["@siberiacancode/reactuse"],
    docs: "https://reactuse.org/docs/installation",
  },
  {
    name: "Apicraft",
    id: "apicraft",
    short: "OpenAPI code generator",
    docs: "/docs/apicraft",
    type: "Packages",
    summary: "Generate types, requests and hooks from your OpenAPI spec in one command.",
    detail:
      "Point Apicraft at a YAML or JSON file, choose your HTTP client and group generated requests by tag. Run the CLI again whenever your API changes.",
  },
  {
    name: "Fetches",
    id: "fetches",
    short: "Typed HTTP client",
    type: "Packages",
    summary: "A lightweight, typed HTTP client with interceptors and flexible response parsing.",
    detail:
      "Create a shared client with a base URL and default headers. Add authentication in one interceptor and let Fetches parse each response by content type.",
    docs: "/docs",
  },
  {
    name: "Webcam",
    id: "webcam",
    short: "Camera streams and snapshots",
    type: "Packages",
    summary: "Stream video, switch cameras and capture snapshots in the browser.",
    detail:
      "Work directly with media streams using Core, or render a live preview with a React component. Choose the resolution, mirror the feed and handle camera errors.",
    packages: ["@webcam/react", "@webcam/core"],
    docs: "https://react-webcam-ultimate.vercel.app/en/react",
  },
  {
    name: "Google reCAPTCHA",
    id: "google-recaptcha",
    short: "Spam protection for web forms",
    type: "Packages",
    summary: "Add reCAPTCHA v2, v3 or Enterprise to forms in React, Vue or vanilla JavaScript.",
    detail:
      "Choose between a checkbox and invisible verification. Use a framework integration or manage the script and token with the core library.",
    packages: ["@google-recaptcha/react", "@google-recaptcha/vue", "@google-recaptcha/core"],
    docs: "https://siberiacancode.github.io/google-recaptcha/docs/react",
  },
  {
    name: "Yandex Metrika",
    id: "yandex-metrika",
    docs: "/docs/yandex-metrika",
    type: "Packages",
    summary: "Set up analytics, track page views and send goals with typed Metrika helpers.",
    detail:
      "Generate the tracking script for a counter, add a fallback pixel for browsers without JavaScript and call the analytics API through a typed instance.",
  },
  {
    name: "Autotest",
    id: "autotest",
    short: "Typed test cases",
    docs: "/docs/autotest",
    type: "Packages",
    summary: "Describe test cases with typed steps, priorities and expected results.",
    detail:
      "Define cases once and combine them into a single collection. Autotest preserves literal types and catches duplicate case names.",
  },
  {
    name: "Test IDs",
    id: "testids",
    short: "Test IDs from YAML",
    docs: "/docs/testids",
    type: "Packages",
    summary: "Generate and validate test IDs from a single YAML schema.",
    detail:
      "Keep selectors in sync across your UI and test suite. Generate TypeScript constants and check for unused selectors from the command line.",
  },
  {
    name: "ESLint",
    id: "eslint",
    short: "Shared lint rules",
    docs: "/docs/eslint",
    type: "Tools",
    summary: "Share lint rules across projects with options for TypeScript and Storybook.",
    detail:
      "Use the ESLint configuration factory to turn on the rules your project needs in a single config file.",
  },
  {
    name: "Prettier",
    id: "prettier",
    short: "Code formatting",
    docs: "/docs/prettier",
    type: "Tools",
    summary: "Keep formatting consistent across repositories with a shared Prettier config.",
    detail:
      "Export the shared preset from your Prettier config so editors and CI can apply the same formatting rules.",
  },
  {
    name: "Stylelint",
    id: "stylelint",
    short: "SCSS lint rules",
    docs: "/docs/stylelint",
    type: "Tools",
    summary: "Lint SCSS and keep CSS properties in a predictable order.",
    detail:
      "Start with the shared Stylelint rules for SCSS and property ordering, then add exceptions in your project.",
  },
  {
    name: "TSConfig",
    id: "tsconfig",
    short: "TypeScript presets",
    docs: "/docs/tsconfig",
    type: "Tools",
    summary: "Pick a TypeScript preset for React, Node.js or a bundler-based project.",
    detail:
      "Extend a base configuration or a runtime-specific preset and keep your local compiler options in the project.",
  },
  {
    name: "Vitest",
    id: "vitest",
    short: "Shared test setup",
    docs: "/docs/vitest",
    type: "Tools",
    summary: "Start new test suites with a shared Vitest configuration.",
    detail: "Import the preset into vitest.config.ts to reuse the same test setup across packages.",
  },
  {
    name: "Lefthook",
    id: "lefthook",
    short: "Shared Git hooks",
    docs: "/docs/lefthook",
    type: "Tools",
    summary: "Run formatting and lint checks on staged files before each commit.",
    detail:
      "Share hooks across repositories to check staged files, format commit messages and review screenshot changes before pushing.",
  },
  {
    name: "Oxfmt",
    id: "oxfmt",
    short: "Oxfmt settings",
    docs: "/docs/oxfmt",
    type: "Tools",
    summary: "Share one Oxfmt configuration across your codebase.",
    detail:
      "Export the shared formatting options from your Oxfmt config and override individual settings for a project as needed.",
  },
  {
    name: "Playwright",
    id: "playwright",
    short: "Browser testing helpers",
    docs: "/docs/playwright",
    type: "Tools",
    summary: "Mock requests, wait for responses and capture browser snapshots.",
    detail:
      "Bring common browser testing helpers into your Playwright suite to mock API responses and take named snapshots.",
  },
];

export function packageNames(project: Project) {
  return project.packages ?? [`@siberiacancode/${project.id}`];
}

export function repository(project: Project) {
  return project.packages ? project.id : "core";
}

export function docsProject(url: string) {
  // Fetches occupies the docs root and has nested guides and API pages.
  return (
    projects.find((project) => project.docs === url) ??
    projects.find((project) => project.docs === "/docs")!
  );
}

export function projectPath(project: Project) {
  const repo = repository(project);
  return repo === "core" ? `core/tree/main/${project.type.toLowerCase()}/${project.id}` : repo;
}
