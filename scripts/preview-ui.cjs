const ejs = require("ejs");
const { cp, mkdir, writeFile } = require("node:fs/promises");
const path = require("node:path");

// A static design preview, not a replacement for the Express application.
const root = path.join(__dirname, "..");
const destination = path.join(root, "dist", "ui-preview");
const demoProducts = [
  { _id: "demo-1", productName: "Tomato & basil rigatoni", productCollection: "DISH", productSize: "NORMAL", productPrice: 14, productLeftCount: 22, productStatus: "PROCESS" },
  { _id: "demo-2", productName: "Citrus garden salad", productCollection: "SALAD", productSize: "NORMAL", productPrice: 9, productLeftCount: 8, productStatus: "PROCESS" },
  { _id: "demo-3", productName: "House lemonade", productCollection: "DRINK", productVolume: 0.5, productPrice: 5, productLeftCount: 0, productStatus: "PAUSE" },
];
const demoUsers = [
  { _id: "demo-1", memberNick: "Demo customer A", memberPhone: "—", memberStatus: "ACTIVE" },
  { _id: "demo-2", memberNick: "Demo customer B", memberPhone: "—", memberStatus: "BLOCK" },
];
const demoMember = { memberNick: "Demo restaurant" };
const pages = [
  ["home", "index.html", { member: null }],
  ["login", "login.html", { member: null }],
  ["signup", "signup.html", { member: null }],
  ["products", "menu.html", { member: demoMember, products: demoProducts }],
  ["users", "users.html", { member: demoMember, users: demoUsers }],
];
const routes = {
  "/admin": "index.html",
  "/admin/login": "login.html",
  "/admin/signup": "signup.html",
  "/admin/logout": "index.html",
  "/admin/product/all": "menu.html",
  "/admin/user/all": "users.html",
};

async function exportPreview() {
  await mkdir(destination, { recursive: true });
  for (const asset of ["css/workspace.css", "js/workspace.js", "img/workspace-dinner.webp", "img/favicon.png"]) {
    const output = path.join(destination, asset);
    await mkdir(path.dirname(output), { recursive: true });
    await cp(path.join(root, "src/public", asset), output);
  }
  for (const [view, file, data] of pages) {
    const rendered = await ejs.renderFile(path.join(root, "src/views", `${view}.ejs`), data);
    if (!rendered.includes('<main id="main-content"')) throw new Error(`Missing main content in ${view}`);
    const html = rendered
      .replace(/href="(\/admin[^"]*)"/g, (attr, route) => routes[route] ? `href="${routes[route]}"` : attr)
      .replace(/(href|src)="\/(img|js|css)\//g, '$1="$2/')
      .replace(/(<select class="(?:new-product-status|member-status)")/g, "$1 disabled")
      .replace(/(<button[^>]*type="submit")/g, "$1 disabled")
      .replace(/(<form\b[^>]*?)\saction="[^"]*"/gs, '$1 onsubmit="return false"')
      .replace('onclick="return confirm(\'Log out of your workspace?\')"', "")
      .replace(
        "</header>",
        `</header><aside class="site-width" style="padding-top:14px;font-size:14px">Design preview · Sample data, no changes are saved. <a class="text-action" href="menu.html">View sample menu</a> · <a class="text-action" href="users.html">View sample users</a></aside>`,
      );
    await writeFile(path.join(destination, file), html);
  }
  console.log("Open dist/ui-preview/index.html to view all five screens without MongoDB.");
}

exportPreview().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
