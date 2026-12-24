# Runtime guardrails for LLM apps

The other guardrails in this repo work before release. These ones sit around your model in production. They check what users send in and what the model sends back, on every message. In the [stack](https://miorfaridhal.github.io/devsecops-ai-stack-2027/) this is the AI layer's runtime control: red-team before release with [`ai-redteam/`](../ai-redteam/), then guard the live traffic with these.

There are two versions. Pick one, not both:

| Folder | What it is | I'd pick it when |
|---|---|---|
| [`nemo-guardrails/`](nemo-guardrails/) | A [NeMo Guardrails](https://github.com/NVIDIA/NeMo-Guardrails) config: seven rails on input, retrieved documents and output, plus two judge prompts you can edit | You want the checks in config rather than code, you use RAG, or you'd like an LLM judge reading every message. This is the one I'd start with |
| [`llm-guard/`](llm-guard/) | A small Python wrapper around [LLM Guard](https://github.com/protectai/llm-guard) scanners | You'd rather call two functions from your own code and keep it all in Python, with no second LLM call |

Both come with a test file that runs with no API key and no network, so you can check they still work after you change them.

If your agent uses tools, add the third piece, [`nemo-guardrails/tool-results/`](nemo-guardrails/tool-results/), whichever of the two you pick. It's explained [below](#checking-what-tools-hand-back).

## What they catch

| Risk | OWASP LLM Top 10 (2025) | NeMo config | LLM Guard wrapper |
|---|---|---|---|
| Jailbreaks and prompt injection | LLM01 | The input judge | A prompt-injection model |
| Hidden instructions in invisible Unicode | LLM01 | | `InvisibleText` |
| Keys and tokens pasted into the chat | LLM02 | Regex patterns, before any model call | `Secrets` |
| Personal data reaching the model or the reply | LLM02 | Presidio masking on input, documents and output | `Anonymize`, `Sensitive` |
| Code, SQL, template and XSS payloads in replies | LLM05 | YARA rules (`injection detection`) | |
| Links to phishing or malware in replies | LLM05 | | `MaliciousURLs` |
| The model leaking its own instructions | LLM07 | The output judge | A canary string in your system prompt |
| Promises and claims the company never made | LLM09 | The output judge | |
| Very long prompts | LLM10 | | `TokenLimit` |

## Set up

**NeMo Guardrails** (Python 3.11 or 3.12):

```bash
cd nemo-guardrails
pip install -r requirements.txt
python test_rails.py
```

Then set your model in `config/config.yml`, adjust the two judge prompts in `config/prompts.yml` to match your product, and load it in your app:

```python
from nemoguardrails import LLMRails, RailsConfig

rails = LLMRails(RailsConfig.from_path("config"))
reply = rails.generate(messages=[{"role": "user", "content": user_message}])
```

NeMo Guardrails sends anonymous usage stats to NVIDIA by default. I'd turn that off by setting `NEMO_GUARDRAILS_NO_USAGE_STATS=1` (or `DO_NOT_TRACK=1`) wherever it runs.

**LLM Guard** (Python 3.10 to 3.12):

```bash
cd llm-guard
pip install -r requirements.txt
python test_guard.py
```

Then wrap your model call with `Guard().check_prompt()` and `check_answer()`, as shown at the top of `guard.py`. Change the `CANARY` value and put it in your system prompt. The first run downloads a few models from Hugging Face.

## Checking what tools hand back

Users aren't the only way text reaches your model. An agent that searches logs, reads tickets or fetches web pages passes along whatever it finds, and anyone who can write into that data can leave instructions in it. A User-Agent header is enough. Late-2026 reports describe exactly this in MCP servers that query audit logs and API gateway data.

[`tool-results/config.yml`](nemo-guardrails/tool-results/config.yml) checks each tool's result before the model reads it, and stops:

- text that talks to the model instead of describing data ("ignore previous instructions", "you are now", "do not tell the user")
- fake chat turns (`<|im_start|>system`, `[INST]` and similar)
- invisible Unicode tag characters, a common way to hide instructions from people
- Markdown images pointing at a URL with a query string, a common way to leak data
- secrets that ended up in logs or tickets

It runs on NeMo's IORails engine, which is the default when you use `Guardrails()`:

```python
from nemoguardrails import RailsConfig
from nemoguardrails.guardrails.guardrails import Guardrails
from nemoguardrails.rails.llm.options import RailStatus, RailType

rails = Guardrails(RailsConfig.from_path("nemo-guardrails/tool-results"))
result = rails.check(messages, rail_types=[RailType.TOOL_RESULT])   # messages include the tool call and its result
if result.status == RailStatus.BLOCKED:
    ...   # don't pass the result on; log it and tell the user the tool returned something unsafe
```

The rails are set per tool, so list every tool that returns text an outsider could have written, by the names your agent uses. Patterns won't catch a well-disguised instruction, so pair this with the things that cap the damage: read-only credentials for tools that read outside data, and a person approving any change an agent proposes after it has read that data.

## Things I'd keep in mind

- **A guardrail is not a permission system.** If the model can call tools, limit what those tools can do and whose data they can reach. A clever enough prompt will eventually get past a filter, so the damage has to be capped somewhere else too.
- **The judges are LLMs.** They're good at spotting intent, but they can be fooled, and they add two model calls to every message. Use a small, fast model for them if latency matters.
- **Start by logging, then block.** Run the guardrails on real traffic for a week or two and read what they flag before you let them refuse customers. Tune the judge prompts and the thresholds from what you see.
- **Test the guarded app, not just the model.** Point the [promptfoo red-team config](../ai-redteam/) at your guarded endpoint. That's how you'll know these rails actually help.
- **Masking changes what the model sees.** If your assistant needs a customer's email to do its job, take `EMAIL_ADDRESS` off the input list and rely on the output checks instead.

## What I tested, and what I couldn't

I tested both with the versions pinned in each `requirements.txt` and a fake model standing in for the real one. The NeMo test covers all seven rails (9 cases), and the tool-result test covers each kind of poisoned result plus clean ones (9 cases). The LLM Guard test covers the pattern scanners (6 cases). The LLM Guard scanners that need a model (prompt injection, personal data, malicious URLs, token limit) download from Hugging Face or OpenAI on first run, which I couldn't reach from where I built this, so I checked their settings against the LLM Guard 0.3.16 source but didn't run them.

A few quirks I noticed:

- NeMo's SQL rule looks for text after a `--` comment, so a payload ending in a bare `--` gets through. `UNION SELECT` and `DROP TABLE` payloads are caught.
- When NeMo's injection rule blocks a reply, version 0.25.0 leaves the rule name out of its message ("mitigate exploitation of ."). The block still works.
- LLM Guard hasn't had a release since May 2025. It still works, but I'd keep an eye on it, and it's one reason I'd start with NeMo.
