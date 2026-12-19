import { PostgresStore } from "@mastra/pg";
import { Memory } from "@mastra/memory";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is required for agent memory storage.");
}

export const memoryStore = new PostgresStore({
  id: "meeting-assistant-memory",
  connectionString: process.env.DATABASE_URL,
});

export function createAgentMemory() {
  return new Memory({
    storage: memoryStore,
    options: {
      lastMessages: 20,
      workingMemory: {
        enabled: true,
        scope: "resource",
        template: `# Meeting preferences
                - Timezone:
                - Default meeting length (minutes):
                - Preferred meeting hours:
                - Usual invitees:
                - Notes:
                `,
      },
    },
  });
}
