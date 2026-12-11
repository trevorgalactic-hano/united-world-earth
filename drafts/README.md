# Drafts — folder convention

This folder holds the working draft files of the United World drafting
project. The files are the record; the website pages are the reading room.

## Layout

- `drafts/constitution/` — drafts of the planetary constitution.
- `drafts/bill-of-rights/` — drafts of the Planetary Bill of Rights.

## File naming

One file per version, named by version:

- `draft-0.1.md`, `draft-0.2.md`, … for working drafts.
- `draft-1.0.md` for the first published draft, then `draft-1.1.md`, etc.

Never edit a published version in place. A change means a new version file.
Nothing in these folders is silently edited — the version history is the
public record of how the documents grew.

## Inside each draft file

Every draft file opens with a header block:

```
# <Document title> — Draft <version>
Status: Working draft | Published for comment | Superseded by Draft <x>
Published: <date or "not yet published">
Change log:
- <version>: <what changed and why>
```

## Publishing flow

1. Draft is written and versioned here.
2. The founder approves the version for publication.
3. The text is rendered onto the matching site page
   (`constitution.html` / `bill-of-rights.html`), the page status box is
   updated with the version number and date, and the news desk
   (`data/news.json`) carries a story reporting the publication.
4. The article-by-article comment window for that version opens.

## Comment records

When a comment window closes, a summary of comments received and how each
was answered (accepted / declined, with the reason) is saved beside the
draft as `comments-<version>.md`. Correspondence is the method of this
project; the replies are part of the record.
