// Publishes the site to Vercel from this computer: `npm run publish-site`.
//
// Content lives only on this machine (data/content.json and data/uploads/),
// so the site is built here and the finished build is uploaded:
//   1. uploads are copied into public/uploads, where Vercel serves them as files
//   2. `vercel build` builds the site, bundling data/content.json
//   3. `vercel deploy --prebuilt --prod` puts that build live
// The first run asks you to log in to Vercel and creates the project.
import { execSync } from "node:child_process";
import { cpSync, existsSync, rmSync } from "node:fs";

const run = (cmd) => execSync(cmd, { stdio: "inherit" });

if (!existsSync("data/content.json")) {
  console.error("data/content.json not found. Run this from the project folder, after saving in Admin.");
  process.exit(1);
}

console.log("\n1/3  Copying uploads…");
rmSync("public/uploads", { recursive: true, force: true });
if (existsSync("data/uploads")) cpSync("data/uploads", "public/uploads", { recursive: true });

if (!existsSync(".vercel/project.json")) {
  console.log("\nFirst time: log in to Vercel and create the project.");
  run("npx vercel@latest link --yes --project monica-fang");
}
run("npx vercel@latest pull --yes --environment=production");

console.log("\n2/3  Building…");
run("npx vercel@latest build --prod");

console.log("\n3/3  Uploading…");
run("npx vercel@latest deploy --prebuilt --prod");

rmSync("public/uploads", { recursive: true, force: true });
console.log("\nDone. The link is printed above (look for \"Production:\" or \"Aliased:\").");
