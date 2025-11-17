import pool from '../config/database';
import { Message } from '../types';

export class MessageModel {
  static async create(data: {
    world_id: string;
    speaker_agent_id: string;
    target_agent_id?: string | null;
    content: string;
  }): Promise<Message> {
    const { world_id, speaker_agent_id, target_agent_id = null, content } = data;

    const result = await pool.query(
      `INSERT INTO messages (world_id, speaker_agent_id, target_agent_id, content)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [world_id, speaker_agent_id, target_agent_id, content]
    );

    return result.rows[0];
  }

  static async findByWorldId(worldId: string, limit: number = 50): Promise<Message[]> {
    const result = await pool.query(
      `SELECT * FROM messages
       WHERE world_id = $1
       ORDER BY created_at DESC
       LIMIT $2`,
      [worldId, limit]
    );
    return result.rows.reverse();
  }

  static async getRecentMessages(worldId: string, limit: number = 10): Promise<Message[]> {
    const result = await pool.query(
      `SELECT m.*,
              sa.name as speaker_name,
              ta.name as target_name
       FROM messages m
       LEFT JOIN agents sa ON m.speaker_agent_id = sa.id
       LEFT JOIN agents ta ON m.target_agent_id = ta.id
       WHERE m.world_id = $1
       ORDER BY m.created_at DESC
       LIMIT $2`,
      [worldId, limit]
    );
    return result.rows.reverse();
  }
}
