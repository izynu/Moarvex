#!/usr/bin/env node

import { Context } from '@moarvex/cordis'
import { pathToFileURL } from 'node:url'
import Loader from '@moarvex/cordis-plugin-loader'

const ctx = new Context()
ctx.baseUrl = pathToFileURL(process.cwd()).href + '/'

await ctx.plugin(Loader)
await ctx.loader.create({
  name: '@moarvex/cordis-plugin-include',
  config: {
    path: './cordis.yml',
  },
})
