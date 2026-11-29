# Configuration Claude Code du dépôt

| Fichier | Rôle |
|---|---|
| `settings.json` | Permissions partagées : autorise les opérations courantes (édition de `docs`, `scripts`, `README.md`, npm, Git local), demande confirmation pour `git push` et `rm -rf`, interdit `push --force` et la lecture des `.env` et clés. Déclare le hook ci-dessous. |
| `hooks/block-secrets.sh` | Hook `PreToolUse` sur Write/Edit : bloque l'écriture d'un fichier `.env` réel et de contenus ressemblant à des secrets. Nécessite `jq`. |

La vérification du projet passe par le skill personnel `verify` (`~/.claude/skills/verify`) et par `CLAUDE.md`.
