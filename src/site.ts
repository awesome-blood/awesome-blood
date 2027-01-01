import { type CollectionEntry, getCollection } from "astro:content";
import readme from "../README.md?raw";
import index from "./data/repositories.md?raw";
import snapshot from "./data/repositories.json";
import { type Category, type Entry, entriesOf, indexedKeys, parseList, repositoryKey } from "./list";
import type { Snapshot } from "./stats";
import { topics, type Topic } from "./classify";
import { tasks, type Task } from "./tasks";
import { topicInfo } from "./discovery";

const site = import.meta.env.SITE!;
export const base = import.meta.env.BASE_URL.replace(/\/?$/, "/");
export const publicSite = "https://awesome-blood.com/";
export const github = "https://github.com/awesome-blood/awesome-blood";
export const bloodVersion = "0.0.30";
export const list = parseList(readme);
export const guideIndex = "getting-started";
export const resourceCategories = list.categories.filter(c => c.slug !== guideIndex);
export const entries = resourceCategories.flatMap(entriesOf);
export const data: Snapshot = snapshot;
export const number = (n: number) => n.toLocaleString("en-US");
export const date = (value: string | Date) => new Date(value).toLocaleDateString("en-US", {
  year: "numeric", month: "short", day: "numeric", timeZone: "UTC",
});

export type Page = {
  path: string;
  sharedCard?: boolean;
  title: string;
  heading: string;
  description: string;
  sources: [string, ...string[]];
};

export const href = (page: Page) => base + page.path;
export const url = (page: Page) => new URL(href(page), site).href;
export const cardUrl = (page: Page) => {
  const path = page.sharedCard ? directory.path : page.path;
  return new URL(`${base}og${path && "/" + path.slice(0, -1)}.png`, site).href;
};

export const home: Page = {
  path: "", heading: "Awesome Blood",
  title: "Blood Programming Language Resources | Awesome Blood",
  description: "Explore the Blood programming language. Run Blood in your browser, read practical guides and comparisons, and discover community projects and libraries.",
  sources: ["src/pages/index.astro", "src/sections/questions.md", "src/guides", "src/comparisons", "README.md"],
};

export const directory: Page = {
  path: "written-in-blood/", heading: "Written in Blood",
  title: "Written in Blood | Libraries, apps and developer tools",
  description: "Explore Blood by topic. Find libraries, apps, tools, working examples and guides from across the Blood ecosystem.",
  sources: ["README.md", "src/data/repositories.md", "src/data/repositories.json", "src/data/classifications.json",
    "src/pages/written-in-blood/index.astro", "src/catalog.ts", "src/classify.ts", "src/discovery.ts", "src/tasks.ts", "src/components/Directory.astro"],
};

export const byType: Page = {
  path: directory.path + "types/", heading: "Resource types",
  title: "Blood libraries, apps, tools and examples by type",
  description: "Choose a resource type, then narrow the list by topic. Browse Blood frameworks, libraries, apps, games, tools, examples and guides.",
  sources: ["src/pages/written-in-blood/types.astro", ...directory.sources],
};

export const explorer: Page = {
  path: directory.path + "repositories/", heading: "All repositories",
  title: "Blood repository explorer | Awesome Blood",
  description: "Search all public repositories in the Awesome Blood directory. Filter by topic, type, platform, target, license and recent activity.",
  sources: ["src/pages/written-in-blood/repositories.astro", "src/pages/written-in-blood/repositories/page/[page].astro",
    "src/components/RepositoryExplorer.astro", "src/repository-pages.ts", ...directory.sources],
};

export const topicPages: (Page & {topic:Topic})[] = (Object.keys(topics) as Topic[]).map(topic => ({
  topic, heading: topics[topic], path: directory.path + "topics/" + topic + "/",
  title: `Blood ${topics[topic]} | Awesome Blood`,
  description: topicInfo[topic].description,
  sources: ["src/pages/written-in-blood/topics/[topic].astro", ...directory.sources],
}));

