# Constellation Archive content guide

Only add creator-approved fragments suitable for this publicly hosted site. Keep `entries` empty until real content is ready. Do not add invented memories, dates, conversations, promises, quotations, milestones, or personal facts.

Each entry needs a unique stable `id`, a `title`, a `description`, and an optional creator-supplied `category`. Categories are generated from populated entries and are not shown when empty. Use an actual date in `YYYY-MM-DD` format when known, otherwise `null`.

To show a relationship between archive stars, add a stable `constellationId` to entries that belong together and list only real, related entry IDs in `relatedEntryIds`. The interface draws links only for those explicit relationships; it never infers personal connections. Unrelated entries can leave both fields `null` or empty.

Example structure only (not publishable content):

```json
{
  "id": "stable-entry-id",
  "title": "Creator-supplied title",
  "description": "Creator-supplied text",
  "category": null,
  "date": null,
  "constellationId": null,
  "relatedEntryIds": []
}
```

Do not include private images, third-party personal information, sensitive conversations, or unapproved media. When linking to a song or voice recording, use only a real ID already present in the project data.
