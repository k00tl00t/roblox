import axios from 'axios';
import { WebSearchResult } from '../types';

export class WebSearchService {
  private apiKey: string;

  constructor() {
    this.apiKey = process.env.SERP_API_KEY || '';
  }

  async search(query: string, limit: number = 5): Promise<WebSearchResult[]> {
    // If no API key, return mock results for MVP
    if (!this.apiKey || this.apiKey === 'your_serpapi_key_here') {
      return this.getMockResults(query, limit);
    }

    try {
      const response = await axios.get('https://serpapi.com/search', {
        params: {
          q: query,
          api_key: this.apiKey,
          engine: 'google',
          num: limit
        }
      });

      const results: WebSearchResult[] = [];
      const organicResults = response.data.organic_results || [];

      for (const result of organicResults.slice(0, limit)) {
        results.push({
          title: result.title || '',
          snippet: result.snippet || '',
          link: result.link || ''
        });
      }

      return results;
    } catch (error) {
      console.error('Error searching web:', error);
      // Fallback to mock results
      return this.getMockResults(query, limit);
    }
  }

  private getMockResults(query: string, limit: number): WebSearchResult[] {
    // Mock results for MVP testing
    const mockResults: WebSearchResult[] = [
      {
        title: `Research findings on: ${query}`,
        snippet: `This is a mock result for the query "${query}". In production, this would be replaced with real search results from SerpAPI or similar service.`,
        link: `https://example.com/search?q=${encodeURIComponent(query)}`
      },
      {
        title: `Advanced guide to ${query}`,
        snippet: `Comprehensive information about ${query}. This mock data helps test the system without requiring API keys during development.`,
        link: `https://example.com/guide/${encodeURIComponent(query)}`
      },
      {
        title: `Latest updates on ${query}`,
        snippet: `Stay informed about recent developments related to ${query}. Configure SERP_API_KEY in .env for real results.`,
        link: `https://example.com/updates/${encodeURIComponent(query)}`
      }
    ];

    return mockResults.slice(0, limit);
  }

  formatResultsForMemory(results: WebSearchResult[]): string {
    if (results.length === 0) {
      return 'No results found.';
    }

    let formatted = 'Search Results:\n\n';
    results.forEach((result, index) => {
      formatted += `${index + 1}. ${result.title}\n`;
      formatted += `   ${result.snippet}\n`;
      formatted += `   Link: ${result.link}\n\n`;
    });

    return formatted;
  }
}
