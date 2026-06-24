const SLACK_BOT_TOKEN = process.env.SLACK_BOT_TOKEN;

interface SlackApiResponse {
  ok: boolean;
  error?: string;
}

export async function sendSlackMessage(
  channel: string,
  text: string
): Promise<void> {
  if (!SLACK_BOT_TOKEN) {
    throw new Error("SLACK_BOT_TOKEN environment variable is not set");
  }

  const response = await fetch("https://slack.com/api/chat.postMessage", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${SLACK_BOT_TOKEN}`,
    },
    body: JSON.stringify({ channel, text }),
  });

  const data = (await response.json()) as SlackApiResponse;

  if (!data.ok) {
    throw new Error(`Slack API error: ${data.error}`);
  }
}
