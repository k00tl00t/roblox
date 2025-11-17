import pool from '../config/database';
import { Memory } from '../types';

export class MemoryModel {
  static async create(data: {
    agent_id: string;
    type: string;
    content: string;
    embedding?: number[] | null;
  }): Promise<Memory> {
    const { agent_id, type, content, embedding = null } = data;

    const embeddingValue = embedding ? `[${embedding.join(',')}]` : null;

    const result = await pool.query(
      `INSERT INTO memories (agent_id, type, content, embedding)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [agent_id, type, content, embeddingValue]
    );

    return result.rows[0];
  }

  static async findByAgentId(agentId: string, limit: number = 20): Promise<Memory[]> {
    const result = await pool.query(
      `SELECT * FROM memories
       WHERE agent_id = $1
       ORDER BY created_at DESC
       LIMIT $2`,
      [agentId, limit]
    );
    return result.rows;
  }

  static async searchSimilar(
    agentId: string,
    queryEmbedding: number[],
    limit: number = 5
  ): Promise<Memory[]> {
    const embeddingStr = `[${queryEmbedding.join(',')}]`;

    const result = await pool.query(
      `SELECT *,
              1 - (embedding <=> $1::vector) as similarity
       FROM memories
       WHERE agent_id = $2 AND embedding IS NOT NULL
       ORDER BY embedding <=> $1::vector
       LIMIT $3`,
      [embeddingStr, agentId, limit]
    );

    return result.rows;
  }

  static async getRecentByType(
    agentId: string,
    type: string,
    limit: number = 5
  ): Promise<Memory[]> {
    const result = await pool.query(
      `SELECT * FROM memories
       WHERE agent_id = $1 AND type = $2
       ORDER BY created_at DESC
       LIMIT $3`,
      [agentId, type, limit]
    );
    return result.rows;
  }
}
