# Memory Garden content guide

Add only memories approved for this publicly hosted site. Keep the `memories` array empty until real, approved content is available; never fill it with sample personal stories.

Each record must have a unique stable `id`, a `category` from `little-moments`, `things-i-appreciate`, `somewhere-in-music`, `little-reminders`, or `our-story-so-far`, a `title`, and a `description`. Use an actual ISO date (`YYYY-MM-DD`) when known, otherwise `null`. Optional `image` must be a real project asset path or `null`. Optional `linkedTrackId` must match an actual track in `tracks.json`. Optional `linkedVoiceNoteId` can currently refer to `syauqi-voice-letter-001`, the one supplied voice recording. Set `discoveryType` to `flower`, `bottle`, or `pond`.

Example structure only (not content to publish):

```json
{
  "id": "stable-memory-id",
  "category": "little-moments",
  "title": "Creator-supplied title",
  "description": "Creator-supplied text",
  "date": null,
  "image": null,
  "linkedTrackId": null,
  "linkedVoiceNoteId": null,
  "discoveryType": "flower"
}
```

Do not add private photographs, another person’s personal information, sensitive conversations, invented dates, or media without creator approval.
