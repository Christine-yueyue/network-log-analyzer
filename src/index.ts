import fs from 'fs';
import readline from 'readline';
import chalk from 'chalk';

export type LogEntry = {
  time: string; // ISO
  ip: string;
  method: string;
  path: string;
  status: number;
  size?: number;
  // Optional fields for non-access (syslog-like) entries
  level?: string;
  component?: string;
  message?: string;
};

export function parseLogLine(line: string): LogEntry | null {
  // Expect a simple log format: <ISO time> <ip> "<METHOD> <PATH>" <status> <size>
  // Example: 2026-02-05T12:34:56Z 192.168.1.10 "GET /api/health" 200 123
  const accessRe = /^(\S+)\s+(\S+)\s+"(\S+)\s+(\S+)"\s+(\d{3})\s*(\d+)?/;
  const m = line.match(accessRe);
  if (m) {
    const [, time, ip, method, path, status, size] = m;
    return {
      time,
      ip,
      method,
      path,
      status: Number(status),
      size: size ? Number(size) : undefined,
    };
  }

  // Try syslog-like format: YYYY-MM-DD HH:MM:SS LEVEL component: message
  // Example: 2025-01-12 09:15:01 INFO auth: User login successful user_id=1024
  const syslogRe = /^(\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2})\s+(\w+)\s+(\S+):\s+(.*)$/;
  const s = line.match(syslogRe);
  if (s) {
    const [, time, level, component, message] = s;
    return {
      time,
      ip: '',
      method: '',
      path: '',
      status: 0,
      level,
      component,
      message,
    };
  }

  return null;
}

export function filterLogs(entries: LogEntry[], opts: any): LogEntry[] {
  return entries.filter((e) => {
    if (opts.ip && e.ip !== opts.ip) return false;
    if (opts.status && String(e.status) !== String(opts.status)) return false;
    if (opts.from) {
      const from = new Date(opts.from);
      if (isNaN(from.getTime())) return false;
      if (new Date(e.time) < from) return false;
    }
    if (opts.to) {
      const to = new Date(opts.to);
      if (isNaN(to.getTime())) return false;
      if (new Date(e.time) > to) return false;
    }
    return true;
  });
}

export function outputJson(entries: LogEntry[]): void {
  // eslint-disable-next-line no-console
  console.log(JSON.stringify(entries, null, 2));
}

export function outputTable(entries: LogEntry[]): void {
  const rows = [['Time', 'IP', 'Method', 'Path', 'Status', 'Size']];
  for (const e of entries) {
    rows.push([e.time, e.ip, e.method, e.path, String(e.status), String(e.size ?? '')]);
  }

  // Simple table renderer (small dependency-free implementation)
  const colWidths: number[] = [];
  for (const r of rows) {
    r.forEach((cell, i) => {
      const len = cell ? String(cell).length : 0;
      colWidths[i] = Math.max(colWidths[i] || 0, len);
    });
  }

  const lines = rows.map((r, rowIndex) => {
    const padded = r
      .map((cell, i) => String(cell).padEnd(colWidths[i]))
      .join(' | ');
    return rowIndex === 0 ? chalk.bold(padded) : padded;
  });

  // eslint-disable-next-line no-console
  console.log(chalk.green(lines.join('\n')));
}

export async function runFromFileOrStdin(opts: any) {
  const entries: LogEntry[] = [];
  const input = opts.file ? fs.createReadStream(opts.file, 'utf8') : process.stdin;
  const rl = readline.createInterface({ input, crlfDelay: Infinity });

  for await (const line of rl) {
    const parsed = parseLogLine(line);
    if (parsed) entries.push(parsed);
  }

  const filtered = filterLogs(entries, opts);

  if (opts.output === 'json') outputJson(filtered);
  else outputTable(filtered);
}
