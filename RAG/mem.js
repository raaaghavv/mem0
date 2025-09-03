import "dotenv/config";

import { Memory } from "mem0ai/oss";
import { OpenAI } from "openai";

const client = new OpenAI({
  baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/",
  apiKey: "AIzaSyDsZTbciHKxid5lXnumLV9zdFBoTc0hnvM",
});

const mem = new Memory({
  version: "v1.1",
  enableGraph: true,
  graphStore: {
    provider: "neo4j",
    config: {
      url: "neo4j://localhost:7687",
      username: "neo4j",
      password: "reform-william-center-vibrate-press-5829",
    },
  },
  vectorStore: {
    provider: "qdrant",
    config: {
      collectionName: "memories",
      embeddingModelDims: 1536,
      host: "localhost",
      port: 6333,
    },
  },
});

async function chat(query = "") {
  const memories = await mem.search(query, { userId: "piyush" });
  const memStr = memories.results.map((e) => e.memory).join("\n");

  const SYSTEM_PROMPT = `
    Context About User:
    ${memStr}
  `;

  const response = await client.chat.completions.create({
    model: "gemini-2.5-flash",
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: query },
    ],
  });

  console.log(`\n\n\nBot:`, response.choices[0].message.content);
  console.log("Adding to memory...");
  await mem.add(
    [
      { role: "user", content: query },
      { role: "assistant", content: response.choices[0].message.content },
    ],
    { userId: "raghav" } // DB
  );
  console.log("Adding to memory done...");
}

chat("hey, my name is raghav goel and i love to skate");
