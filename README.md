# Network Log Analyzer

Simple TypeScript CLI to parse and filter network logs.

Quick start

1. Install:

```bash
npm install
```

2. Run against example log:

```bash
npm run dev -- -f example/logs/example.log --ip 192.168.1.10
```

3. Build and run:

```bash
npm run build
npm start -- -f example/logs/example.log --output json
```

Features

- Parse a simple log format (ISO time, IP, method/path, status, size)
- Filter by IP, status code, and time range
- Output as pretty table or JSON

