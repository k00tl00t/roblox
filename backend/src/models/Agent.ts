import pool from '../config/database';
import { Agent } from '../types';

export class AgentModel {
  static async create(worldId: string, data: {
    name: string;
    role: string;
    personality?: Record<string, any>;
    tile_x?: number;
    tile_y?: number;
  }): Promise<Agent> {
    const { name, role, personality = {}, tile_x = 5, tile_y = 5 } = data;

    const result = await pool.query(
      `INSERT INTO agents (world_id, name, role, personality, tile_x, tile_y)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [worldId, name, role, JSON.stringify(personality), tile_x, tile_y]
    );

    return result.rows[0];
  }

  static async findById(id: string): Promise<Agent | null> {
    const result = await pool.query(
      'SELECT * FROM agents WHERE id = $1',
      [id]
    );
    return result.rows[0] || null;
  }

  static async findByWorldId(worldId: string): Promise<Agent[]> {
    const result = await pool.query(
      'SELECT * FROM agents WHERE world_id = $1 ORDER BY created_at ASC',
      [worldId]
    );
    return result.rows;
  }

  static async update(id: string, data: Partial<Agent>): Promise<Agent> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    Object.entries(data).forEach(([key, value]) => {
      if (key !== 'id' && key !== 'created_at') {
        fields.push(`${key} = $${paramCount}`);
        values.push(value);
        paramCount++;
      }
    });

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id);

    const query = `
      UPDATE agents
      SET ${fields.join(', ')}
      WHERE id = $${paramCount}
      RETURNING *
    `;

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async updateEnergy(id: string, amount: number): Promise<Agent> {
    const result = await pool.query(
      `UPDATE agents
       SET energy_current = GREATEST(0, LEAST(energy_current + $1, energy_max)),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING *`,
      [amount, id]
    );
    return result.rows[0];
  }

  static async getActiveAgents(worldId: string): Promise<Agent[]> {
    const result = await pool.query(
      `SELECT * FROM agents
       WHERE world_id = $1 AND status = 'active' AND energy_current > 0
       ORDER BY created_at ASC`,
      [worldId]
    );
    return result.rows;
  }
}
