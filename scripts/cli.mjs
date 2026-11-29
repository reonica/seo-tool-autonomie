#!/usr/bin/env node
import { readFileSync } from 'node:fs';
try {
  const [{ main }, { demoRunner }, { AppError }] = await Promise.all([
    import('../core-engine/dist/cli/index.js'), import('../extensions/demo-runner/dist/index.js'), import('../core-engine/dist/index.js')
  ]);
  try {
    const preset = JSON.parse(readFileSync(new URL('../config/presets/vietnam.json', import.meta.url), 'utf8'));
    await main(process.argv.slice(2), { preset, demoRunner });
  } catch (error) {
    const known = error instanceof AppError;
    process.stderr.write(JSON.stringify({ error: { code: known ? error.code : 'INTERNAL_ERROR',
      message: known ? error.message : 'Không thể hoàn tất thao tác. Kiểm tra đường dẫn và cấu hình; dữ liệu lỗi riêng không được in ra.' } }) + '\n');
    process.exitCode = 1;
  }
} catch {
  process.stderr.write('Chưa có build hợp lệ. Chạy npm ci rồi npm run build.\n'); process.exitCode = 1;
}
