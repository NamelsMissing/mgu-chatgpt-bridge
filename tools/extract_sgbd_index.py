#!/usr/bin/env python3
"""Extract the UDS ECU identification table from an EDIABAS T_GRTB.PRG.

EDIABAS group files identify a UDS control unit by reading DID 0xF150 (SGBD index, 3 bytes) and
looking up "<address> <index>" in ZuordnungsTabelleUDS of T_GRTB.PRG. This writes only that
mapping (address -> index -> SGBD variant); names and responsibility columns are left out.

Usage: python3 -I tools/extract_sgbd_index.py /path/to/T_GRTB.PRG pi-source/sgbd-index.json
"""
import json
import re
import struct
import sys


def tables(path):
    raw = open(path, 'rb').read()
    if not raw.startswith(b'@EDIABAS OBJECT'):
        raise ValueError('Not an EDIABAS object file')
    data = bytes(x ^ 0xF7 for x in raw)
    offset = struct.unpack_from('<i', raw, 0x84)[0]
    count = struct.unpack_from('<i', data, offset)[0]
    if not 0 < count < 1000:
        raise ValueError('Unexpected table count')
    out = {}
    for i in range(count):
        p = offset + 4 + i * 0x50
        name = data[p:p + 0x40].split(b'\0')[0].decode('latin1')
        start = struct.unpack_from('<i', data, p + 0x40)[0]
        cols, rows = struct.unpack_from('<ii', data, p + 0x48)
        cells, q = [], start
        for _ in range((rows + 1) * cols):
            end = data.index(b'\0', q)
            cells.append(data[q:end].decode('latin1'))
            q = end + 1
        out[name.upper()] = [cells[r * cols:(r + 1) * cols] for r in range(rows + 1)]
    return out


def extract(path):
    table = tables(path).get('ZUORDNUNGSTABELLEUDS')
    if not table or table[0][:2] != ['ADR_INDEX', 'SGBD']:
        raise ValueError('ZuordnungsTabelleUDS missing or unexpected columns')
    entries = {}
    for row in table[1:]:
        match = re.fullmatch(r'([0-9A-F]{2}) ([0-9A-F]{6})', row[0].strip().upper())
        variant = row[1].strip().upper()
        if not match or not re.fullmatch(r'[A-Z0-9_]{1,40}', variant):
            continue  # wildcard rows ("?? ??????") and empty variants
        address, index = match.groups()
        previous = entries.setdefault(address, {}).get(index)
        if previous and previous != variant:
            raise ValueError('Conflicting variants for ' + row[0])
        entries[address][index] = variant
    return {'schema': 1, 'source': 'EDIABAS T_GRTB ZuordnungsTabelleUDS (22 F150 SGBD-Index)',
            'entries': {a: dict(sorted(v.items())) for a, v in sorted(entries.items())}}


if __name__ == '__main__':
    result = extract(sys.argv[1])
    with open(sys.argv[2], 'w', encoding='ascii') as f:
        json.dump(result, f, sort_keys=True, separators=(',', ':'))
        f.write('\n')
    print(sum(len(v) for v in result['entries'].values()), 'identifications for', len(result['entries']), 'addresses')
