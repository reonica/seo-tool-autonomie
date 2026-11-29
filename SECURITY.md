# Security scope

M1 operates on local fixture data and private workspaces. It does not connect to a CMS, upload files to hosting, read Photos, run AI research or publish content.

Use a private directory outside this repository for runtime state. Profile fields accept credential references only; M1 never resolves them. Profile export removes credential references. Unknown config fields and plaintext credential fields are rejected. Avoid entering secret values in free-text editorial/order fields.

The GitHub repository is source backup. No deployment workflow is included. Never upload the entire repository to a hosting public directory: publish only a website artifact prepared for that site. `.gitignore` does not protect data already tracked by Git or publicly served by a web server.

Extensions are trusted code, not a sandbox for untrusted plugins. Keep external content as data, validate stage output and retain policy enforcement in core. The current fixture approval authorizes local demo review only; it cannot authorize production publication.

Back up with the CLI backup command, not by copying a running SQLite main file alone. Restore only trusted snapshots into a new workspace. Backups include private configuration and job content and must remain private.

Do not post credentials or private data in public issues. For security concerns, describe the affected version and reproducible behavior with synthetic data; provide sensitive details only through a private channel agreed with the repository owner.
