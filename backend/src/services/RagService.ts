import axios from 'axios';
import { MemoryModel } from '../models/Memory';
import { Memory } from '../types';

export class RagService {
  private openaiApiKey: string;
  private embeddingModel: string;

  constructor() {
    this.openaiApiKey = process.env.OPENAI_API_KEY || '';
    this.embeddingModel = process.env.EMBEDDING_MODEL || 'text-embedding-ada-002';
  }

  async storeMemory(
    agentId: string,
    type: string,
    content: string
  ): Promise<Memory> {
    let embedding: number[] | null = null;

    // Generate embedding if we have an API key
    if (this.openaiApiKey && this.openaiApiKey !== 'your_openai_api_key_for_embeddings') {
      try {
        embedding = await this.generateEmbedding(content);
      } catch (error) {
        console.error('Error generating embedding:', error);
        // Continue without embedding
      }
    }

    return await MemoryModel.create({
      agent_id: agentId,
      type,
      content,
      embedding
    });
  }

  async retrieveRelevantMemories(
    agentId: string,
    query: string,
    limit: number = 5
  ): Promise<Memory[]> {
    // If we have embeddings enabled, do semantic search
    if (this.openaiApiKey && this.openaiApiKey !== 'your_openai_api_key_for_embeddings') {
      try {
        const queryEmbedding = await this.generateEmbedding(query);
        return await MemoryModel.searchSimilar(agentId, queryEmbedding, limit);
      } catch (error) {
        console.error('Error in semantic search:', error);
        // Fallback to recent memories
      }
    }

    // Fallback: just get recent memories
    return await MemoryModel.findByAgentId(agentId, limit);
  }

  async getRecentMemoriesByType(
    agentId: string,
    type: string,
    limit: number = 5
  ): Promise<Memory[]> {
    return await MemoryModel.getRecentByType(agentId, type, limit);
  }

  private async generateEmbedding(text: string): Promise<number[]> {
    const response = await axios.post(
      'https://api.openai.com/v1/embeddings',
      {
        model: this.embeddingModel,
        input: text
      },
      {
        headers: {
          'Authorization': `Bearer ${this.openaiApiKey}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return response.data.data[0].embedding;
  }

  async summarizeMemories(memories: Memory[]): Promise<string> {
    if (memories.length === 0) {
      return 'No memories available.';
    }

    let summary = '';
    memories.forEach((memory, index) => {
      summary += `${index + 1}. [${memory.type}] ${memory.content.substring(0, 150)}...\n`;
    });

    return summary;
  }
}
