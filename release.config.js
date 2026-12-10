// semantic-release configuration.
//
// The composite at composite/config/semantic-release sets SR_PRERELEASE=true
// for releases that target a pre-release branch (anything other than the
// stable ref). When that flag is on, the changelog and git plugins are
// omitted so pre-releases only publish a tag and a GitHub Release.

import conventionalCommitsPreset from "conventional-changelog-conventionalcommits";

const isPrerelease = process.env.SR_PRERELEASE === "true";

const changelogTypes = [
  { type: "feat", section: "✨ Features" },
  { type: "feature", section: "✨ Features" },
  { type: "fix", section: "🐛 Fixes" },
  { type: "perf", section: "⚡ Performance" },
  { type: "revert", section: "↩️ Reverts" },
  { type: "docs", section: "📚 Documentation" },
  { type: "style", section: "🎨 Styling", hidden: true },
  { type: "chore", section: "🧹 Maintenance", hidden: true },
  { type: "refactor", section: "♻️ Refactoring" },
  { type: "test", section: "🧪 Tests" },
  { type: "build", section: "📦 Build" },
  { type: "ci", section: "⚙️ CI & Tooling" },
];

const presetTransform = conventionalCommitsPreset({ types: changelogTypes }).writer.transform;
const contributorCache = new Map();

function loginFromGitHubEmail(email) {
  const match = /^(?:\d+\+)?([a-z\d-]+)@users\.noreply\.github\.com$/i.exec(email || "");
  return match?.[1] || null;
}

async function findContributorLogin(commit) {
  const fallback = loginFromGitHubEmail(commit.author?.email);
  const token = process.env.GITHUB_TOKEN;
  const repository = process.env.GITHUB_REPOSITORY;
  const apiBase = (process.env.GITHUB_API_URL || "https://api.github.com").replace(/\/+$/, "");

  if (!token || !repository || !commit.hash) return fallback;

  const cacheKey = `${repository}:${commit.hash}`;
  if (!contributorCache.has(cacheKey)) {
    const lookup = (async () => {
      const headers = {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${token}`,
        "X-GitHub-Api-Version": "2022-11-28",
      };
      const repositoryPath = repository.split("/").map(encodeURIComponent).join("/");
      const commitUrl = `${apiBase}/repos/${repositoryPath}/commits/${encodeURIComponent(commit.hash)}`;

      try {
        const pullNumber = /\(#(\d+)\)\s*$/.exec(commit.header || "")?.[1];
        if (pullNumber) {
          const pullResponse = await fetch(`${apiBase}/repos/${repositoryPath}/pulls/${pullNumber}`, { headers });
          if (pullResponse.ok) {
            const pullRequest = await pullResponse.json();
            if (pullRequest.user?.login) return pullRequest.user.login;
          }
        }

        const commitResponse = await fetch(commitUrl, { headers });
        if (commitResponse.ok) {
          const details = await commitResponse.json();
          if (details.author?.login) return details.author.login;
        }
      } catch {
        console.warn(`Could not resolve a GitHub contributor for ${commit.hash}; using commit email when available.`);
      }

      return fallback;
    })();
    contributorCache.set(cacheKey, lookup);
  }

  return contributorCache.get(cacheKey);
}

async function transformCommitWithContributor(commit, context, options) {
  const transformed = await presetTransform(commit, context, options);
  if (!transformed) return transformed;

  const login = await findContributorLogin(commit);
  const subject = transformed.subject || transformed.header;
  if (!login || !subject) return transformed;

  return {
    ...transformed,
    subject: `${subject} — by &#64;${login}`,
  };
}

function deduplicateCommitGroups(context) {
  context.commitGroups = context.commitGroups
    .map((group) => {
      const byChange = new Map();
      for (const commit of group.commits) {
        const key = `${commit.scope || ""}:${(commit.subject || "")
          .replace(/\s+— by \[[^\]]+\]\(https:\/\/github\.com\/[^)]+\)\s*$/i, "")
          .replace(/\s*\(\[#\d+\]\([^)]*\)\)\s*$/, "")
          .replace(/\s*\(#\d+\)\s*$/, "")
          .toLowerCase()
          .replace(/\s+/g, " ")
          .trim()}`;
        const current = byChange.get(key);
        const hasPRLink = /\[#\d+\]\(/.test(commit.subject || "");
        const currentHasPRLink = /\[#\d+\]\(/.test(current?.subject || "");
        if (!current || (hasPRLink && !currentHasPRLink)) {
          byChange.set(key, commit);
        }
      }
      return { ...group, commits: [...byChange.values()] };
    })
    .filter((group) => group.commits.length > 0);
  return context;
}

const commitAnalyzer = [
  "@semantic-release/commit-analyzer",
  {
    preset: "conventionalcommits",
    releaseRules: [
      { type: "feat", release: "minor" },
      { type: "fix", release: "patch" },
      { type: "perf", release: "patch" },
      { type: "refactor", release: "patch" },
      { type: "docs", release: false },
      { type: "style", release: false },
      { type: "test", release: false },
      { type: "chore", release: false },
      { type: "ci", release: false },
      { breaking: true, release: "major" },
    ],
  },
];

const releaseNotesGenerator = [
  "@semantic-release/release-notes-generator",
  {
    preset: "conventionalcommits",
    presetConfig: { types: changelogTypes },
    writerOpts: {
      transform: transformCommitWithContributor,
      finalizeContext: deduplicateCommitGroups,
    },
  },
];

const changelogPlugin = [
  "@semantic-release/changelog",
  { changelogFile: "CHANGELOG.md" },
];

const gitPlugin = [
  "@semantic-release/git",
  {
    assets: ["CHANGELOG.md"],
    message:
      "chore(release): ${nextRelease.version} [changelog] [skip ci]\n\n${nextRelease.notes}",
  },
];

const githubPlugin = "@semantic-release/github";

export default {
  branches: [
    { name: "main", channel: "latest" },
  ],
  plugins: [
    commitAnalyzer,
    releaseNotesGenerator,
    ...(isPrerelease ? [] : [changelogPlugin, gitPlugin]),
    githubPlugin,
  ],
};
