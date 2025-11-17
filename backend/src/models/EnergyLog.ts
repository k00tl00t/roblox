import pool from '../config/database';
import { EnergyLog } from '../types';

export class EnergyLogModel {
  static async create(data: {
    agent_id: string;
    type: string;
    amount: number;
  }): Promise<EnergyLog> {
    const { agent_id, type, amount } = data;

    const result = await pool.query(
      `INSERT INTO energy_logs (agent_id, type, amount)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [agent_id, type, amount]
    );

    return result.rows[0];
  }

  static async findByAgentId(agentId: string, limit: number = 50): Promise<EnergyLog[]> {
    const result = await pool.query(
      `SELECT * FROM energy_logs
       WHERE agent_id = $1
       ORDER BY created_at DESC
       LIMIT $2`,
      [agentId, limit]
    );
    return result.rows;
  }

  static async getEnergyStats(agentId: string, minutes: number = 60): Promise<{
    total_consumed: number;
    llm_calls: number;
    web_searches: number;
    rate_per_minute: number;
  }> {
    const result = await pool.query(
      `SELECT
         SUM(ABS(amount)) as total_consumed,
         SUM(CASE WHEN type = 'llm' THEN 1 ELSE 0 END) as llm_calls,
         SUM(CASE WHEN type = 'web_search' THEN 1 ELSE 0 END) as web_searches
       FROM energy_logs
       WHERE agent_id = $1
         AND created_at >= NOW() - INTERVAL '1 minute' * $2`,
      [agentId, minutes]
    );

    const stats = result.rows[0];
    const total = parseInt(stats.total_consumed || '0');

    return {
      total_consumed: total,
      llm_calls: parseInt(stats.llm_calls || '0'),
      web_searches: parseInt(stats.web_searches || '0'),
      rate_per_minute: total / minutes,
    };
  }
}
