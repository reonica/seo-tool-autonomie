# Contributing

Use Node 24.22.1, `npm ci --ignore-scripts`, then `npm test` and `npm run check:source`. Work with neutral example data and a temporary private workspace. No production credentials are needed for M1.

Keep changes scoped to the relevant layer and add behavioral tests for state, recovery, scoping or side effects when affected. Do not add tests that merely compare wording or duplicate implementation details.

The project is released under the MIT License (see LICENSE). Contributions are accepted under the same license; do not submit third-party material whose license is incompatible. Preserve upstream notices for dependencies and any reused components.
