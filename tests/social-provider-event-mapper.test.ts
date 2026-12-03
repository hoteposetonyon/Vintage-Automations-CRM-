import { describe, expect, it } from "vitest";
import { mapSocialProviderInboundEvent } from "../lib/social-provider-event-mapper";

describe("social provider event mapper", () => {
  it("normalizes a provider performance callback into deterministic CRM metric fields", () => {
    const mapped = mapSocialProviderInboundEvent("tiktok", { event: "video.metric", event_id: "evt-8", data: { impressions: 120, reach: 80, likes: 11, comments: 3, shares: 2, followers_delta: 4 } });
    expect(mapped).toMatchObject({ eventType: "video.metric", externalEventId: "evt-8", payload: { impressions: 120, reach: 80, likes: 11, comments: 3, shares: 2, followersDelta: 4 } });
  });

  it("minimizes a Meta engagement callback to the fields required by the inbox mapper", () => {
    const mapped = mapSocialProviderInboundEvent("instagram", { object: "instagram", entry: [{ changes: [{ field: "comments", value: { comment_id: "c-3", text: "Can I learn more?", from: { username: "alex" } } }] }] });
    expect(mapped).toMatchObject({ eventType: "comments", externalEventId: "c-3", payload: { authorHandle: "alex", content: "Can I learn more?" } });
  });
});
