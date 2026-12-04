"""Pembuat kode QR SVG murni Python (ISO/IEC 18004, mode byte, koreksi M, versi 1-6).

Dibuat saat build Buku Paw tanpa bergantung pada layanan luar maupun paket pihak ketiga.
"""

# Tabel parameter koreksi kesalahan tingkat M untuk versi 1..6:
# (total_data_codewords, ec_codewords_per_block, num_blocks, alignment_positions)
_VERSIONS = {
    1: (16, 10, 1, ()),
    2: (28, 16, 1, (6, 18)),
    3: (44, 26, 1, (6, 22)),
    4: (64, 18, 2, (6, 26)),
    5: (86, 24, 2, (6, 30)),
    6: (108, 16, 4, (6, 34)),
}

_EXP = [0] * 512
_LOG = [0] * 256
_x = 1
for _i in range(255):
    _EXP[_i] = _x
    _LOG[_x] = _i
    _x <<= 1
    if _x & 0x100:
        _x ^= 0x11D
for _i in range(255, 512):
    _EXP[_i] = _EXP[_i - 255]


def _gf_mul(a: int, b: int) -> int:
    if a == 0 or b == 0:
        return 0
    return _EXP[_LOG[a] + _LOG[b]]


def _rs_generator(degree: int) -> list[int]:
    poly = [1]
    for i in range(degree):
        nxt = [0] * (len(poly) + 1)
        root = _EXP[i]
        for j, coef in enumerate(poly):
            nxt[j] ^= coef
            nxt[j + 1] ^= _gf_mul(coef, root)
        poly = nxt
    return poly


def _rs_remainder(data: list[int], ec_len: int) -> list[int]:
    gen = _rs_generator(ec_len)
    rem = list(data) + [0] * ec_len
    for i in range(len(data)):
        factor = rem[i]
        if factor != 0:
            for j in range(1, len(gen)):
                rem[i + j] ^= _gf_mul(gen[j], factor)
    return rem[len(data):]


def _encode_codewords(payload: bytes) -> tuple[int, list[int]]:
    n = len(payload)
    version = None
    for v, (cap, _, _, _) in _VERSIONS.items():
        # 4 bit mode (0100) + 8 bit count + 8*n data bits + 4 bit terminator
        if 4 + 8 + 8 * n <= cap * 8:
            version = v
            break
    if version is None:
        raise ValueError(f'Teks QR terlalu panjang ({n} byte, maks 106 byte)')

    cap, ec_per_block, blocks, _ = _VERSIONS[version]
    bits: list[int] = []

    def push(val: int, length: int) -> None:
        for shift in range(length - 1, -1, -1):
            bits.append((val >> shift) & 1)

    push(0b0100, 4)  # Byte mode
    push(n, 8)
    for b in payload:
        push(b, 8)

    total_bits = cap * 8
    push(0, min(4, total_bits - len(bits)))
    while len(bits) % 8 != 0:
        bits.append(0)

    data = [
        int(''.join(str(bit) for bit in bits[i : i + 8]), 2)
        for i in range(0, len(bits), 8)
    ]
    pad = (0xEC, 0x11)
    idx = 0
    while len(data) < cap:
        data.append(pad[idx % 2])
        idx += 1

    # Bagi menjadi blok (versi 1..6 tingkat M semua bloknya berukuran sama persis).
    block_size = cap // blocks
    data_blocks = [data[i * block_size : (i + 1) * block_size] for i in range(blocks)]
    ec_blocks = [_rs_remainder(blk, ec_per_block) for blk in data_blocks]

    interleaved: list[int] = []
    for i in range(block_size):
        for blk in data_blocks:
            interleaved.append(blk[i])
    for i in range(ec_per_block):
        for blk in ec_blocks:
            interleaved.append(blk[i])
    return version, interleaved


def _place_finder(grid: list[list[int | None]], r0: int, c0: int) -> None:
    size = len(grid)
    for dr in range(-1, 8):
        for dc in range(-1, 8):
            r, c = r0 + dr, c0 + dc
            if not (0 <= r < size and 0 <= c < size):
                continue
            if 0 <= dr <= 6 and 0 <= dc <= 6:
                dark = (
                    dr in (0, 6)
                    or dc in (0, 6)
                    or (2 <= dr <= 4 and 2 <= dc <= 4)
                )
                grid[r][c] = 1 if dark else 0
            else:
                grid[r][c] = 0


def _place_alignment(grid: list[list[int | None]], r0: int, c0: int) -> None:
    for dr in range(-2, 3):
        for dc in range(-2, 3):
            dark = max(abs(dr), abs(dc)) != 1
            grid[r0 + dr][c0 + dc] = 1 if dark else 0


def _format_bits(ec_bits: int, mask: int) -> int:
    data = (ec_bits << 3) | mask
    rem = data << 10
    for shift in range(4, -1, -1):
        if rem & (1 << (shift + 10)):
            rem ^= 0x537 << shift
    return ((data << 10) | rem) ^ 0x5412


