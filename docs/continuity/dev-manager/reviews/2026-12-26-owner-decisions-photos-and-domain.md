# Nathan's decisions of 26 December 2026: photos stay in R2, the domain, and the photo rules

- **From:** Dev Manager 10 (`session_01Q789u3Thy92QpBas6FG4Te`), for App Manager 18. Nathan carries it.
- **Consultation ID:** none. This is owner input, and it uses no labels.
- **Read at:** `216bd748dfe012e5cdfa6507704868440ff0b6ca` of `claude/practical-maxwell-nw906f`. Every price and page below was read on 26 December 2026 on public pages. No account was opened and no provider was called.
- **Nothing here waits for Nathan.** The words of section 5 can go in with your next Markdown commit. Applied as given, they need no further read.

## 1. What he decided, word for word

1. **Photos stay in R2.** He asked: *"Let's consult right now if Cloudflare R2 is really the best photo storage solution for Glow, in terms of both scalability and cost"*, and *"because we have to also focus on delivery costs, throughput, etc"*. I recommended R2 on three terms: through Cloudflare's cache, with a second copy elsewhere, and with standard storage calls only. His answer: *"Keep R2 for photos"*.
2. **The domain.** I had told him that the cache needs Glow's own domain, which he had deferred. He said: *"We can also implement the domain as soon as we want to."* I told him that I would connect it when the real server and photo store first go up.
3. **The photo rules.** He said: *"Okay, so we need to try and figure out some other things. I don't know if these are in place, but we need limits to how many photos they can have. We need size limits, and we need something in place to prevent people from uploading AI doctored photos as well as nudity or anything inappropriate."* I proposed the limits and rules in section 3, with a live selfie at launch. His answer: *"Approve with selfie"*.

## 2. Why R2

**What each choice costs in a month,** at three numbers of active members:

| | 10,000 | 100,000 | 1,000,000 |
|---|---|---|---|
| Views | 30 million | 300 million | 3,000 million |
| Sent to phones | 4.5 TB | 45 TB | 450 TB |
| **R2, through a Worker and Cloudflare's cache** | $14 | $147 | $1,524 |
| R2, straight from the bucket | $10 | $130 | $1,367 |
| Railway's buckets | $2 | $21 | $210 |
| Tigris | $18 | $182 | $1,820 |
| Backblaze B2, sent by Bunny | $23 | $235 | $2,347 |
| Bunny, storage and sending | $24 to $46 | $239 to $464 | $2,390 to $4,640 |
| DigitalOcean Spaces | $37 | $435 | $4,442 |
| Amazon S3 with CloudFront, flat rate | $203 | $1,028 | $10,487 |
| Amazon S3 with CloudFront, by use | $324 | $3,915 | $25,643 |
| Cloudflare Images | $305 | $3,020 | $30,200 |
| Google Cloud Storage | $486 | $3,822 | $35,365 |

- **What it rests on.** From M07's list: four photos a member, 3 MB as uploaded and 0.5 MB as shown, two uploads a month and 3,000 photo views a month. Mine: 150 KB a view, 80% of views answered by the cache, and members in the US. None of it is a forecast. Free monthly amounts are taken off.
- **Sending decides the bill, not storage.** A member stores about 14 MB and looks at about 450 MB a month. R2 and Railway charge nothing for what is sent, so larger photos do not raise their bill. At 300 KB a view Bunny costs about twice as much, Amazon by use about 1.7 times, and Amazon's flat rate $2,278 at 100,000 members.
- **Accounts that stay but are not active** add storage. With five times as many stored as active, R2 costs $251 at 100,000. Deleting the original once a photo is approved takes away six sevenths of what is stored; how long it is kept is still A05's.
- **R2's storage price rises.** An account opened from 1 January 2027 pays $0.0185 a GB each month, and an older one from 15 March 2027 ([Cloudflare, 8 December 2026](https://developers.cloudflare.com/changelog/post/2026-12-08-r2-pricing-update/)). M07 read $0.015. The table has the new price. At 100,000 members it adds about $5 a month.

