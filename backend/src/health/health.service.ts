import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class HealthService {
  private readonly startedAt = new Date();

  constructor(private readonly dataSource: DataSource) {}

  async check() {
    const now = new Date();
    const uptimeMs = now.getTime() - this.startedAt.getTime();

    let dbStatus: 'healthy' | 'unhealthy' = 'unhealthy';
    let dbLatencyMs = 0;
    let dbError: string | undefined;

    try {
      const start = performance.now();
      await this.dataSource.query('SELECT 1');
      dbLatencyMs = Math.round(performance.now() - start);
      dbStatus = 'healthy';
    } catch (err) {
      dbError = err instanceof Error ? err.message : 'Unknown database error';
    }

    const overall = dbStatus === 'healthy' ? 'healthy' : 'degraded';

    return {
      status: overall,
      timestamp: now.toISOString(),
      uptime: {
        ms: uptimeMs,
        human: this.formatUptime(uptimeMs),
        since: this.startedAt.toISOString(),
      },
      services: {
        api: { status: 'healthy' as const },
        database: {
          status: dbStatus,
          latencyMs: dbLatencyMs,
          ...(dbError && { error: dbError }),
        },
      },
    };
  }

  private formatUptime(ms: number): string {
    const seconds = Math.floor(ms / 1000);
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    const parts: string[] = [];
    if (days > 0) parts.push(`${days}d`);
    if (hours > 0) parts.push(`${hours}h`);
    if (minutes > 0) parts.push(`${minutes}m`);
    parts.push(`${secs}s`);
    return parts.join(' ');
  }
}
