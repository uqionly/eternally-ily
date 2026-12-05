# Last Page letter content guide

`letter.json` now contains the creator-supplied and explicitly requested letter copy. Its `contentStatus` is `approved` for this version. Keep all letter copy editable in this file; the interface renders the room description, supporting copy, recipient, opening, paragraphs, closing, signature, optional final note, voice-note ID, and optional flower appreciation from this data.

Only put text into letter fields when it has been explicitly supplied and approved. Keep paragraph boundaries exactly as written. Do not invent memories, conversations, promises, events, dates, or preferences. The optional flower note and final note are still empty; add them only when separately supplied and approved.

Use the supplied Echo Chamber voice recording ID `syauqi-voice-letter-001` in `voiceNoteId`. Its local source is already managed by the shared audio manager; do not duplicate the audio element or audio file.
