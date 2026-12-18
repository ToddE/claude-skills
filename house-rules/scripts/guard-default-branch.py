#!/usr/bin/env python3
"""PreToolUse hook for Bash: ask before a git commit or push that targets the default branch.

Reads the hook input on stdin. Prints a permission decision of "ask" when a
command commits on, or pushes to, main, master or the remote's default branch.
Prints nothing otherwise. Any error lets the command through, since the rule
text already tells Claude to ask first.
"""
import json
import os
import re
import shlex
import subprocess
import sys

GIT_OPTIONS_WITH_VALUE = {"-c", "--git-dir", "--work-tree", "--namespace", "--exec-path"}


def git(cwd, *args):
    result = subprocess.run(["git", "-C", cwd, *args], capture_output=True, text=True, timeout=5)
    return result.stdout.strip() if result.returncode == 0 else ""


def default_branches(cwd):
    names = {"main", "master"}
    head = git(cwd, "symbolic-ref", "--quiet", "--short", "refs/remotes/origin/HEAD")
    if head.startswith("origin/"):
        names.add(head[len("origin/"):])
    return names


def tokens(segment):
    try:
        return shlex.split(segment)
    except ValueError:
        return segment.split()


def push_targets(args):
    """Destination branches named on a push command line, or None when it names none."""
    positional = [a for a in args if not a.startswith("-")]
    if any(a in ("--all", "--mirror") for a in args):
        return {"*"}
    if len(positional) < 2:
        return None
    targets = set()
    for spec in positional[1:]:
        spec = spec.lstrip("+")
        dest = spec.split(":", 1)[1] if ":" in spec else spec
        if dest.startswith("refs/heads/"):
            dest = dest[len("refs/heads/"):]
        targets.add(dest)
    return targets


def check(command, cwd):
    for segment in re.split(r"&&|\|\||[;|\n]", command):
        words = tokens(segment.strip())
        while words and re.match(r"^[A-Za-z_][A-Za-z0-9_]*=", words[0]):
            words = words[1:]
        if not words:
            continue
        if words[0] == "cd" and len(words) > 1:
            cwd = os.path.normpath(os.path.join(cwd, os.path.expanduser(words[1])))
            continue
        if os.path.basename(words[0]) != "git":
            continue
        here, i = cwd, 1
        while i < len(words) and words[i].startswith("-"):
            if words[i] == "-C" and i + 1 < len(words):
                here = os.path.normpath(os.path.join(here, os.path.expanduser(words[i + 1])))
                i += 2
            elif words[i] in GIT_OPTIONS_WITH_VALUE:
                i += 2
            else:
                i += 1
        if i >= len(words) or words[i] not in ("commit", "push"):
            continue
        defaults = default_branches(here)
        branch = git(here, "symbolic-ref", "--quiet", "--short", "HEAD")
        if words[i] == "commit" and branch in defaults:
            return f"This commits on {branch}, the default branch."
        if words[i] == "push":
            targets = push_targets(words[i + 1:])
            if targets is None and branch in defaults:
                return f"This pushes {branch}, the default branch."
            if targets and (targets & defaults or "*" in targets):
                return "This pushes to the default branch."
    return None


def main():
    try:
        data = json.load(sys.stdin)
        command = data.get("tool_input", {}).get("command", "")
        if "git" not in command:
            return
        reason = check(command, data.get("cwd") or os.getcwd())
    except Exception:
        return
    if reason:
        print(json.dumps({
            "hookSpecificOutput": {
                "hookEventName": "PreToolUse",
                "permissionDecision": "ask",
                "permissionDecisionReason": reason + " Changes should reach it through a pull request.",
            }
        }))


if __name__ == "__main__":
    main()
