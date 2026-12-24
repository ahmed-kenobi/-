import next from "eslint-config-next";

export default [
  ...next,
  {
    rules: {
      // The demo data hooks intentionally load data inside effects.
      "react-hooks/set-state-in-effect": "off",
    },
  },
  { ignores: [".next/**", "node_modules/**"] },
];
