import { parseLogLine, filterLogs } from '../src/index';

test('parseLogLine parses a valid line', () => {
  const line = '2026-02-05T12:00:00Z 192.168.1.10 "GET /" 200 1024';
  const parsed = parseLogLine(line);
  expect(parsed).not.toBeNull();
  expect(parsed?.ip).toBe('192.168.1.10');
  expect(parsed?.status).toBe(200);
});

test('filterLogs filters by ip', () => {
  const entries = [
    { time: '2026-02-05T12:00:00Z', ip: '1.1.1.1', method: 'GET', path: '/', status: 200 } as any,
    { time: '2026-02-05T12:01:00Z', ip: '2.2.2.2', method: 'GET', path: '/', status: 200 } as any,
  ];
  const filtered = filterLogs(entries, { ip: '1.1.1.1' });
  expect(filtered).toHaveLength(1);
  expect(filtered[0].ip).toBe('1.1.1.1');
});

test('parseLogLine parses syslog-like line', () => {
  const line = '2025-01-12 09:15:01 INFO auth: User login successful user_id=1024';
  const parsed = parseLogLine(line);
  expect(parsed).not.toBeNull();
  expect(parsed?.level).toBe('INFO');
  expect(parsed?.component).toBe('auth');
  expect(parsed?.message).toContain('User login successful');
});
