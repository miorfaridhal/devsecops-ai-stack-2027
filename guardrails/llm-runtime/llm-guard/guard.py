"""Input and output checks for an LLM app, built on LLM Guard 0.3.16.

Wrap your model call like this:

    guard = Guard()
    prompt, ok = guard.check_prompt(user_message)
    if not ok:
        return REFUSAL
    answer = call_your_model(SYSTEM_PROMPT, prompt)
    answer, ok = guard.check_answer(prompt, answer)
    return answer if ok else REFUSAL

The first Guard() downloads a few models from Hugging Face (prompt injection,
personal data, malicious URLs). After that it runs offline.
"""

import logging

from llm_guard import scan_output, scan_prompt
from llm_guard.input_scanners import (
    Anonymize,
    InvisibleText,
    PromptInjection,
    Secrets,
    TokenLimit,
)
from llm_guard.input_scanners.prompt_injection import MatchType
from llm_guard.output_scanners import BanSubstrings, Deanonymize, MaliciousURLs, Sensitive
from llm_guard.vault import Vault

log = logging.getLogger("llm-guard")

# Put this somewhere in your system prompt. If it ever shows up in an answer,
# the model has been talked into leaking its instructions. Make your own.
CANARY = "cnry-7f3a9c1e"

REFUSAL = "Sorry, I can't help with that one."


class Guard:
    def __init__(self, use_models: bool = True, max_tokens: int = 4096):
        """use_models=False keeps only the fast pattern checks, which is handy for
        tests or for a first rollout while you watch the logs."""
        self.vault = Vault()  # remembers what was masked so it can be put back

        self.input_scanners = [
            InvisibleText(),                  # hidden Unicode used to smuggle instructions
            Secrets(redact_mode="all"),       # keys and tokens pasted into the chat
        ]
        self.output_scanners = [
            BanSubstrings(substrings=[CANARY], match_type="str", redact=False),
        ]

        if use_models:
            self.input_scanners += [
                TokenLimit(limit=max_tokens),  # stops very long prompts that hide an attack
                PromptInjection(threshold=0.92, match_type=MatchType.FULL),
                Anonymize(self.vault),         # personal data never reaches the model
            ]
            self.output_scanners += [
                Deanonymize(self.vault),       # puts the customer's own details back
                Sensitive(redact=True),        # anyone else's personal data gets masked
                MaliciousURLs(threshold=0.75), # links to phishing or malware
            ]

    def check_prompt(self, prompt: str) -> tuple[str, bool]:
        clean, valid, scores = scan_prompt(self.input_scanners, prompt, fail_fast=True)
        failed = [name for name, ok in valid.items() if not ok]
        if failed:
            log.warning("prompt blocked by %s, scores %s", failed, scores)
        return clean, not failed

    def check_answer(self, prompt: str, answer: str) -> tuple[str, bool]:
        clean, valid, scores = scan_output(self.output_scanners, prompt, answer, fail_fast=True)
        failed = [name for name, ok in valid.items() if not ok]
        if failed:
            log.warning("answer blocked by %s, scores %s", failed, scores)
        return clean, not failed
