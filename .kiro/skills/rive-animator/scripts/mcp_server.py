#!/usr/bin/env python3
"""The Rive tools as an MCP server, for agents that do not read skills.

Cursor, Codex, Windsurf, Claude Desktop and any other MCP client can lint RML
and .riv files, plan motion keys, convert SVG or Lottie to RML and build a
scene through this server; each tool runs the same script the skill uses, so
the results match.

    claude mcp add rive-animator -- python3 /path/to/rive-animator-skill/scripts/mcp_server.py

or, in any client's JSON config:

    {"mcpServers": {"rive-animator": {"command": "python3",
      "args": ["/path/to/rive-animator-skill/scripts/mcp_server.py"]}}}

Transport is stdio, one JSON-RPC message per line. `build` needs the Rive CLI
on PATH; everything else is stdlib Python 3.8+.
"""
from __future__ import annotations

import json
import os
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
VERSION = "1.2.0"
PROTOCOLS = ("2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05")
FRAMEWORKS = ["react", "vue", "svelte", "web", "flutter", "swiftui", "android", "react-native", "all"]


def _py(script, *args):
    return [sys.executable, str(HERE / script), *map(str, args)]


def _schema(props):
    return {"type": "object", "properties": props, "required": [k for k, v in props.items() if not v.pop("optional", False)]}


def _keys():
    return {"type": "array", "items": {"type": "string"}, "description": 'frame:value pairs, e.g. ["0:1", "9:0.86", "44:0.8", "76:1"]'}


def _strings(value):
    # a bare string would be split into characters by argv; demand a real list
    if not isinstance(value, list) or not all(isinstance(v, str) for v in value):
        raise TypeError("expected a list of strings")
    return value


TOOLS = {
    "rml_lint": {
        "description": "Lint RML scene files for the defects that build blank, snap at a transition or never play: missing ids, degrees in rotation, exit-time returns that jump, unreachable states. Returns findings with codes and fixes.",
        "inputSchema": _schema({"files": {"type": "array", "items": {"type": "string"}, "description": "scene.rml paths"}}),
        "argv": lambda a: _py("rml_lint.py", "--", *_strings(a["files"])),
    },
    "rive_lint": {
        "description": "Inspect a built .riv binary: artboards, animations, state machines, inputs, listeners, view models, plus defects. With a framework, also prints copy-paste runtime wiring that uses the real names.",
        "inputSchema": _schema({
            "path": {"type": "string", "description": "a built .riv file"},
            "framework": {"type": "string", "enum": FRAMEWORKS, "optional": True},
        }),
        "argv": lambda a: _py("rive_lint.py", *(["-f", a["framework"]] if a.get("framework") else []), "--", a["path"]),
    },
    "motion_flow": {
        "description": "Keyframes through a chain of poses that keep moving between them and hold still only at turning points, so nothing overshoots. Prints RML-ready keys with their cubic handles.",
        "inputSchema": _schema({"keys": _keys()}),
        "argv": lambda a: _py("motion_keys.py", "flow", "--", *_strings(a["keys"])),
    },
    "motion_track": {
        "description": "Keyframes that ease into and out of every pose, stopping at each one. Use for deliberate, separate beats.",
        "inputSchema": _schema({"keys": _keys()}),
        "argv": lambda a: _py("motion_keys.py", "track", "--", *_strings(a["keys"])),
    },
    "motion_wave": {
        "description": "A seamless looping wave (breathing, bobbing, sway). The period must divide the length or the loop pops; that is refused.",
        "inputSchema": _schema({
            "amp": {"type": "number"},
            "period": {"type": "number", "description": "frames; must divide length"},
            "length": {"type": "number", "description": "the animation's duration in frames"},
            "base": {"type": "number", "optional": True},
            "phase": {"type": "number", "optional": True},
        }),
        "argv": lambda a: _py("motion_keys.py", "wave", "--amp", float(a["amp"]), "--period", float(a["period"]),
                              "--length", float(a["length"]),
                              *(["--base", float(a["base"])] if a.get("base") is not None else []),
                              *(["--phase", float(a["phase"])] if a.get("phase") is not None else [])),
    },
    "svg_to_rml": {
        "description": "Convert an SVG into an RML scene, one named shape per element. The art arrives static; animate it after.",
        "inputSchema": _schema({
            "svg": {"type": "string", "description": "source .svg path"},
            "out": {"type": "string", "description": "output .rml path; default prints it", "optional": True},
            "name": {"type": "string", "description": "artboard name", "optional": True},
            "current_color": {"type": "string", "description": "hex used for currentColor", "optional": True},
        }),
        "argv": lambda a: _py("svg2rml.py", *(["-o", a["out"]] if a.get("out") else ["--stdout"]),
                              *(["--name", a["name"]] if a.get("name") else []),
                              *(["--current-color", a["current_color"]] if a.get("current_color") else []), "--", a["svg"]),
    },
    "lottie_to_rml": {
        "description": "Convert a Lottie .json into an RML scene. Shapes and layer names carry over; animation does not.",
        "inputSchema": _schema({
            "lottie": {"type": "string", "description": "source Lottie .json path"},
            "out": {"type": "string", "description": "output .rml path; default prints it", "optional": True},
        }),
        "argv": lambda a: _py("lottie2rml.py", *(["-o", a["out"]] if a.get("out") else ["--stdout"]), "--", a["lottie"]),
    },
    "build": {
        "description": "Build a Rive project folder (rive.yaml + scene.rml) into a .riv with the Rive CLI, once. Run rive_lint on the result.",
        "inputSchema": _schema({"project": {"type": "string", "description": "project folder"}}),
        "argv": lambda a: ["rive", os.path.abspath(a["project"]), "--once"],  # absolute: never read as a flag
    },
}


