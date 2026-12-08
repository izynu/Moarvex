# Uninstall MOA Desktop

English | [中文](desktop-uninstall-cleanup.zh.md)

Use this guide to uninstall Moarvex Desktop on macOS or Windows. Local data cleanup is optional.

## 1. Uninstall the app

Finish any commands using Desktop's bundled CLI. If you installed the `moa` command through Desktop, first select **Manage moa Command… → Remove** in the application menu. This removes Desktop's command registration without uninstalling independent CLI programs.

Quit Moarvex, then uninstall it using your platform's procedure:

- **macOS:** Delete the app from Applications in Finder.
- **Windows:** Uninstall it through Settings → Apps → Installed apps on Windows 11, or Control Panel → Programs → Programs and Features.

## 2. Clean up local data

This step is optional. If you want to clean up local data, select the script for your platform below, then paste and run it in Terminal on macOS or PowerShell on Windows.

The scripts permanently delete the current user's default Harness home and the Desktop data paths listed below, including sessions, credentials, settings, plugins, caches, and shared CLI state. If you configured `MOARVEX_HOME`, inspect that directory separately before deleting it; the scripts still delete the default `~/.moarvex`. Isolated development and test data directories are outside this cleanup scope.

On Windows, the uninstaller normally removes the two application-data directories listed in the script but retains the Harness home. The script also handles those directories if uninstallation left files behind or retained app data.

::: code-group

```sh [macOS]
sh -c '
rm -rf -- \
  "$HOME/.moarvex" \
  "$HOME/Library/Application Support/@moarvex/desktop" \
  "$HOME/Library/Logs/Moarvex" \
  "$HOME/Library/Preferences/com.deepseek.moa.plist" \
  "$HOME/Library/Preferences/ByHost"/com.deepseek.moa.ShipIt.*.plist \
  "$HOME/Library/Caches/com.deepseek.moa" \
  "$HOME/Library/Caches/com.deepseek.moa.ShipIt" \
  "$HOME/Library/HTTPStorages/com.deepseek.moa" \
  "$HOME/Library/Caches/@moarvex-desktop-updater" \
  "$(getconf DARWIN_USER_CACHE_DIR)/com.deepseek.moa" \
  "$(getconf DARWIN_USER_CACHE_DIR)/com.deepseek.moa.helper"
'
```

```powershell [Windows]
$ErrorActionPreference = 'Stop'
@(
    (Join-Path $env:USERPROFILE '.moarvex'),
    (Join-Path $env:APPDATA '@moarvex\moa-desktop'),
    (Join-Path $env:LOCALAPPDATA '@moarvex-desktop-updater')
) | ForEach-Object {
    if (Test-Path -LiteralPath $_) {
        Remove-Item -LiteralPath $_ -Recurse -Force
    }
}
```

:::

## 3. Verify cleanup

If you ran a cleanup script, confirm before reinstalling that the paths listed in it no longer exist. If the script reports an error, resolve it, rerun the script, and check all listed paths again. The Windows script stops at the first error, so later paths may remain.
