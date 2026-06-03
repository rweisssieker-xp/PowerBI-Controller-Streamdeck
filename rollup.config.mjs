import commonjs from "@rollup/plugin-commonjs";
import json from "@rollup/plugin-json";
import { nodeResolve } from "@rollup/plugin-node-resolve";
import typescript from "@rollup/plugin-typescript";

export default {
  input: "src/plugin.ts",
  output: {
    file: "de.reiner.powerbi-controller.sdPlugin/bin/plugin.js",
    format: "cjs",
    sourcemap: true
  },
  external: ["child_process", "node:child_process", "node:process"],
  plugins: [
    nodeResolve({ preferBuiltins: true }),
    commonjs(),
    json(),
    typescript({ tsconfig: "./tsconfig.json" })
  ]
};