def call(name, args):
    tool = TOOLS[name]
    try:
        argv = tool["argv"](args)
    except (KeyError, TypeError, ValueError, AttributeError) as error:
        return {"content": [{"type": "text", "text": "bad arguments: %s" % error}], "isError": True}
    try:  # stdin is the protocol stream: the child must never read it
        done = subprocess.run(argv, stdin=subprocess.DEVNULL, capture_output=True, text=True, timeout=300)
    except (OSError, ValueError, TypeError, subprocess.TimeoutExpired) as error:
        return {"content": [{"type": "text", "text": str(error)}], "isError": True}
    text = (done.stdout + done.stderr).strip() or "(no output)"
    # exit 1 is a verdict about the file (lint errors), not a tool failure
    return {"content": [{"type": "text", "text": "%s\n\nexit %d" % (text, done.returncode)}], "isError": done.returncode >= 2}


class RpcError(Exception):
    def __init__(self, code, message):
        super().__init__(message)
        self.code = code


def handle(message):
    method, params = message.get("method"), message.get("params") or {}
    if not isinstance(method, str) or not isinstance(params, dict):
        raise RpcError(-32600, "invalid request")
    if method == "initialize":
        asked = params.get("protocolVersion")
        return {
            "protocolVersion": asked if asked in PROTOCOLS else PROTOCOLS[0],
            "capabilities": {"tools": {}},
            "serverInfo": {"name": "rive-animator", "version": VERSION},
        }
    if method == "ping":
        return {}
    if method == "tools/list":
        return {"tools": [{"name": n, "description": t["description"], "inputSchema": t["inputSchema"]} for n, t in TOOLS.items()]}
    if method == "tools/call":
        name, arguments = params.get("name"), params.get("arguments") or {}
        if not isinstance(name, str) or name not in TOOLS:
            raise RpcError(-32602, "unknown tool %r" % (name,))
        if not isinstance(arguments, dict):
            raise RpcError(-32602, "arguments must be an object")
        return call(name, arguments)
    raise RpcError(-32601, "method not found: %s" % method)


def main():
    for line in sys.stdin:
        if not line.strip():
            continue
        try:
            message = json.loads(line)
        except (ValueError, RecursionError):
            reply = {"jsonrpc": "2.0", "id": None, "error": {"code": -32700, "message": "parse error"}}
        else:
            if not isinstance(message, dict):
                reply = {"jsonrpc": "2.0", "id": None, "error": {"code": -32600, "message": "invalid request"}}
            elif "id" not in message:  # a notification: never answered
                continue
            else:
                try:
                    reply = {"jsonrpc": "2.0", "id": message["id"], "result": handle(message)}
                except RpcError as error:
                    reply = {"jsonrpc": "2.0", "id": message["id"], "error": {"code": error.code, "message": str(error)}}
                except Exception as error:  # one bad request must never take the server down
                    reply = {"jsonrpc": "2.0", "id": message["id"], "error": {"code": -32603, "message": "internal error: %s" % error}}
        sys.stdout.write(json.dumps(reply) + "\n")
        sys.stdout.flush()


if __name__ == "__main__":
    main()