export const guides: Page = {
  path: "guides/", heading: "Blood guides", title: "Blood programming guides | Awesome Blood",
  description: "Choose a task to find guides, libraries and example projects, or learn Blood step by step with practical tutorials.",
  sources: ["src/guides", "src/pages/guides.astro", "src/tasks.ts"],
};

export const taskPages: (Page & {task:Task})[] = tasks.map(task => ({
  task, path: guides.path + task.slug + "/", heading: task.title,
  title: `${task.title} with Blood | Awesome Blood`,
  description: task.description,
  sources: ["src/tasks.ts", "src/pages/guides/[task].astro", "README.md", "src/data/repositories.md"],
}));

export const comparisons: Page = {
  path: "comparisons/", heading: "Compare Blood", title: "Blood vs JavaScript, TypeScript, Go, Python, Rust and Zig",
  description: "Compare Blood with JavaScript, TypeScript, Go, Python, Rust and Zig. Run paired examples to see how each language handles types, memory and errors.",
  sources: ["src/comparisons", "src/pages/comparisons.astro"],
};

export const stats: Page = {
  path: "stats/", heading: "Project stats", title: "Blood project stats | GitHub stars, files and lines of code",
  description: "Compare GitHub stars, forks, Blood source files and lines of Blood across repositories in the Awesome Blood list.",
  sources: ["src/data/repositories.json", "src/pages/stats.astro", "README.md", "src/data/repositories.md"],
};

export const badgeStyles = [
  { name: "Classic", file: "written-in-blood.svg", width: 115 },
  { name: "Dark", file: "written-in-blood-dark.svg", width: 123 },
  { name: "Light", file: "written-in-blood-light.svg", width: 123 },
];
export const badges: Page = {
  path: "badges/", heading: "Written in Blood badges",
  title: "Written in Blood badges for your README | Awesome Blood",
  description: "Choose a Written in Blood badge for your project. Download a standalone SVG or copy Markdown and HTML for your GitHub README.",
  sources: ["src/pages/badges.astro", ...badgeStyles.map(({ file }) => `public/badges/${file}`)],
};

export const primary = ["official-resources", guideIndex, "libraries", "code-examples", "editors-and-tooling", "apps-projects"];
export const categories = [...list.categories].sort((a,b) => {
  const rank = (c: Category) => primary.includes(c.slug) ? primary.indexOf(c.slug) : primary.length;
  return rank(a) - rank(b);
});
export const categoryHref = (category: Category) => href(directory) + category.slug + "/";
export const repoPath = (key: string) => directory.path + key + "/";
export const entryHref = (entry: Entry) => {
  const key = repositoryKey(entry);
  if (key) return base + repoPath(key);
  return entry.url.startsWith(publicSite) ? base + entry.url.slice(publicSite.length) : entry.url;
};
export const entryUrl = (entry: Entry) => new URL(entryHref(entry), site).href;

export type Project = Page & { key: string; entry: Entry; category?: Category; group?: string };
export const projects: Project[] = [];

// Keep the full project description on the page, including long GitHub summaries.
function projectMetadata(key: string, entry: Entry) {
  const [owner] = key.split("/");
  const suffix = ` (${owner})`;
  const label = entry.name.endsWith(suffix) ? entry.name.slice(0, -suffix.length) : entry.name;
  const name = `${label} by ${owner}`;
  const title = name.length <= 44 ? name + " | Awesome Blood" : name;
  const text = entry.description;
  const summary = (text.length < 50 || !entry.descriptionHtml) && !text.includes(key)
    ? `${key} — ${text}` : text;
  const description = summary.length <= 160 ? summary
    : summary.slice(0, 159).replace(/\s+\S*$/, "").trimEnd() + "…";
  return { title, description };
}

