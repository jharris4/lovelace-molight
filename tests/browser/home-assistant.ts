export const BASE_URL = "http://127.0.0.1:8123";
export const CLIENT_ID = `${BASE_URL}/`;

// Playwright runs the tests in other processes than the setup, which get its environment.
export const tokens = (): { access_token: string } => JSON.parse(process.env.HA_TOKENS!);

export async function api(path: string, body?: unknown) {
  const response = await fetch(BASE_URL + path, {
    method: body === undefined ? "GET" : "POST",
    headers: {
      "content-type": "application/json",
      ...(process.env.HA_TOKENS && { authorization: `Bearer ${tokens().access_token}` }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`${path}: ${response.status} ${await response.text()}`);
  return response.json();
}
