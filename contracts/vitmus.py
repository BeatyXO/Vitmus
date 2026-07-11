# v0.2.20
# { "Depends": "py-genlayer:1jb45aa8ynh2a9c9xn3b7qqh8sm5q93hwfp7jqmwsfhh8jpz09h6" }

from genlayer import *

import json
import typing


class VitmusProtocol(gl.Contract):
    """
    Vitmus Protocol — Decentralized Truth Verification and Claim Consensus.

    The Intelligent Contract is the canonical source of truth:
      * Claim Registry            (verification cases)
      * Public Evidence Registry  (public URLs + hashes only, no uploads)
      * AI Verification Consensus (non-deterministic evaluation resolved by
        GenLayer's comparative equivalence principle)

    Records are stored as JSON strings inside TreeMaps, following the
    recommended GenLayer storage pattern. All views return JSON strings.
    """

    claim_counter: u256
    evidence_counter: u256

    claims: TreeMap[str, str]              # claim_id -> claim record JSON
    evidence: TreeMap[str, str]            # evidence_id -> evidence record JSON
    claim_evidence_index: TreeMap[str, str]  # claim_id -> "evid|evid|..."
    verifications: TreeMap[str, str]       # f"{claim_id}::{round}" -> verification JSON

    def __init__(self):
        self.claim_counter = u256(0)
        self.evidence_counter = u256(0)
        self.claims = TreeMap()
        self.evidence = TreeMap()
        self.claim_evidence_index = TreeMap()
        self.verifications = TreeMap()

    # ------------------------------------------------------------------
    # Internal helpers
    # ------------------------------------------------------------------

    def _sender(self) -> str:
        return gl.message.sender_address.as_hex.lower()

    def _json(self, value: typing.Any) -> str:
        return json.dumps(value, sort_keys=True)

    def _load(self, raw: str) -> typing.Any:
        if raw is None or raw == "":
            return {}
        return json.loads(raw)

    def _require_non_empty(self, value: str, field_name: str) -> None:
        if value is None or len(value.strip()) == 0:
            raise gl.vm.UserError(field_name + " is required")

    def _require_claim(self, claim_id: str) -> typing.Any:
        raw = self.claims.get(claim_id, "")
        if raw == "":
            raise gl.vm.UserError("Claim does not exist")
        return self._load(raw)

    def _limit(self, value: typing.Any, max_len: int) -> str:
        text = str(value)
        if len(text) > max_len:
            return text[:max_len]
        return text

    def _bounded_score(self, value: typing.Any, fallback: int) -> int:
        try:
            score = int(value)
        except Exception:
            score = fallback
        if score < 0:
            return 0
        if score > 100:
            return 100
        return score

    def _list_of_strings(self, value: typing.Any, max_items: int, max_len: int) -> typing.List[str]:
        result: typing.List[str] = []
        if isinstance(value, list):
            for item in value:
                if len(result) >= max_items:
                    break
                result.append(self._limit(item, max_len))
        elif value is not None and len(str(value).strip()) > 0:
            result.append(self._limit(value, max_len))
        return result

    def _normalise_status(self, value: typing.Any) -> str:
        status = str(value).strip()
        allowed = [
            "Verified",
            "Partially Verified",
            "Unverified",
            "Contradicted",
            "Insufficient Evidence",
        ]
        for item in allowed:
            if status.lower() == item.lower():
                return item
        return "Insufficient Evidence"

    def _normalise_level(self, value: typing.Any, allowed: typing.List[str], fallback: str) -> str:
        level = str(value).strip()
        for item in allowed:
            if level.lower() == item.lower():
                return item
        return fallback

    # ------------------------------------------------------------------
    # Step 1: Create Verification Case
    # ------------------------------------------------------------------

    @gl.public.write
    def create_claim(
        self,
        title: str,
        organization: str,
        category: str,
        announcement: str,
        description: str,
        claimed_date: str,
        evidence_summary: str,
    ) -> str:
        self._require_non_empty(title, "Claim title")
        self._require_non_empty(organization, "Organization name")
        self._require_non_empty(announcement, "Public announcement")

        self.claim_counter = self.claim_counter + u256(1)
        claim_id = str(self.claim_counter)

        record = {
            "id": int(claim_id),
            "title": self._limit(title, 200),
            "organization": self._limit(organization, 160),
            "category": self._limit(category, 60),
            "announcement": self._limit(announcement, 1600),
            "description": self._limit(description, 2000),
            "claimed_date": self._limit(claimed_date, 40),
            "evidence_summary": self._limit(evidence_summary, 800),
            "owner": self._sender(),
            "status": "Pending Evidence",
            "evidence_count": 0,
            "verification_rounds": 0,
        }
        self.claims[claim_id] = self._json(record)
        return claim_id

    # ------------------------------------------------------------------
    # Step 2: Submit Evidence (public URLs only — no file uploads)
    # ------------------------------------------------------------------

    @gl.public.write
    def submit_evidence(
        self,
        claim_id: u256,
        title: str,
        evidence_type: str,
        url: str,
        evidence_hash: str,
        source: str,
        credibility_notes: str,
    ) -> str:
        cid = str(claim_id)
        claim = self._require_claim(cid)
        self._require_non_empty(title, "Evidence title")
        if not (url.startswith("http://") or url.startswith("https://")):
            raise gl.vm.UserError("Evidence must be a public URL")

        self.evidence_counter = self.evidence_counter + u256(1)
        evidence_id = str(self.evidence_counter)

        record = {
            "id": int(evidence_id),
            "claim_id": int(cid),
            "title": self._limit(title, 200),
            "evidence_type": self._limit(evidence_type, 40),
            "url": self._limit(url, 500),
            "evidence_hash": self._limit(evidence_hash, 80),
            "source": self._limit(source, 160),
            "credibility_notes": self._limit(credibility_notes, 800),
            "submitter": self._sender(),
        }
        self.evidence[evidence_id] = self._json(record)

        existing = self.claim_evidence_index.get(cid, "")
        if existing == "":
            self.claim_evidence_index[cid] = evidence_id
        else:
            self.claim_evidence_index[cid] = existing + "|" + evidence_id

        claim["evidence_count"] = int(claim.get("evidence_count", 0)) + 1
        if claim.get("status", "") == "Pending Evidence":
            claim["status"] = "Awaiting Verification"
        self.claims[cid] = self._json(claim)
        return evidence_id

    # ------------------------------------------------------------------
    # Steps 3–5: AI Verification, Non-Deterministic Evaluation, Consensus
    # ------------------------------------------------------------------

    # Cap on how many evidence URLs get fetched per verification round —
    # bounds leader/validator gas and wall-clock work.
    _MAX_FETCHED_EVIDENCE = 5
    _FETCHED_CONTENT_LIMIT = 1500

    def _fetch_evidence_content(self, url: str) -> str:
        try:
            page_text = gl.nondet.web.render(url, mode="text")
            text = str(page_text).strip()
            if len(text) == 0:
                return "[fetched page was empty]"
            return self._limit(text, self._FETCHED_CONTENT_LIMIT)
        except Exception:
            return "[could not fetch this URL — treat as unverifiable]"

    @gl.public.write
    def request_verification(self, claim_id: u256) -> str:
        cid = str(claim_id)
        claim = self._require_claim(cid)
        if int(claim.get("evidence_count", 0)) == 0:
            raise gl.vm.UserError("Submit at least one piece of evidence first")

        evidence_records: typing.List[typing.Any] = []
        index = self.claim_evidence_index.get(cid, "")
        if index != "":
            for eid in index.split("|"):
                raw = self.evidence.get(eid, "")
                if raw == "":
                    continue
                evidence_records.append(self._load(raw))

        def build_context() -> str:
            evidence_lines: typing.List[str] = []
            fetched_count = 0
            for ev in evidence_records:
                url = str(ev.get("url", ""))
                if fetched_count < self._MAX_FETCHED_EVIDENCE:
                    fetched_content = self._fetch_evidence_content(url)
                    fetched_count += 1
                else:
                    fetched_content = "[not fetched — evidence cap reached]"
                evidence_lines.append(
                    "- ["
                    + str(ev.get("evidence_type", ""))
                    + "] "
                    + str(ev.get("title", ""))
                    + " | URL: " + url
                    + " | Source: " + str(ev.get("source", ""))
                    + " | Submitter notes: " + str(ev.get("credibility_notes", ""))
                    + "\n  Fetched page content: " + fetched_content
                )
            evidence_block = "\n".join(evidence_lines)

            return (
                "CLAIM\n"
                + "Title: " + str(claim.get("title", "")) + "\n"
                + "Organization: " + str(claim.get("organization", "")) + "\n"
                + "Category: " + str(claim.get("category", "")) + "\n"
                + "Announcement: " + str(claim.get("announcement", "")) + "\n"
                + "Description: " + str(claim.get("description", "")) + "\n"
                + "Claimed date: " + str(claim.get("claimed_date", "")) + "\n"
                + "Submitter evidence summary: " + str(claim.get("evidence_summary", "")) + "\n\n"
                + "EVIDENCE (public URLs, with actual fetched page content — "
                + "trust the fetched content over the submitter's notes when "
                + "they disagree)\n"
                + evidence_block
            )

        # Non-comparative consensus: the leader produces the credibility
        # report; validators only judge whether it is a reasonable assessment
        # of the claim given the evidence. build_context() runs independently
        # on the leader and every validator, each fetching the evidence URLs
        # themselves, so the report is checked against real page content
        # rather than the submitter's self-reported notes.
        consensus_raw = gl.eq_principle.prompt_non_comparative(
            build_context,
            task=(
                "You are a decentralized truth-verification analyst for the Vitmus "
                "Protocol. Evaluate the public claim in the input strictly against "
                "the listed publicly available evidence. Each evidence item includes "
                "the submitter's notes AND the actual fetched page content — the "
                "fetched content is ground truth; if the submitter's notes describe "
                "something the fetched content does not support or contradicts, treat "
                "that evidence as unreliable or contradicting rather than trusting the "
                "notes. If a page could not be fetched, treat that item as unverifiable "
                "and weigh it accordingly. Do not assume facts not in evidence. Assess "
                "evidence authenticity, source credibility, claim consistency, "
                "contradictions, supporting evidence, missing evidence, and public "
                "availability. Return ONLY valid JSON — no markdown "
                "fences, no explanation outside the JSON.\n\n"
                "Return exactly this structure:\n"
                '{"verification_status":"Partially Verified","credibility_score":80,'
                '"evidence_strength":"High","source_reliability":"Medium-High",'
                '"contradiction_level":"Low","confidence_score":85,'
                '"reasoning":"Max 3 sentences.",'
                '"supporting_evidence":["point"],"missing_evidence":["point"],'
                '"recommendations":"Short follow-up recommendation."}\n\n'
                "verification_status options: Verified, Partially Verified, "
                "Unverified, Contradicted, Insufficient Evidence\n"
                "evidence_strength options: High, Medium, Low\n"
                "source_reliability options: High, Medium-High, Medium, Low\n"
                "contradiction_level options: None, Low, Medium, High\n"
                "credibility_score and confidence_score are integers 0-100."
            ),
            criteria=(
                "The response must be valid JSON with the required fields.\n"
                "verification_status must be exactly one of: Verified, Partially "
                "Verified, Unverified, Contradicted, Insufficient Evidence.\n"
                "Verified is only valid if the evidence strongly and directly "
                "supports the claim.\n"
                "Contradicted is only valid if the evidence conflicts with the claim.\n"
                "The assessment must be grounded in the fetched page content, not "
                "just the submitter's notes — if notes and fetched content disagree, "
                "the fetched content must win.\n"
                "The status, scores, and reasoning must be a reasonable, defensible "
                "assessment of the claim given only the listed evidence. Minor "
                "differences of judgment are acceptable."
            ),
        )
        cleaned = str(consensus_raw).replace("```json", "").replace("```", "").strip()
        report = json.loads(cleaned)

        round_no = int(claim.get("verification_rounds", 0)) + 1
        status = self._normalise_status(report.get("verification_status", ""))

        verification = {
            "claim_id": int(cid),
            "round": round_no,
            "verification_status": status,
            "credibility_score": self._bounded_score(report.get("credibility_score", 0), 0),
            "evidence_strength": self._normalise_level(
                report.get("evidence_strength", ""), ["High", "Medium", "Low"], "Low"
            ),
            "source_reliability": self._normalise_level(
                report.get("source_reliability", ""),
                ["High", "Medium-High", "Medium", "Low"],
                "Low",
            ),
            "contradiction_level": self._normalise_level(
                report.get("contradiction_level", ""),
                ["None", "Low", "Medium", "High"],
                "None",
            ),
            "confidence_score": self._bounded_score(report.get("confidence_score", 0), 0),
            "reasoning": self._limit(report.get("reasoning", ""), 1200),
            "supporting_evidence": self._list_of_strings(report.get("supporting_evidence", []), 12, 300),
            "missing_evidence": self._list_of_strings(report.get("missing_evidence", []), 12, 300),
            "recommendations": self._limit(report.get("recommendations", ""), 800),
        }

        self.verifications[cid + "::" + str(round_no)] = self._json(verification)
        claim["verification_rounds"] = round_no
        claim["status"] = status
        self.claims[cid] = self._json(claim)
        return self._json(verification)

    # ------------------------------------------------------------------
    # Views — all return JSON strings
    # ------------------------------------------------------------------

    @gl.public.view
    def get_claim_count(self) -> str:
        return str(self.claim_counter)

    @gl.public.view
    def get_evidence_count(self) -> str:
        return str(self.evidence_counter)

    @gl.public.view
    def get_claim(self, claim_id: u256) -> str:
        return self._json(self._require_claim(str(claim_id)))

    @gl.public.view
    def get_all_claims(self) -> str:
        result: typing.List[typing.Any] = []
        total = int(self.claim_counter)
        for i in range(1, total + 1):
            raw = self.claims.get(str(i), "")
            if raw != "":
                result.append(self._load(raw))
        return self._json(result)

    @gl.public.view
    def get_claim_evidence(self, claim_id: u256) -> str:
        result: typing.List[typing.Any] = []
        index = self.claim_evidence_index.get(str(claim_id), "")
        if index != "":
            for eid in index.split("|"):
                raw = self.evidence.get(eid, "")
                if raw != "":
                    result.append(self._load(raw))
        return self._json(result)

    @gl.public.view
    def get_all_evidence(self) -> str:
        result: typing.List[typing.Any] = []
        total = int(self.evidence_counter)
        for i in range(1, total + 1):
            raw = self.evidence.get(str(i), "")
            if raw != "":
                result.append(self._load(raw))
        return self._json(result)

    @gl.public.view
    def get_verification(self, claim_id: u256) -> str:
        cid = str(claim_id)
        raw_claim = self.claims.get(cid, "")
        if raw_claim == "":
            return self._json({})
        claim = self._load(raw_claim)
        rounds = int(claim.get("verification_rounds", 0))
        if rounds == 0:
            return self._json({})
        return self.verifications.get(cid + "::" + str(rounds), self._json({}))

    @gl.public.view
    def get_verification_history(self, claim_id: u256) -> str:
        cid = str(claim_id)
        result: typing.List[typing.Any] = []
        raw_claim = self.claims.get(cid, "")
        if raw_claim != "":
            claim = self._load(raw_claim)
            rounds = int(claim.get("verification_rounds", 0))
            for r in range(1, rounds + 1):
                raw = self.verifications.get(cid + "::" + str(r), "")
                if raw != "":
                    result.append(self._load(raw))
        return self._json(result)

    @gl.public.view
    def get_stats(self) -> str:
        total = int(self.claim_counter)
        verified = 0
        partially = 0
        unverified = 0
        contradicted = 0
        pending = 0
        score_sum = 0
        score_n = 0
        for i in range(1, total + 1):
            raw = self.claims.get(str(i), "")
            if raw == "":
                continue
            claim = self._load(raw)
            status = claim.get("status", "")
            if status == "Verified":
                verified += 1
            elif status == "Partially Verified":
                partially += 1
            elif status in ["Unverified", "Insufficient Evidence"]:
                unverified += 1
            elif status == "Contradicted":
                contradicted += 1
            else:
                pending += 1
            rounds = int(claim.get("verification_rounds", 0))
            if rounds > 0:
                raw_v = self.verifications.get(str(i) + "::" + str(rounds), "")
                if raw_v != "":
                    v = self._load(raw_v)
                    score_sum += int(v.get("credibility_score", 0))
                    score_n += 1
        average = 0
        if score_n > 0:
            average = score_sum // score_n
        return self._json(
            {
                "total_claims": total,
                "total_evidence": int(self.evidence_counter),
                "verified": verified,
                "partially_verified": partially,
                "unverified": unverified,
                "contradicted": contradicted,
                "pending": pending,
                "average_credibility": average,
            }
        )
