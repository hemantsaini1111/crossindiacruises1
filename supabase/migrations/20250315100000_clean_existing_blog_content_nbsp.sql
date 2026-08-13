-- One-time: clean existing blog content — replace &nbsp; with spaces and normalize whitespace
-- Matches the logic in blogContentUtils.cleanRichTextContent() for consistency

UPDATE public.blogs
SET content = trim(regexp_replace(replace(content, '&nbsp;', ' '), E'\\s+', ' ', 'g'))
WHERE content IS NOT NULL;
