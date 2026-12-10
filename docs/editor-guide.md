# Editing the UDD-SAGE website

Sign in at `/admin/login` with your provisioned administrator account.

## First-time content

1. Open **Organization & contact** and enter approved introduction, background, mission, vision, objectives and contacts. The supplied logo is used automatically; a library image can replace it.
2. Create an **Academic term** for the semester (school year plus 1st or 2nd semester; two terms per school year) and designate it current.
3. Add people under **Members**, upload their photos and publish their profiles.
4. Under **Scholar renewals**, add every scholar whose scholarship was renewed for the term. Only renewed scholars appear as current members and can be assigned offices or committee seats; a scholar who is not renewed is terminated from the organization for that term and moves to the member archive.
5. Assign the eight **Core officers** for that term.
6. Under **Committees**, assign one co-head (shown on the site as Assistant Head) and any members. The corresponding VP automatically appears as the head. A head cannot also be that committee's co-head.

Vacant positions stay visible as vacant. Changing the current term preserves historical assignments. A member with historical references cannot be deleted; use archived status instead.

The homepage shows a card for the current term's President and Executive Vice President. To feature a statement from either of them, enter it in their member profile's **Personal Message** field exactly as they gave it, in their own words. It holds up to 300 characters, and line breaks are kept. Leave the field blank to show their title, name and short profile instead. Like the rest of a profile, the message is public once the profile is published or archived, even where the homepage does not show it.

## Publishing

Use **News & announcements**, **Examinations**, **Results** or **Activities & events**. Create the record, use a lowercase hyphenated slug, and save as draft. Preview the saved version in the editor. After checking the information, set visibility to published and save.

- **Draft:** only administrators can read it.
- **Published:** publicly readable and eligible for current listings.
- **Archived:** still publicly readable in archive views; omitted from current homepage sections.

Changing a published record updates the public page immediately after save. There is no revision history. The slug becomes fixed after first publication so existing links remain valid. Save conflicts prevent silent overwriting when another administrator has updated the same record; copy your changes, reload the latest version, then apply them again.

Markdown supports headings, lists, emphasis and links. Raw HTML is disabled. Do not paste scripts or embedded widgets.

## Files

Upload images or PDFs in **Media library**. Give images a meaningful description. After upload, select **Refresh available files** in the content editor; this updates file options without resetting your form or attachment changes. Results require an associated publicly visible examination and at least one ready PDF before publication. Gallery attachments appear in their configured order; use the up arrow to reorder.

Images: JPEG/PNG/WebP, maximum 5 MB. Documents: PDF, maximum 20 MB. Files remain private until attached to public content. Pending uploads can be deleted and retried. Detach a file from all content before deleting it.

Enter examination/event times in Manila time. Examinations themselves take place outside the website. Set cancellation explicitly if an examination is cancelled.

## Contact and links

Enter primary social page as a complete HTTPS URL. For additional social links and homepage quick links, use one `Label | https://example.com` entry per line. The contact page provides direct contact links rather than collecting messages.
