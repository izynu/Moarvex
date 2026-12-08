# Security policy

## Reporting a vulnerability

Report suspected vulnerabilities privately through GitHub's private vulnerability reporting on the repository: open the Security tab and choose "Report a vulnerability". Do not open a public issue for a security problem, and do not include exploit details, credentials, or personal data in a public discussion.

Include the affected version or commit, the platform, the steps that reproduce the problem, and the impact you observed. A minimal reproduction is more useful than a long description. You can expect an acknowledgement within a few days; because this is a small experimental project, a fix may take longer.

## Scope

In scope:

- The `moa` command and the packages published under the `@moarvex/` scope.
- The sandbox, approval, and permission mechanisms, including bypasses that let a plugin or a model-driven tool escape a configured restriction.
- Credential handling: leaking API keys, Session data, or files outside the paths a profile is allowed to reach.
- The install, update, and uninstall scripts in this repository.
- The documentation site built from this repository.

Out of scope:

- Vulnerabilities in third-party dependencies that have no Moarvex-specific impact; report those upstream.
- Problems that require an already-compromised host, physical access, or a user deliberately running untrusted code with full privileges.
- The behaviour of model providers and their APIs.
- Reports produced only by an automated scanner without a demonstrated impact.

## Upstream advisories

Moarvex is a derivative of DeepSeek Harness, used under the MIT License. Much of the code in this repository originates upstream, so an advisory published against Moarvex or its dependencies may apply here as well. A fix published upstream does not automatically reach this repository, and a fix here does not automatically reach upstream.

When you report a problem, say whether you also reported it upstream. When you assess an advisory, check whether the affected code path exists in this tree at the version you run.

## Experimental status

Moarvex has not undergone a security audit. It is developer-preview software that can execute model-generated code and commands, load third-party plugins, and reach the network, processes, credentials, and files you make available to it. Read [SAFETY.md](SAFETY.md) before running it, and do not treat its sandbox or approval prompts as the only control for untrusted work.
