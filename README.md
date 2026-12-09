# Hugh app

Hugh Augustine’s custom public site. HUGHniversal supplies the published catalog, profile, shows, announcements, merchandise and mailing list. The Hugh app keeps its photography, navigation, saved collection and fan contact form.

## Publish and edit

1. Deploy the HUGHniversal public artist feed first. Open the artist’s **Website** editor, confirm its address, and make the site public.
2. In this repo’s `wrangler.json`, set `ARTIST_SLUG` to that exact address segment (default `hugh-augustine`). If the artist address changes, update this setting. Set `LABEL_ORIGIN` to the public label origin for media, release links, product checkout and booking. The `LABEL` service binding targets the `label-hq` Worker in the same Cloudflare account.
3. Deploy the `hugh-app` Worker with `npx wrangler deploy`. Wrangler stages the site through `node build.mjs`. For local development, start the backend Worker and run `npx wrangler dev` here with the matching local binding.
4. Edit the profile, links, store, shows and announcements in HUGHniversal. Use **Featured video** or **Proud to Pay support link** for a published video or hosted support page. Until a support URL is supplied, Proud to Pay shows its original preview. Support payments through an external provider require separate reconciliation.

Mailing-list signup on Connect and Updates writes through HUGHniversal’s artist-news signup flow. Tagged placements survive via `?utm_source=...`. The contact form forwards individual messages separately. Products open their exact listing on the label site, where existing checkout settings apply. Saved items stay on the fan’s device.

The frontend reads only the public feed and sends no fan browser cookies to the label. Hidden or unavailable sites show a retry state. The public artist feed requires no new database migration.

## Everything editable from HUGHniversal

All wording, the two home story photos, videos, social links, the support link, store and booking switches come from the artist's **Website** editor (Page and Custom site tabs). Blank fields fall back to the built-in text and photos in this repo. Connect messages and booking requests post to `/api/artist` (`form=message` / `form=booking`) and land in the portal Inbox; if the portal names a message email, a copy is also sent through FormSubmit.
