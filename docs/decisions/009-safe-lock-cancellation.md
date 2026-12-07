# ADR 009 — Bounded retry window and authenticated lock cancellation
Date: 2026-12-07 ICT
Status: OWNER APPROVED — recovery policy; exact protocol and feasibility pending.

## Decision
For a finalized source LOCK that has not minted a receipt, retry the original message during a bounded window. After the window, permit the original depositor to request cancellation. Refund backing to the original depositor only after authenticated destination evidence establishes that the lock never minted and can never mint in future. Timeout alone is not authorization to release. Retain Axelar as the sole approved messaging route; no additional bridge required for MVP. The timeout duration is not yet fixed (60 minutes was illustrative). The ordinary user-pays-gas proposal remains a delegated baseline, not an explicit owner approval of a fee policy.

## Design constraints
Use exact deployment domain and original lock nonce; record depositor, units and immutable intent on EVM. A candidate CANCEL/CANCEL_ACK protocol must make Stellar MINTED and CANCELLED mutually exclusive, including cancel-before-lock, duplicates, concurrent execution and archived state. The controller must persist the cancellation tombstone before acknowledging; an archived or unavailable record is not proof of non-mint. If mint wins, deny cancellation and preserve normal holder redemption, including after transfer or burn. A valid authenticated cancellation acknowledgment can authorize exactly one refund to the recorded depositor, not an arbitrary recipient. No admin bypass. Separate cancellation identities from ordinary redemption nonces. A failed refund transfer must be retryable without double effects. A delayed LOCK may never mint after cancellation. Do not extend cancellation to already burned redemption intents without a separate reviewed safe protocol.

## Limits and remaining design
The retry deadline permits requesting cancellation, not guaranteed refund completion. If messaging or destination execution is unavailable, cancellation can remain pending; do not promise a fixed refund SLA. Research exact wire, auth, fees in both directions, retry/ack liveness, who funds the acknowledgment, timeout/race semantics, storage/TTL, source refund accounting and UI. In causally aligned accounting add Q = cancelled unminted backing awaiting refund; L = S + M + R + C + Q; M -> Q on terminal cancellation, Q and L decrease on refund. No duplicate issue/release. Prove both race orders, late original message, wrong peer/domain/nonce, forged or duplicate ACK, archived state and no refund after any mint. G04/G06/G08/G12 and G03/G07 wire/deployment review remain open. Prior no-timeout-refund rules remain valid against unilateral refunds, not against this authenticated cancellation policy.

## Execution boundary
RESEARCH_AND_DESIGN_ONLY. No product code, deployment, signing or new transactions authorized. D01/D02/B06 remain open.
