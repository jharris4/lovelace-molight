import { expect } from "@playwright/test";
import { api, BASE_URL, CLIENT_ID } from "./home-assistant.ts";

/** Create the first user and finish Home Assistant's onboarding. */
export default async function setup() {
  const user = await api("/api/onboarding/users", {
    client_id: CLIENT_ID,
    name: "Test",
    username: "test",
    password: "test-only",
    language: "en",
  });
  const response = await fetch(`${BASE_URL}/auth/token`, {
    method: "POST",
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code: user.auth_code,
      client_id: CLIENT_ID,
    }),
  });
  process.env.HA_TOKENS = JSON.stringify(await response.json());
  await api("/api/onboarding/core_config", {});
  await api("/api/onboarding/analytics", {});
  await api("/api/onboarding/integration", { client_id: CLIENT_ID, redirect_uri: CLIENT_ID });
  await expect
    .poll(async () => (await api("/api/config")).state, { timeout: 60_000 })
    .toBe("RUNNING");
}
