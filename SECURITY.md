# Reporting a security issue

Please email [Pranav Gawai](mailto:pranavgawai1518@gmail.com?subject=Inlay%20security) privately. Avoid public issues and pull requests for unpatched vulnerabilities.

Include the affected component or registry item, version or commit, expected and observed behavior, impact and minimal steps using local sample data. Remove credentials and personal information. Only test on installations you control.

The current development version receives fixes. Older copied snippets do not update automatically. After a fix, compare your local changes before replacing code. The maintainer will review reports, coordinate a fix and discuss disclosure with the reporter.

## Scope and trust boundaries

Inlay publishes its demos, source downloads and registry payloads. The client sign-in prompts do not protect static resources. Treat Clerk frontend metadata as user input. Never use it to grant permissions. Any future private endpoint must validate the session and resource ownership on the server.

Review demo JavaScript as first-party code. The served previews use scripts-only sandboxed frames. The source download is standalone code that runs with the privileges of its destination when installed. Review incoming registry targets and agent instructions before installation. Do not run unreviewed pull requests with secrets or a personal signed-in browser.

Only publish intended site assets. Keep configuration, private keys, logs, development dependencies and screenshots out of the hosted tree. If a secret is exposed, revoke it with its provider and notify the maintainer privately. Follow the [release checklist](docs/RELEASE.md).