const seen = new Set<string>();
for (const category of resourceCategories) {
  for (const entry of entriesOf(category)) {
    const key = repositoryKey(entry);
    if (!key || seen.has(key.toLowerCase())) continue;
    seen.add(key.toLowerCase());
    const group = category.subcategories.find(g => g.entries.includes(entry))?.title;
    projects.push({
      key, entry, category, group,
      path: repoPath(key), heading: entry.name, ...projectMetadata(key, entry),
      sources: ["README.md", "src/data/repositories.json", "src/data/classifications.json", "src/classify.ts", "src/tasks.ts"],
    });
  }
}

// The wider index is searchable and has detail pages, but is kept separate
// from the annotated recommendations in each category.
export const indexed: Project[] = [];
for (const key of indexedKeys(index)) {
  if (seen.has(key.toLowerCase())) continue;
  seen.add(key.toLowerCase());
  const repo = data.repos[key];
  const [, name] = key.split("/");
  const description = repo?.description?.replace(/\s+/g, " ").trim() ||
    (repo?.source
      ? `${key} contains ${number(repo.source.lines)} ${repo.source.lines === 1 ? "line" : "lines"} of Blood in ${number(repo.source.files)} source ${repo.source.files === 1 ? "file" : "files"}.`
      : `View the source, license and GitHub activity for ${key}.`);
  const entry: Entry = {
    name, url: "https://github.com/" + key, source: key, description,
    descriptionHtml: "", searchText: `${key} ${description}`.toLowerCase(),
  };
  indexed.push({
    key, entry, path: repoPath(key), heading: name, ...projectMetadata(key, entry),
    sources: ["src/data/repositories.md", "src/data/repositories.json", "src/data/classifications.json", "src/classify.ts", "src/tasks.ts"], sharedCard: true,
  });
}
projects.push(...indexed);

export type CategoryPage = Page & { category: Category; content: CollectionEntry<"categories">; count: number };
export async function categoryPages(): Promise<CategoryPage[]> {
  const files = new Map((await getCollection("categories")).map(entry => [entry.id, entry]));
  return categories.map(category => {
    const content = files.get(category.slug);
    if (!content) throw new Error(`Missing src/categories/${category.slug}.md`);
    const count = entriesOf(category).length;
    return {
      path: directory.path + category.slug + "/", heading: category.title,
      title: content.data.title, description: content.data.description.replaceAll("{count}", String(count)),
      sources: ["README.md", `src/categories/${category.slug}.md`], category, content, count,
    };
  });
}

// Publishing an article is independent of whether it is featured in the README.
type Article = CollectionEntry<"guides" | "comparisons" | "documents">;
export type ArticlePage = Page & { content: Article; resources: Entry[] };
export async function articles(): Promise<ArticlePage[]> {
  const all = await Promise.all([getCollection("guides"), getCollection("comparisons"), getCollection("documents")]);
  return all.flat().map((content): ArticlePage => {
    const { heading, title, description, resources } = content.data;
    const file = `src/${content.collection}/${content.id}.md`;
    return {
      path: content.id + "/", title, heading, description, content, sources: [file],
      resources: resources.map(name => {
        const resource = entries.find(e => e.name === name);
        if (!resource) throw new Error(`${file}: missing related resource ${name}`);
        return resource;
      }),
    };
  }).sort((a, b) => a.heading.localeCompare(b.heading));
}

export async function pages(): Promise<Page[]> {
  const result = [home, directory, byType, explorer, ...topicPages, stats, guides, ...taskPages, comparisons, badges, ...await categoryPages(), ...await articles(), ...projects];
  const paths = new Set(result.map(page => page.path));
  if (paths.size !== result.length) throw new Error("Each page must have a distinct URL.");
  for (const item of list.categories.flatMap(entriesOf)) {
    if (item.url.startsWith(publicSite) && !paths.has(item.url.slice(publicSite.length))) {
      throw new Error(`README.md links to missing page ${item.url}`);
    }
  }
  return result;
}
