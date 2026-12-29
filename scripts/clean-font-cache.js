// Remove obsolete per-page font caches now that rare chars load as
// SVG + index from web-jp-fonts / web-cn-fonts (src/font-svg.js).
// Dry-run by default; pass --apply to delete.
//   deno task clean-font-cache
//   deno task clean-font-cache -- --apply
const apply = Deno.args.includes("--apply");
const patterns = [
  /^src\/音訓\/[^/]+\/fonts\/.*\.(woff2|lst|svg)$/,
  /^src\/拼音\/[^/]+\/fonts\/.*\.(woff2|lst|svg)$/,
  /^src\/部首\/[^/]+\/font(\.\d+)?\.(woff2|lst|svg)$/,
  /^src\/部首201\/[^/]+\/font(\.\d+)?\.(woff2|lst|svg)$/,
  /^src\/画数\/[^/]+\/font(\.\d+)?\.(woff2|lst|svg)$/,
  /^src\/unicode\/[^/]+\.\d+\.woff2$/,
  /^src\/glyph\/[^/]+\.svg(\.idx)?$/,
];
let total = 0;
let count = 0;
async function walk(dir) {
  for await (const e of Deno.readDir(dir)) {
    const path = `${dir}/${e.name}`;
    if (e.isDirectory) await walk(path);
    else if (patterns.some((re) => re.test(path))) {
      const { size } = await Deno.stat(path);
      total += size;
      count++;
      console.log(`${apply ? "delete" : "would delete"} ${path} (${size} B)`);
      if (apply) await Deno.remove(path);
    }
  }
}
await walk("src");
console.log(
  `${count} files, ${(total / 1024 / 1024).toFixed(1)} MiB${
    apply ? " deleted" : " (dry-run; --apply to delete)"
  }`,
);
