# Deepslate documentation

Source of the Deepslate documentation available at [docs.deepslate.eu](https://docs.deepslate.eu).

## Report a problem or suggest a change

- Wrong, outdated or unclear page: [open an issue](https://github.com/deepslate-labs/deepslate-docs/issues/new) or open a pull request against `main`.
- Product or account question: write to [support@deepslate.eu](mailto:support@deepslate.eu).
- Security report: write to [info@deepslate.eu](mailto:info@deepslate.eu).

## Run locally

Requires Node.js 22.20 to 24 and [pnpm](https://pnpm.io).

```bash
git clone https://github.com/deepslate-labs/deepslate-docs.git
cd deepslate-docs
pnpm install
pnpm dev
```

The preview runs at http://localhost:3000. Add `.md` to a page URL to see the Markdown version that AI tools read.

Before you open a pull request, run the checks. CI runs the same command.

```bash
pnpm check
pnpm lint:prose   # needs Vale 3.10 or later
```

## Repository layout

| Path | Content |
|---|---|
| `docs.json` | Navigation, redirects, theme, and the `variables` used for shared facts |
| `intro/`, `platform/`, `realtime/` | Guide pages, one folder per tab |
| `api-reference/` | REST and Realtime API reference, `openapi.json`, `.proto` files |
| `snippets/` | Shared content such as troubleshooting entries |
| `scripts/` | Checks run by `pnpm check` |
| `AGENTS.md` | Writing and design rules for contributors and coding agents |

Merging to `main` publishes to production.

## License

Documentation text is licensed under [CC BY 4.0](LICENSE). Code samples, schemas and configuration are licensed under the [Apache License 2.0](LICENSE-CODE). The Deepslate name and logos are not covered by either license.
