---
kind: upgrade-guide
description: "Creator mode replaces its four skills with one `moa-doc` skill, and the repository documentation skill becomes `doc-writing`."
---

# `moa-doc` replaces the Creator mode skills

English | [中文](guide.zh.md)

## Change

Creator mode offered four skills from `@moarvex/agent-preset`: `cordis-plugin-development`, `editing-cordis-compositions`, `cordis-composition-reference`, and `agent-experience`. It now offers one skill, `moa-doc`. Its former content is in files that `moa-doc` reads on demand, under `skills/moa-doc/references/` and `skills/moa-doc/templates/` of that package. The old skill names no longer appear in the skill catalog, and loading one by name fails.

In a MOA source checkout, the documentation-writing skill `.agents/skills/moa-doc` is now `.agents/skills/moa-doc-writing`, named `doc-writing`.

This affects Creator mode users whose prompts, saved instructions, or own skills name an old skill, and compositions or scripts that read files at the old paths.

## Migration

1. Replace each old skill name in prompts, instructions, and skills with `moa-doc`; for the source checkout documentation skill, use `doc-writing`.
2. Replace file paths under `@moarvex/agent-preset/skills/` as follows:

   | Old path | New path |
   |---|---|
   | `cordis-plugin-development/SKILL.md` | `moa-doc/references/plugin-development.md` |
   | `cordis-plugin-development/references/<file>` | `moa-doc/references/<file>` |
   | `cordis-plugin-development/templates/<name>/` | `moa-doc/templates/<name>/` |
   | `editing-cordis-compositions/SKILL.md` | `moa-doc/references/compositions.md` |
   | `cordis-composition-reference/SKILL.md` | `moa-doc/references/composition-reference.md` |
   | `cordis-composition-reference/references/packages.md` | `moa-doc/references/packages.md` |
   | `agent-experience/SKILL.md` | `moa-doc/references/tool-design.md` |

3. A composition that sets `customSkillDirs` to the package's `skills` directory needs no change.
4. Rename or remove a skill named `moa-doc` in a project's `.moarvex/skills/` or `.agents/skills/`: project skills take precedence and would hide the packaged one. In a MOA source checkout, update the checkout to a revision that contains this change, which renames the repository skill.
5. Start a new Creator mode session with an installation or revision that contains this change, and confirm that the skill catalog lists `moa-doc` and none of the four skills this package shipped before.
