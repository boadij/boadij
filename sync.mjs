import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const start = "<!-- BEGIN PI PROJECTS -->", end = "<!-- END PI PROJECTS -->";

export function section(readme) {
  const a=readme.indexOf(start), b=readme.indexOf(end);
  if(a<0 || b<a || readme.indexOf(start,a+start.length)>=0 || readme.indexOf(end,b+end.length)>=0) throw Error("Expected exactly one ordered project section");
  const content=readme.slice(a+start.length,b);
  if(!content.trim()) throw Error("Empty project section");
  return {a,b,content};
}

export function sync(profile,catalog) {
  const source=section(catalog), target=section(profile);
  return profile.slice(0,target.a+start.length)+source.content+profile.slice(target.b);
}

async function main() {
  const response = await fetch("https://raw.githubusercontent.com/boadij/pi/main/README.md", {signal: AbortSignal.timeout(30000)});
  if (!response.ok) throw Error("Catalog fetch: HTTP " + response.status);
  const readme = await readFile("README.md", "utf8");
  const next = sync(readme, await response.text());
  if (next !== readme) await writeFile("README.md", next);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
