/**
 * Assert that a release directory holds the files the download links and the
 * updater depend on, and that they agree with each other.
 *
 * The site and the READMEs link a fixed asset name, so a release that names it
 * differently breaks every download without any build failing. This is the
 * check the release workflow runs before publishing.
 *
 *   node scripts/verify-release-assets.mjs <directory>
 */
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const [directory] = process.argv.slice(2)
if (directory === undefined) {
  console.error('usage: node scripts/verify-release-assets.mjs <directory>')
  process.exit(2)
}

const problems = []

function require(file) {
  try {
    return readFileSync(join(directory, file))
  } catch {
    problems.push(`missing ${file}`)
    return undefined
  }
}

const installer = require('Moarvex-Setup-x64.exe')
if (installer !== undefined) {
  if (installer[0] !== 0x4d || installer[1] !== 0x5a) problems.push('Moarvex-Setup-x64.exe is not a PE binary (no MZ header)')
  if (installer.length < 1024 * 1024) problems.push(`Moarvex-Setup-x64.exe is only ${installer.length} bytes`)
}

const sums = require('SHA256SUMS')
if (sums !== undefined && installer !== undefined) {
  const recorded = /^([a-f0-9]{64})\s+Moarvex-Setup-x64\.exe$/mu.exec(sums.toString('utf8'))
  if (recorded === null) {
    problems.push('SHA256SUMS has no entry for Moarvex-Setup-x64.exe')
  } else {
    const actual = createHash('sha256').update(installer).digest('hex')
    if (recorded[1] !== actual) problems.push(`SHA256SUMS says ${recorded[1]}, file is ${actual}`)
  }
}

const feedName = readdirSync(directory).find(name => /^(stable|develop|nightly)\.yml$/u.test(name))
if (feedName !== undefined) {
  const feed = require(feedName)
  const version = /^version:\s*(\S+)\s*$/mu.exec(feed.toString('utf8'))
  const path = /^path:\s*(\S+)\s*$/mu.exec(feed.toString('utf8'))
  if (version === null) problems.push(`${feedName} has no version`)
  if (path === null) problems.push(`${feedName} has no path`)
  if (path !== null && path[1] !== 'Moarvex-Setup-x64.exe') {
    problems.push(`${feedName} points at ${path[1]}, not Moarvex-Setup-x64.exe`)
  }
}

const allowed = ['Moarvex-Setup-x64.exe', 'SHA256SUMS', 'stable.yml', 'develop.yml', 'nightly.yml',
  'Moarvex-Setup-x64.exe.blockmap']
const unexpected = readdirSync(directory).filter(name => !allowed.includes(name))
if (unexpected.length > 0) problems.push(`unexpected files: ${unexpected.join(', ')}`)

if (problems.length > 0) {
  for (const problem of problems) console.error(`release assets: ${problem}`)
  process.exit(1)
}
console.log(`release assets: ${directory} is complete and consistent`)
