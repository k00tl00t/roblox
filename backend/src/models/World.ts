import pool from '../config/database';
import { World } from '../types';

export class WorldModel {
  static async create(data: {
    name: string;
    tileset_url?: string;
    tilemap_url?: string;
  }): Promise<World> {
    const { name, tileset_url = '', tilemap_url = '' } = data;

    const result = await pool.query(
      `INSERT INTO worlds (name, tileset_url, tilemap_url)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [name, tileset_url, tilemap_url]
    );

    return result.rows[0];
  }

  static async findById(id: string): Promise<World | null> {
    const result = await pool.query(
      'SELECT * FROM worlds WHERE id = $1',
      [id]
    );
    return result.rows[0] || null;
  }

  static async findAll(): Promise<World[]> {
    const result = await pool.query(
      'SELECT * FROM worlds ORDER BY created_at DESC'
    );
    return result.rows;
  }

  static async update(id: string, data: Partial<World>): Promise<World> {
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

    values.push(id);

    const query = `
      UPDATE worlds
      SET ${fields.join(', ')}
      WHERE id = $${paramCount}
      RETURNING *
    `;

    const result = await pool.query(query, values);
    return result.rows[0];
  }
}
