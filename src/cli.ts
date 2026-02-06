#!/usr/bin/env node
import { Command } from 'commander';
import { runFromFileOrStdin } from './index';

const program = new Command();

program
  .name('network-log-analyzer')
  .description('Simple CLI to analyze network logs and filter by IP, status, and time range')
  .version('0.1.0');

program
  .option('-f, --file <path>', 'log file to read (if omitted, read from stdin)')
  .option('-i, --ip <ip>', 'filter by IP address')
  .option('-s, --status <code>', 'filter by status code')
  .option('--from <time>', 'start time (ISO 8601)')
  .option('--to <time>', 'end time (ISO 8601)')
  .option('-o, --output <format>', 'output format: json|table', 'table')
  .parse(process.argv);

const opts = program.opts();

runFromFileOrStdin(opts).catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Error:', err.message || err);
  process.exit(1);
});