def _apply_format(grid: list[list[int]], mask: int) -> None:
    size = len(grid)
    # EC level M = 00
    bits = _format_bits(0b00, mask)

    def bit(i: int) -> int:
        return (bits >> i) & 1

    # Sekitar finder kiri-atas
    coords_a = [
        (8, 0), (8, 1), (8, 2), (8, 3), (8, 4), (8, 5), (8, 7), (8, 8),
        (7, 8), (5, 8), (4, 8), (3, 8), (2, 8), (1, 8), (0, 8),
    ]
    for i, (r, c) in enumerate(coords_a):
        grid[r][c] = bit(14 - i)

    # Bawah kiri (b14..b8) dan kanan atas (b7..b0) sesuai ISO/IEC 18004 Gambar 25.
    for i in range(7):
        grid[size - 1 - i][8] = bit(14 - i)
    for i in range(8):
        grid[8][size - 8 + i] = bit(7 - i)


def _mask_fn(mask: int, r: int, c: int) -> bool:
    if mask == 0:
        return (r + c) % 2 == 0
    if mask == 1:
        return r % 2 == 0
    if mask == 2:
        return c % 3 == 0
    if mask == 3:
        return (r + c) % 3 == 0
    if mask == 4:
        return ((r // 2) + (c // 3)) % 2 == 0
    if mask == 5:
        return ((r * c) % 2) + ((r * c) % 3) == 0
    if mask == 6:
        return (((r * c) % 2) + ((r * c) % 3)) % 2 == 0
    return (((r + c) % 2) + ((r * c) % 3)) % 2 == 0


def _penalty(grid: list[list[int]]) -> int:
    size = len(grid)
    score = 0
    # Aturan 1: deret warna sama >= 5
    for r in range(size):
        run = 1
        for c in range(1, size):
            if grid[r][c] == grid[r][c - 1]:
                run += 1
            else:
                if run >= 5:
                    score += run - 2
                run = 1
        if run >= 5:
            score += run - 2
    for c in range(size):
        run = 1
        for r in range(1, size):
            if grid[r][c] == grid[r - 1][c]:
                run += 1
            else:
                if run >= 5:
                    score += run - 2
                run = 1
        if run >= 5:
            score += run - 2
    # Aturan 2: blok 2x2
    for r in range(size - 1):
        for c in range(size - 1):
            v = grid[r][c]
            if v == grid[r][c + 1] == grid[r + 1][c] == grid[r + 1][c + 1]:
                score += 3
    # Aturan 4: keseimbangan gelap/terang
    dark = sum(sum(row) for row in grid)
    pct = abs(dark * 100 // (size * size) - 50)
    score += (pct // 5) * 10
    return score


def qr_matrix(text: str) -> list[list[int]]:
    version, codewords = _encode_codewords(text.encode('utf-8'))
    size = 17 + 4 * version
    base: list[list[int | None]] = [[None] * size for _ in range(size)]

    _place_finder(base, 0, 0)
    _place_finder(base, 0, size - 7)
    _place_finder(base, size - 7, 0)

    # Timing patterns
    for i in range(8, size - 8):
        bit = 1 if i % 2 == 0 else 0
        if base[6][i] is None:
            base[6][i] = bit
        if base[i][6] is None:
            base[i][6] = bit

    # Alignment patterns
    align = _VERSIONS[version][3]
    for r in align:
        for c in align:
            if base[r][c] is None:
                _place_alignment(base, r, c)

    # Dark module & format reserve
    base[4 * version + 9][8] = 1
    for i in range(9):
        if base[8][i] is None:
            base[8][i] = 0
        if base[i][8] is None:
            base[i][8] = 0
    for i in range(8):
        if base[8][size - 1 - i] is None:
            base[8][size - 1 - i] = 0
        if base[size - 1 - i][8] is None:
            base[size - 1 - i][8] = 0

    is_data = [[base[r][c] is None for c in range(size)] for r in range(size)]

    # Tulis bit data secara zig-zag dari kanan bawah
    stream: list[int] = []
    for byte in codewords:
        for shift in range(7, -1, -1):
            stream.append((byte >> shift) & 1)

    idx = 0
    up = True
    c = size - 1
    while c > 0:
        if c == 6:
            c -= 1
        rows = range(size - 1, -1, -1) if up else range(size)
        for r in rows:
            for dc in (0, -1):
                cc = c + dc
                if is_data[r][cc]:
                    base[r][cc] = stream[idx] if idx < len(stream) else 0
                    idx += 1
        up = not up
        c -= 2

    best_grid: list[list[int]] | None = None
    best_score = 10**9
    for mask in range(8):
        cand = [
            [
                (base[r][c] ^ 1 if (is_data[r][c] and _mask_fn(mask, r, c)) else int(base[r][c] or 0))
                for c in range(size)
            ]
            for r in range(size)
        ]
        _apply_format(cand, mask)
        sc = _penalty(cand)
        if sc < best_score:
            best_score = sc
            best_grid = cand
    assert best_grid is not None
    return best_grid


def qr_svg(url: str, border: int = 2) -> str:
    matrix = qr_matrix(url)
    size = len(matrix)
    total = size + 2 * border
    parts = []
    for r, row in enumerate(matrix):
        for c, bit in enumerate(row):
            if bit:
                parts.append(f'M{c + border} {r + border}h1v1h-1z')
    path = ''.join(parts)
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {total} {total}" '
        f'shape-rendering="crispEdges" role="img" aria-label="QR {url}">'
        f'<rect width="{total}" height="{total}" fill="#fff"/>'
        f'<path d="{path}" fill="#1a1d24"/></svg>'
    )
