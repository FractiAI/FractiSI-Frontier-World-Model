#!/usr/bin/env node
/** Thin orchestrator: the FractiSI Gateway CLI. Commands live in src/gateway/. */
import { runCli } from '../src/gateway/cli.mjs';

runCli(process.argv.slice(2)).then((code) => { process.exitCode = code; });
