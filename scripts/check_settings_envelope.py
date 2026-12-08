#!/usr/bin/env python3
"""check_settings_envelope.py -- independent check of the IDE share-code envelope (HX-16).

Purpose: re-derives the lookup id and opens an envelope printed by the Rust test
`settings_share::tests::print_envelope_for_cross_check`, using Python's `cryptography` (HKDF-SHA256, AES-256-GCM)
and hashlib, following the documented NEXUS-compatible layout. Proves the Rust code matches the written spec.

Input: one line `ENVELOPE <lookup_id> <hex>` on stdin. Code under test is fixed: 3f9a1c0277bed410 (test-only).
Security: test tool only; reads stdin, writes nothing; no secrets (the code is a public test value).
Dependencies: cryptography (pip), Python standard library.
"""
import hashlib
import sys

from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.hkdf import HKDF

CODE = bytes.fromhex("3f9a1c0277bed410")


def main() -> int:
    line = next((l for l in sys.stdin if l.startswith("ENVELOPE ")), None)
    if line is None:
        print("FAIL no ENVELOPE line")
        return 1
    _, lookup, env_hex = line.split()
    env = bytes.fromhex(env_hex)
    want_id = hashlib.sha256(b"nexus-settings share id v1\0" + CODE).digest()[:16].hex()
    ok_id = lookup == want_id
    print(("PASS" if ok_id else "FAIL"), "lookup id matches SHA-256(context || code)[:16]")
    head, iv, ct = env[:25], env[25:37], env[37:]
    ok_head = head[:3] == b"NXE" and head[3] == 1 and head[4] == 1 and head[5:9] == b"\0\0\0\0"
    print(("PASS" if ok_head else "FAIL"), "header NXE v1 kdf1 rounds0")
    key = HKDF(algorithm=hashes.SHA256(), length=32, salt=head[9:25],
               info=b"nexus-settings envelope v1 aes-256-gcm").derive(CODE)
    try:
        plain = AESGCM(key).decrypt(iv, ct, head)
        ok_open = plain == b'{"schema":"p2p-ide-settings/v1","exported_at":0}'
    except Exception:  # noqa: BLE001 - any failure is a FAIL line
        ok_open = False
    print(("PASS" if ok_open else "FAIL"), "AES-256-GCM opens with HKDF key and header as AAD")
    passed = sum([ok_id, ok_head, ok_open])
    print(f"{passed} passed, {3 - passed} failed")
    return 0 if passed == 3 else 1


if __name__ == "__main__":
    sys.exit(main())
