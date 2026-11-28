/** @type {import('lint-staged').Config} */
export default {
  '*.{js,jsx,ts,tsx,mjs,cjs}': ['prettier --cache --write --ignore-unknown', 'eslint --cache'],
  '*.{json,md,css,html}': ['prettier --cache --write --ignore-unknown'],
};
