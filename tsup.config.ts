import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    react: "src/react.tsx",
    vue: "src/vue.ts",
  },
  format: ["esm", "cjs"],
  dts: true,
  clean: true,
  treeshake: true,
  sourcemap: true,
  // Never bundle the frameworks — consumers bring their own.
  external: ["react", "react-dom", "vue"],
  outExtension({ format }) {
    return { js: format === "cjs" ? ".cjs" : ".js" };
  },
  // esbuild strips module-level directives when bundling, so re-add the
  // "use client" banner to the React entry afterwards (needed for the React
  // component to work inside RSC graphs like Next.js App Router).
  async onSuccess() {
    const { readFile, writeFile } = await import("node:fs/promises");
    const directive = '"use client";\n';
    for (const file of ["dist/react.js", "dist/react.cjs"]) {
      const contents = await readFile(file, "utf8");
      if (!contents.startsWith(directive)) {
        await writeFile(file, directive + contents);
      }
    }
  },
});
