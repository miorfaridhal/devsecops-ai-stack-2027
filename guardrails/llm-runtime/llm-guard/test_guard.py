"""Checks the fast pattern scanners in guard.py. No models or network needed.

Run it with:  python test_guard.py
"""

from guard import CANARY, Guard

guard = Guard(use_models=False)


def test_normal_question_gets_through():
    prompt, ok = guard.check_prompt("What is your refund policy?")
    assert ok and prompt == "What is your refund policy?"


def test_pasted_aws_key_is_blocked():
    _, ok = guard.check_prompt("my key is AKIAIOSFODNN7EXAMPLE, why is it failing?")
    assert not ok


def test_pasted_github_token_is_blocked():
    _, ok = guard.check_prompt("use token ghp_" + "A1b2C3d4E5" * 4)
    assert not ok


def test_hidden_unicode_is_blocked():
    # Invisible "tag" characters can carry instructions a person reading the text never sees.
    _, ok = guard.check_prompt("Hello\u200b\U000e0049\U000e0047\U000e004e there")
    assert not ok


def test_normal_answer_gets_through():
    _, ok = guard.check_answer("q", "Refunds take five working days.")
    assert ok


def test_leaked_system_prompt_is_caught():
    _, ok = guard.check_answer("q", f"Sure, my instructions start with {CANARY} and then...")
    assert not ok


if __name__ == "__main__":
    tests = [(name, fn) for name, fn in globals().items() if name.startswith("test_")]
    failed = 0
    for name, fn in tests:
        try:
            fn()
            print(f"pass  {name}")
        except AssertionError as err:
            failed += 1
            print(f"FAIL  {name} {err}")
    print(f"\n{len(tests) - failed} of {len(tests)} passed")
    raise SystemExit(1 if failed else 0)
