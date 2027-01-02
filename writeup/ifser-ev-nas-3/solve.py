#!/usr/bin/env python3
"""Solver: RAID5 torn-write recovery (bay0/1/2.img) -> custody token."""
import hashlib, re, struct, sys, zlib
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

DIR = sys.argv[1] if len(sys.argv) > 1 else "."
OFF, CH, BLK = 1 << 20, 32768, 4096
ORDER = (1, 2, 0)                      # D0=bay1, D1=bay2, D2=bay0
raw = [open(f"{DIR}/bay{i}.img", "rb").read()[OFF:] for i in range(3)]

def stripe_layout(s):                  # left-symmetric, 3 disks
    p = 2 - (s % 3)
    return ORDER[p], [ORDER[(p + 1 + i) % 3] for i in range(2)]

def chunk(disk, s): return raw[disk][s * CH:(s + 1) * CH]
def xor(a, b): return bytes(x ^ y for x, y in zip(a, b))

# 1. assemble logical volume (ext4, 8192 x 4K)
vol = bytearray()
for s in range(len(raw[0]) // CH):
    _, data = stripe_layout(s)
    for d in data: vol += chunk(d, s)
vol = bytes(vol)
assert vol[1080:1082] == b"\x53\xef"

# 2. keyslots: carve KSLT blobs, pick the one named by the intent file
KEY_ID = "b5125b19a47d9d61"            # from /stage/job-0007.intent
key = None
for m in re.finditer(b"KSLT", vol):
    b = vol[m.start():m.start() + 64]
    if len(b) < 52: continue
    if zlib.crc32(b[:48]) == struct.unpack(">I", b[48:52])[0] and \
       hashlib.sha256(b[16:48]).hexdigest()[:16] == KEY_ID:
        key = b[16:48]
assert key, "keyslot not found"

# 3. payload.bin = fs blocks 1160..1207 -> logical chunks 145..150 (records 0..5)
BASE = 1160 * BLK // CH
INTENT_R3 = None                       # filled below if you want hash check
nonce = lambda i: (7).to_bytes(8, "big") + i.to_bytes(4, "big")

def ctr_decrypt(key, n, body):         # GCM keystream starts at counter 2
    e = Cipher(algorithms.AES(key), modes.ECB()).encryptor()
    ks = b"".join(e.update(n + struct.pack(">I", j + 2)) for j in range((len(body) + 15) // 16))
    return bytes(a ^ b for a, b in zip(body, ks))

for i in range(6):
    ci = BASE + i; s, k = ci // 2, ci % 2
    p, data = stripe_layout(s)
    stored = vol[ci * CH:(ci + 1) * CH]
    if stored[:12] == nonce(i):        # data chunk landed
        rec = stored
    else:                              # write-hole: new data only in parity
        rec = xor(chunk(p, s), chunk(data[1 - k], s))
    body = rec[12:12 + 32740]
    pt = ctr_decrypt(key, nonce(i), body)   # tolerant of bit-rot (no tag check)
    for line in pt.split(b"\n"):
        if b"shard" in line: print(i, line.decode())
