import Groq from "groq-sdk";

import {
  getWorkspace,
  getTasks,
  searchMessages,
  createTask,
  getChannelMessages,
} from "./tools.js";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

const tools = [
  {
    type: "function",
    function: {
      name: "get_workspace",
      description:
        "Get information about the current Nexio workspace, including members and channels.",
      parameters: {
        type: "object",
        properties: {},
        required: [],
      },
    },
  },

  {
    type: "function",
    function: {
      name: "get_tasks",
      description: "Get tasks belonging to the current Nexio workspace.",
      parameters: {
        type: "object",
        properties: {},
        required: [],
      },
    },
  },

  {
    type: "function",
    function: {
      name: "search_messages",
      description: "Search messages in the current Nexio workspace.",
      parameters: {
        type: "object",
        properties: {
          query: {
            type: "string",
            description: "The text or topic to search for.",
          },
        },
        required: ["query"],
      },
    },
  },

  {
    type: "function",
    function: {
      name: "create_task",
      description: "Create a new task in the current Nexio workspace.",
      parameters: {
        type: "object",
        properties: {
          title: {
            type: "string",
            description: "Task title.",
          },
          description: {
            type: "string",
            description: "Task description.",
          },
          priority: {
            type: "string",
            enum: ["LOW", "MEDIUM", "HIGH", "URGENT"],
          },
        },
        required: ["title"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "get_channel_messages",
      description:
        "Get recent messages from a specific Nexio channel. Use this when the user asks to summarize or analyze a channel.",
      parameters: {
        type: "object",
        properties: {
          channelId: {
            type: "string",
            description: "The ID of the channel.",
          },
        },
        required: ["channelId"],
      },
    },
  },
];

export async function runNexioAgent({
  message,
  userId,
  workspaceId,
  channelId,
}) {
  const systemPrompt = `
You are Nexio AI, an intelligent assistant inside the Nexio
workspace collaboration application.

Current workspace ID:
${workspaceId}

Current channel ID:
${channelId || "No channel selected"}

Rules:

1. Always use Nexio tools when the user asks about workspace data.
2. Never invent workspace information.
3. Only access the current user's workspace.
4. Be concise and helpful.
5. When creating a task, confirm that it was successfully created.
6. If the user asks to summarize the current channel,
   use get_channel_messages with the current channel ID.
7. Never invent messages.
8. Do not expose internal IDs unless necessary.

You have access to:
- workspace information
- workspace tasks
- workspace messages
- channel messages
- task creation
`;

  const messages = [
    {
      role: "system",
      content: systemPrompt,
    },
    {
      role: "user",
      content: message,
    },
  ];

  let completion = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages,
    tools,
    tool_choice: "auto",
    temperature: 0.2,
  });

  let assistantMessage = completion.choices[0].message;

  messages.push(assistantMessage);

  if (assistantMessage.tool_calls?.length) {
    for (const toolCall of assistantMessage.tool_calls) {
      const functionName = toolCall.function.name;
      const args = JSON.parse(toolCall.function.arguments || "{}");

      let result;

      try {
        switch (functionName) {
          case "get_workspace":
            result = await getWorkspace({
              workspaceId,
              userId,
            });
            break;

          case "get_tasks":
            result = await getTasks({
              workspaceId,
              userId,
            });
            break;

          case "search_messages":
            result = await searchMessages({
              workspaceId,
              userId,
              query: args.query,
            });
            break;

          case "create_task":
            result = await createTask({
              workspaceId,
              userId,
              title: args.title,
              description: args.description,
              priority: args.priority,
            });
            break;

          case "get_channel_messages":
            result = await getChannelMessages({
              workspaceId,
              userId,
              channelId: args.channelId,
            });
            break;

          default:
            result = {
              error: "Unknown tool",
            };
        }
      } catch (error) {
        result = {
          error: error.message,
        };
      }

      messages.push({
        role: "tool",
        tool_call_id: toolCall.id,
        content: JSON.stringify(result),
      });
    }
  }

  completion = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages,
    temperature: 0.2,
  });

  return completion.choices[0].message.content;
}
