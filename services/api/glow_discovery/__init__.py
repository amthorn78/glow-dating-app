"""SV3 Stage A, eligibility and discovery: who may see whom, on SV1's actor and SV2's profile (the
SV3 brief, revision 2, D1 to D8, D13 for Stage A's parts, D15 to D19; DM-60).

- ``policy``: what the selection reads (the settings, under their pointers' locks in name order,
  D19), the batch's policy version (Q3), the accepted age states (D3), and the bounds (D7);
- ``keys``: the cursor's binding to the viewer (D7), the keyed order of recommendations within
  one fit (SV3-P's D5) and, since AC3-A, broader discovery's own keyed order for the day (AC3's
  D2); the selection's own random draw has no key (D6; DM-61 K2);
- ``predicates``: the eligibility predicates of D3 to D5 and D7's consumption, as SQL, each for the
  viewer and for the candidate, the one source of every statement below;
- ``eligibility``: the trusted adapter behind ``glow_domain.trusted_eligibility``'s
  ``TrustedEligibilityService`` (D2): both members' authoritative rows, in one statement;
- ``pages``: recommendations first, then broader (D6), bounded batches and cursors (D7), with the
  compatibility port's fixture adapter only where the proof's settings select it. Since AC3-A
  (AC3's D2 and D3) recommendations keep as many of the people drawn as ``discovery.recommended``
  says, broader discovery holds the others, and each card names its pair's ten bands, asked for
  after the page's transaction but on the first page of recommendations;
- ``contract``, ``views`` and ``urls``: the page route, through SV1's actor, answering the card's
  additive DTOs (D13), since AC3-A the card in one piece (``PersonCardPage``);
- ``person`` and ``person_views`` (AC3-A; AC3's D2): a matched person's page, the same card for
  the other member of a match, once chat's read rule has found the conversation open
  (``glow_chat.route_reads.authorize_open``). Chat imports nothing of this package.

Sealed until P11 (PF01 section 8; D15): this package runs only under ``proofs/postgres-ordering``'s
discovery settings, on a disposable PostgreSQL. The served runtime (``glow_api``'s settings, URL
configuration and WSGI application) imports none of it and selects no compatibility provider
(``tests/test_discovery_sealed_runtime.py``). There is no provider, deployed URL, real member, HDE
call or stored credential. Stage B adds like, pass, the match, unmatch and block.
"""
