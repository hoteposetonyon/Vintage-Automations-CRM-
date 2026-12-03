import type { SocialPlatform } from "../server/db";

type PlainObject = Record<string, unknown>;

function asObject(value: unknown): PlainObject {
  return value && typeof value === "object" && !Array.isArray(value) ? value as PlainObject : {};
}

function text(value: unknown, limit = 2_000) {
  return typeof value === "string" ? value.trim().slice(0, limit) : "";
}

function number(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
}

export type MappedSocialProviderEvent = { eventType: string; externalEventId?: string; payload: PlainObject };

/** Converts selected provider callback shapes into the privacy-minimized event contract used by the CRM inbox and metrics mapper. */
export function mapSocialProviderInboundEvent(provider: SocialPlatform, body: unknown): MappedSocialProviderEvent {
  const root = asObject(body);
  if (provider === "facebook" || provider === "instagram") {
    const entry = Array.isArray(root.entry) ? asObject(root.entry[0]) : root;
    const change = Array.isArray(entry.changes) ? asObject(entry.changes[0]) : {};
    const value = asObject(change.value);
    const sender = asObject(value.from);
    const message = asObject(value.message);
    const eventType = text(change.field, 160) || text(root.object, 160) || "event";
    const externalEventId = text(value.comment_id) || text(message.mid) || text(value.id) || text(root.id);
    return { eventType, externalEventId: externalEventId || undefined, payload: { id: externalEventId, authorName: text(sender.name, 160), authorHandle: text(sender.username || sender.id, 160), content: text(value.text || message.text || value.message, 10_000), occurredAt: text(value.created_time || value.timestamp, 64), impressions: number(value.impressions), reach: number(value.reach), engagements: number(value.engagements), likes: number(value.likes), shares: number(value.shares), comments: number(value.comments), followersDelta: number(value.followers_delta) } };
  }
  if (provider === "linkedin") {
    const eventType = text(root.eventType || root.type, 160) || "event";
    const author = asObject(root.author || root.actor);
    const externalEventId = text(root.id) || text(root.eventId) || text(root.notificationId);
    return { eventType, externalEventId: externalEventId || undefined, payload: { id: externalEventId, authorName: text(author.name, 160), authorHandle: text(author.id || author.urn, 160), content: text(root.message || root.comment || root.text, 10_000), occurredAt: text(root.createdAt || root.timestamp, 64), impressions: number(root.impressions), reach: number(root.reach), engagements: number(root.engagements), likes: number(root.likes), shares: number(root.shares), comments: number(root.comments), followersDelta: number(root.followersDelta) } };
  }
  if (provider === "tiktok") {
    const data = asObject(root.data);
    const author = asObject(data.author || root.author);
    const eventType = text(root.event || root.type, 160) || "event";
    const externalEventId = text(data.id) || text(data.comment_id) || text(root.event_id) || text(root.id);
    return { eventType, externalEventId: externalEventId || undefined, payload: { id: externalEventId, authorName: text(author.display_name || author.name, 160), authorHandle: text(author.username || author.id, 160), content: text(data.text || data.comment || root.message, 10_000), occurredAt: text(data.create_time || root.timestamp, 64), impressions: number(data.impressions), reach: number(data.reach), engagements: number(data.engagements), likes: number(data.likes), shares: number(data.shares), comments: number(data.comments), followersDelta: number(data.followers_delta) } };
  }
  const externalEventId = text(root.id) || text(root.eventId);
  return { eventType: text(root.type || root.event, 160) || "event", externalEventId: externalEventId || undefined, payload: { id: externalEventId, authorName: text(root.authorName, 160), authorHandle: text(root.authorHandle, 160), content: text(root.content, 10_000), occurredAt: text(root.occurredAt, 64) } };
}