**How much it can carry.** A million active members would need about 1.4 Gbps on average, and about 7 Gbps at a peak of five times that. R2's standard limit is [100 Gbps for downloads](https://developers.cloudflare.com/r2/platform/limits/), and Cloudflare can raise it on request.

**Where R2 is weak, and what the terms do about it:**

- **It fails more often than its label says.** [Cloudflare's status page](https://www.cloudflarestatus.com/history) lists nine R2 incidents from 4 to 21 December 2026, all marked minor. Five were in North America: slow answers for 4 hours 18 minutes on 4 December, errors for 45 minutes on 5 December, slow downloads for 28 minutes on 7 December, errors for 15 minutes on 11 December, and failed uploads on 16 December. One of the nine was withdrawn as having no effect. On 7 August a small number of buckets were hit, and the last of their files came back on 9 August ([Cloudflare's updates, as Pulsetic keeps them](https://pulsetic.com/status/cloudflare/incidents/6284/)). Its [promise is 99.9% a month](https://www.cloudflare.com/r2-service-level-agreement/), and the remedy is a credit on the bill.
- **It is slow at the source.** In [one company's test](https://www.prisma.io/blog/evaluating-object-storage-providers-for-prisma-compute) of June 2026, from Frankfurt, a small read took about 85 ms on R2, 32 ms on Amazon S3 and 14 to 18 ms on Tigris.
- **The cache** answers most views from a place near the member, so it hides the second weakness and much of the first. **The second copy** is for the rest: about $3 a month at 100,000 members in Railway's buckets, for the photos as shown.

**Why not the cheapest.** Railway's buckets run on Tigris. They have [no public access](https://docs.railway.com/storage-buckets), and so no cache in front of them. (Neither they nor R2 make backups.) Sending photos through Glow's server on Railway instead costs $0.05 a GB, about $2,250 a month at 100,000 members. In [one customer's public test](https://station.railway.com/questions/railway-object-storage-signed-url-fetche-e5e245b4) of about May 2026, 30 of 100 downloads at the same moment failed, and all 100 worked on R2. Railway's staff kept the report and did not look further. That is one test, made through another company's service. For a second copy none of this matters.

**What the store's item has to know:**

- **The bucket stays private.** Connecting a domain to a bucket makes it, in Cloudflare's words, publicly accessible, with a rule as the only guard. That would cost less at scale ($69 at 100,000 members, $528 at a million), and SV2's D10 rules it out. A small Worker bound to the bucket keeps D10: $5 a month with 10 million requests, then $0.30 a million.
- **An upload is a `PUT` to a signed address.** R2 [takes no form upload](https://developers.cloudflare.com/r2/api/s3/presigned-urls/), so no form's policy can hold the size. PV04 shows whether a signed length does.
- **Glow can learn of an upload without Cloudflare's queue:** the server asks the store, with its own key, whether the object is there and how large it is. That call exists everywhere, so the third term holds.
- **The domain's DNS has to be at Cloudflare** for its cache to serve Glow's address.

## 3. The photo rules

| | In place at `216bd748` | At launch (approved) |
|---|---|---|
| Number | Four, as a setting (`media.policy`, `live_photos`); the contract's ceiling is 20 | One to six |
| Uploads a day | No limit: `request_upload` counts live photos alone | 20 |
| Size and kind | PNG only, 1 MiB, 2,048 pixels a side; ceilings in code (`MEDIA_TYPES`, `MEDIA_BYTES`, `MEDIA_PIXELS`) | Up to 20 MB, as JPEG, HEIC or PNG; the app shrinks it to about 1 MB before it is sent; 640 pixels on the short side at least |
| Nudity and the like | A port and a switch, seeded off (`media.photo_check`); no service | An automatic check before anyone sees the photo. Refused: nudity, underwear, sexual poses, violence, weapons, drugs, hate symbols, contact details. Swimwear is fine |
| Pictures made or changed by AI | Nothing | Pictures made by AI, and face swaps, are refused |
| A live selfie | Nothing. SV2's place for identity verification is kept and unused | A short live video, compared with the photos; no ID; written consent |

**What services do, and cost:**

- **OpenAI's moderation** is [free, for images of up to 20 MB](https://platform.openai.com/docs/guides/moderation). For images it covers sexual content, violence and self-harm, and not drugs, hate symbols or contact details.
- **Azure's check** costs $0.75 for 1,000 images, with 5,000 a month free (M07's reading).
- **Sightengine** covers the whole list. It costs [$29 a month for 10,000 operations, then $0.002 each](https://sightengine.com/pricing). Nudity takes one operation; [AI-made pictures](https://sightengine.com/docs/ai-generated-image-detection) and [face swaps](https://sightengine.com/docs/deepfake-detection) take five each. So the AI check costs about 2 cents a photo: about $400 a month at 10,000 members and $4,000 at 100,000, with two new photos a member a month. I told him the first figure.
- **A live selfie** costs [$0.015 a check at Amazon](https://aws.amazon.com/rekognition/pricing/), and $0.001 for each photo compared: about 2 cents a member, once. OD-76 plans no AWS use, so this is a price and not a proposal.

**No detector settles "doctored".** NewsGuard [tested five of them](https://www.newsguardtech.com/?p=33448) in April and May 2026, on 15 real photos, 15 heavily altered ones and some lightly touched up:

| Detector | Real photos called AI | Heavily altered ones found | Light touch-ups called AI |
|---|---|---|---|
| Sightengine | 0 of 15 | 5 of 15 | 27% |
| Hive | 0 of 15 | 9 of 15, or 73%: the page gives both | 27% |
| ZeroGPT | 3 of 15 | 14 of 15 | 80% |
| ScamAI | 6 of 15 | 12 of 15 | 93% |
| AI or Not | 1 of 15 | 15 of 15 | 87% |

- **So only a sure hit is refused.** One maker told NewsGuard that shrinking a picture can by itself make a real one look false. So the check should see the best copy that Glow has.
- **The live selfie is the stronger guard against somebody else's face.** It does not show that a person's own photo was made slimmer or smoother.
- **What other apps do.** By [a guide that cites their pages](https://datingfile.com/guides/dating-app-face-checks/), Tinder, Hinge and Bumble now ask US members for a live selfie. In October 2025 Tinder [announced it for new US members, state by state](https://techcrunch.com/2025/10/22/tinder-will-require-new-users-in-the-us-to-verify-their-identity-with-a-selfie/).

**Where each part goes.** AC2 changes nothing for it but words (DM-130, BQ6 and BQ9). The number and the sizes go with the photo processor, in stage 2. The check goes to P07.1. The live selfie needs an item of its own, in stage 3. PF01's next revision adds it; no revision is needed now.

## 4. What I could not confirm

- **A long R2 failure in July 2026.** One blog, of a company that sells self-hosting, gives 17 hours on 20 and 21 July. I found no copy of Cloudflare's own updates for it, so I did not tell Nathan.
- **A customer's loss in August.** Two articles say that one customer reported 67 GB missing after the August incident. Cloudflare's updates say that everything was restored. Its forum refused my reading, so I do not know how it ended.
- **Bumble's and Hinge's own help pages** refused my reading too. What I say of those apps rests on the guide.
- **Sightengine's operations** come from the sample answers in its documentation.

## 5. The words

Each old passage occurs once in its file at `216bd748`. OD-111 to OD-113 are the next free numbers there. If another row takes one first, move all three on, here and in DM-130's words.

### The owner-direction register, `docs/continuity/owner-directions.md`

**Words 1, three new last rows, after OD-110.** Replace `<commit>` with the commit that the relay message names.

> ```
> | OD-111 | 26 Dec 2026 | In Dev Manager 10's session (recorded word for word in `docs/continuity/dev-manager/reviews/2026-12-26-owner-decisions-photos-and-domain.md`, `<commit>`): *"Let's consult right now if Cloudflare R2 is really the best photo storage solution for Glow, in terms of both scalability and cost"*, then *"because we have to also focus on delivery costs, throughput, etc"*. To its answer, which recommended R2 on three terms: *"Keep R2 for photos"* | In force; **it confirms OD-62.** Photos stay in private Cloudflare R2 storage, on three terms. Before real members use it, photos are served through Cloudflare's cache by short-lived links, and not straight from the bucket. A second copy of each approved photo is kept with another provider. The code uses only the storage calls that every such provider understands, so that Glow can move without a rewrite. Nothing is opened or paid now (OD-77): the account is first needed in stage 2, and its line goes to him then (OD-50) | `docs/continuity/dev-manager/reviews/2026-12-26-owner-decisions-photos-and-domain.md`; the photo processor's entry in `docs/planning/carried-to-later-items.md` |
> | OD-112 | 26 Dec 2026 | In the same session, after the Dev Manager wrote that R2's cache needs Glow's own domain, which he had deferred: *"We can also implement the domain as soon as we want to."* | In force; **it ends OD-77's deferral of the domain,** and of nothing else there. The Dev Manager's reading, which it told him: the domain is connected when the real server and photo store first go up (stage 2), and nothing is bought or changed before that. Which domain it is stays his to say | `docs/continuity/dev-manager/reviews/2026-12-26-owner-decisions-photos-and-domain.md`; `docs/planning/carried-to-later-items.md`, "Carried to P07" |
> | OD-113 | 26 Dec 2026 | In the same session: *"Okay, so we need to try and figure out some other things. I don't know if these are in place, but we need limits to how many photos they can have. We need size limits, and we need something in place to prevent people from uploading AI doctored photos as well as nudity or anything inappropriate."* To the Dev Manager's proposal, with a live selfie check at launch: *"Approve with selfie"* | In force, for launch; the prototype does not wait for it. **Number:** one to six photos, and at most 20 uploads a day. **Size:** any normal phone photo of up to 20 MB (JPEG, HEIC or PNG), which the app shrinks to about 1 MB before it sends it; under 640 pixels on the short side is refused. **An automatic check before anyone sees a photo** refuses nudity, underwear, sexual poses, violence, weapons, drugs, hate symbols and contact details; swimwear is fine. **Pictures made by AI, and face swaps, are refused.** **A live selfie:** a short video of the person, compared with their photos, with no ID and with their written consent. He was told that no detector reliably catches doctored photos, that some small edits will get through, and what each check costs. It gives the media limits of the third A05 message and keeps OD-75's check on at launch. It adds to OD-68, whose "no selfie-to-ID match" stands. Each service is chosen with the Dev Manager first, and its cost goes to him (OD-50) | `docs/continuity/dev-manager/reviews/2026-12-26-owner-decisions-photos-and-domain.md`; `docs/planning/carried-to-later-items.md`, "Routed by M09" |
> ```

**Words 2, the list of directions given in the Dev Manager's session:**

> ```
> OD-101, OD-105, OD-107 and OD-110; DM-25 4.2
> ```
> ```
> OD-101, OD-105, OD-107 and OD-110 to OD-113; DM-25 4.2
> ```

**Words 3, OD-62's row:**

> ```
> In force. Of PF01 §4's two ("Cloudflare Images/private R2 as appropriate"), photos use private R2.
> ```
> ```
> In force, **confirmed by OD-111** on three terms. Of PF01 §4's two ("Cloudflare Images/private R2 as appropriate"), photos use private R2.
> ```

**Words 4, OD-68's row:**

> ```
> In force, **partly superseded by OD-75** (the automated photo check on at launch, D-03 (a)).
> ```
> ```
> In force, **partly superseded by OD-75** (the automated photo check on at launch, D-03 (a)). **OD-113 adds a live selfie at launch,** compared with the member's photos and with no ID.
> ```

**Words 5, OD-77's row:**

> ```
> In force. **No cost is incurred now:**
> ```
> ```
> In force; **OD-112 ends the domain's deferral.** **No cost is incurred now:**
> ```

### The carried-items file, `docs/planning/carried-to-later-items.md`

**Words 6, the photo processor's entry:**

> ```
> **What it needs from Nathan** (he asked on 26 December 2026), at stage 2 and not before: his approval of the line (OD-50; $0 within the free amounts M07 read);
> ```
> ```
> **Nathan's terms for the store** (OD-111; [the Dev Manager's note](../continuity/dev-manager/reviews/2026-12-26-owner-decisions-photos-and-domain.md), with the prices and the evidence): photos go through Cloudflare's cache by short-lived links; a second copy of each approved photo is kept with another provider; and the code uses only the common storage calls. A small Worker of Glow's, bound to the private bucket, checks the link and answers from the cache. The domain is not connected to the bucket itself, which Cloudflare calls making it public and SV2's D10 rules out. A removed photo leaves the cache and the second copy before it counts as removed. **His limits** (OD-113): one to six photos, 20 uploads a day, up to 20 MB as JPEG, HEIC or PNG, 640 pixels on the short side at least, and shrunk by the app before it is sent. The number is a setting; the types and the bytes are ceilings in code; and the server has no limit on uploads a day yet (`request_upload` counts live photos alone). R2 takes no form upload, so no policy of a form can hold the size: PV04 shows whether a signed length does, and if not the upload goes through the Worker. **What it needs from Nathan** (he asked on 26 December 2026), at stage 2 and not before: his approval of the line (OD-50; $0 within the free amounts M07 read; for an account opened from 1 January 2027, storage above them costs $0.0185 a GB each month, where M07 read $0.015);
> ```

**Words 7, P07.1's entry:**

> ```
> - **P07.1:** D-08, CSAM detection and the reporting route, with D-03's check (OD-75);
> ```
> ```
> - **P07.1:** D-08, CSAM detection and the reporting route, with D-03's check (OD-75). **What the check refuses is Nathan's** (OD-113): nudity, underwear, sexual poses, violence, weapons, drugs, hate symbols and contact details, with swimwear allowed; and pictures made by AI, and face swaps. [The Dev Manager's note](../continuity/dev-manager/reviews/2026-12-26-owner-decisions-photos-and-domain.md) has the services' prices and an audit of the detectors: those that accused no real photo missed many altered ones, so only a sure hit is refused. The match with known abuse images comes first, since such an image goes to no general check. The item adds a reason for a rejected photo to the contract, which has none, and says what a member can do when a real photo is refused;
> ```

**Words 8, a new entry, for the live selfie:**

> ```
> - **P09:** H-05,
> ```
> ```
> - **The live selfie at launch** (OD-113): an item of its own in stage 3, beside P07.1. PF01's next revision adds it to the order. It compares a short live video of the person with their photos, with no ID. It starts from A05-V's record, which compared four companies for the match to an ID that OD-68 set aside. Its brief says: the company, chosen with the Dev Manager first, and its cost for Nathan (about 2 cents a member by one public price, [the Dev Manager's note](../continuity/dev-manager/reviews/2026-12-26-owner-decisions-photos-and-domain.md)); the written consent and the deletion of face data that UST-51 to UST-53 ask for; whether it takes the place that SV2 kept for identity verification (`requirements.py`; the contract's closed list still names it); what happens to a member who is there before it starts, to one who fails it, and to a photo that is added later; and the brand's screen for it.
> - **P09:** H-05,
> ```

**Words 9, the domain, in "Carried to P07":**

> ```
> P07.3's brief says which domain the public site uses, as Nathan decides; under OD-77 nothing is bought now.
> ```
> ```
> P07.3's brief says which domain the public site uses, as Nathan decides. **Since 26 December 2026 the domain can come as soon as it is wanted** (OD-112). The first item that needs it is the photo store's, in stage 2: Cloudflare's cache needs the domain's DNS at Cloudflare. Before anything of a domain changes, that item establishes what else answers on it; nothing of HDE's is touched (D08).
> ```

## 6. What I read and ran

- **The repository** at `216bd748`: OD-50, OD-61, OD-62, OD-68, OD-75 to OD-78 and OD-85; SV2's D10; M07's record, lines 8 and 9 and its totals; the media modules of `glow_domain` and `glow_profiles`; the contract's media definitions; the matrix's rows on photos, child safety and face data; and the media provider mapping.
- **Public pages** as linked above, read directly. Amazon's prices for storage and sending are from its published price lists of 14 and 18 December 2026.
- **A small calculation** of my own for the table. It is not in the repository.
- **The words** were applied to copies by script, together with DM-130's: each old passage was found once, and the new ones do not collide.
- **Nothing was called:** no provider's service, account, database, Railway or HDE. No secret was read.

Status: complete
