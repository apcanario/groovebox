# Token report: style.css

## Themes

`:root` is the set `dark`: color-scheme: dark on :root.

## Defined values

Every token starts as primitive. Accept or refuse each proposed semantic name by hand.

| Name | Set | Type | Value | Proposed semantic name |
|---|---|---|---|---|
| `--bg` | dark | color | `#0a0a0c` | color.text.bg |
| `--card` | dark | color | `#18181d` | color.background.card |
| `--line` | dark | color | `#26262d` | color.border.line |
| `--grid` | dark | color | `#1f1f25` | color.background.grid |
| `--text` | dark | color | `#f2f2f4` | color.text.text |
| `--dim` | dark | color | `#8d8d99` | color.text.dim |
| `--mute` | dark | color | `#4a4a55` | color.background.mute |
| `--coral` | dark | color | `#ff6b6b` | color.background.coral |
| `--orange` | dark | color | `#f4a261` | color.background.orange |
| `--teal` | dark | color | `#2a9d8f` | color.background.teal |
| `--blue` | dark | color | `#457b9d` | - |
| `--purple` | dark | color | `#9b5de5` | - |
| `--yellow` | dark | color | `#e9c46a` | color.box-shadow.yellow |
| `--body` | dark | fontFamily | `"DM Sans", sans-serif` | fontFamily.font.body |
| `--hit` | dark | dimension | `48px` | dimension.min-height.hit |
| `--rowhead` | dark | dimension | `76px` | - |
| `--pad` | dark | dimension | `12px` | dimension.space.pad |
| `--r` | dark | dimension | `3px` | dimension.border.r |
| `--gap` | dark | dimension | `2px` | dimension.space.gap |
| `--group` | dark | dimension | `10px` | dimension.space.group |
| `--p16` | dark | number | `-1` | number.opacity.p16 |
| `--p` | dark | number | `0` | number.background.p |
| `--beat` | dark | number | `0` | number.opacity.beat |
| `--c` | sec | alias | `var(--teal)` | alias.background.c |
| `--f` | tile | number | `0` | number.opacity.f |
| `--c` | chip | string | `var(--chip, var(--purple))` | alias.background.c |
| `--chip` | chordtab | alias | `var(--yellow)` | - |
| `--hd` | xy | dimension | `48px` | dimension.top.hd |
| `--ti` | tabs | number | `0` | number.transform.ti |
| `--c` | drumseq-cell | alias | `var(--coral)` | alias.background.c |
| `--c` | vibe | alias | `var(--coral)` | alias.background.c |
| `--c` | drop | alias | `var(--yellow)` | alias.background.c |
| `--hc` | drop | alias | `var(--yellow)` | alias.border.hc |
| `--p` | drop | number | `0` | number.background.p |
| `--hc` | drop-on-pending | alias | `var(--bg)` | alias.border.hc |
| `--rowhead` | tablet-landscape | dimension | `clamp(124px, 12vw, 160px)` | - |
| `--punch` | tablet-landscape | alias | `var(--perform)` | alias.height.punch |
| `--perform` | tablet-landscape | dimension | `68px` | dimension.height.perform |
| `--rowhead` | tablet-portrait | dimension | `clamp(124px, 17vw, 160px)` | - |
| `--punch` | tablet-portrait | dimension | `56px` | alias.height.punch |
| `--dockrow` | tablet-portrait | string | `clamp(48px, 4.7vh, 64px)` | string.grid-template-rows.dockrow |
| `--punch` | max-height-999-98px-tablet-portrait | dimension | `48px` | alias.height.punch |
| `--hd` | drumwhole-xypair-xy | dimension | `30px` | dimension.top.hd |
| `--c` | hstop | alias | `var(--teal)` | alias.background.c |
| `--c` | hchips-chip | alias | `var(--teal)` | alias.background.c |
| `--c` | hchips-chip-latch | alias | `var(--yellow)` | alias.background.c |
| `--deskcol` | min-width-1280px-tablet-landscape-pads | alias | `var(--deskcolp)` | - |

## Hard-coded values that match no token

78 distinct values.

| Type | Value | Count | Properties | Lines |
|---|---|---|---|---|
| color | `#000` | 6 | -webkit-mask, background | 221, 221, 2221, 2227, 2252, 2252 |
| color | `#fff` | 4 | background, border | 171, 753, 2236, 3662 |
| color | `#2c2c34` | 2 | stroke, background | 1169, 2944 |
| color | `#2a2a31` | 1 | background | 3057 |
| color | `#34343e` | 1 | fill | 1228 |
| color | `#ff8a7a` | 1 | color | 3366 |
| color | `rgba(0, 0, 0, 0.6)` | 1 | background | 802 |
| dimension | `8px` | 44 | padding, margin-left, gap, margin-top, left, bottom, right, background, padding-top, padding-bottom, margin, inset, margin-bottom | 257, 264, 274, 292, 468, 515, 561, 676 … |
| dimension | `4px` | 36 | box-shadow, margin-left, gap, padding, margin-top, min-width, padding-top | 188, 315, 382, 440, 540, 550, 716, 795 … |
| dimension | `1px` | 31 | width, box-shadow, border-top, height, padding, gap, border-radius, margin-top, border | 610, 795, 813, 843, 1239, 1245, 1265, 1770 … |
| dimension | `6px` | 29 | gap, padding, top, grid-template-columns, margin-right, margin-left, margin, background-image | 263, 1000, 1063, 1074, 1123, 1123, 1284, 1566 … |
| dimension | `14px` | 21 | line-height, width, height, padding, font-size | 534, 555, 556, 584, 717, 815, 839, 863 … |
| dimension | `15px` | 19 | font-size, width, height | 587, 1085, 1568, 1804, 1880, 1995, 2025, 2086 … |
| dimension | `16px` | 19 | font-size, width, height, padding, background, margin | 840, 1007, 1377, 1378, 1803, 1826, 1952, 1953 … |
| dimension | `64px` | 13 | min-width, height, grid-auto-rows, min-height, grid-template-rows | 367, 413, 1097, 1117, 1409, 1957, 1964, 2010 … |
| dimension | `52px` | 11 | height, min-height, transform | 297, 334, 376, 417, 659, 1439, 1450, 1655 … |
| dimension | `5px` | 11 | padding, background, gap | 217, 218, 218, 783, 1415, 2248, 2249, 2249 … |
| dimension | `11px` | 10 | border-top, border-bottom, font-size, width, height | 313, 314, 356, 385, 386, 405, 532, 919 … |
| dimension | `13px` | 9 | font-size | 576, 777, 1288, 1473, 1790, 1949, 2066, 3651 … |
| dimension | `22px` | 9 | font-size, width, height | 348, 492, 1443, 1444, 1742, 2174, 2604, 3658 … |
| dimension | `26px` | 9 | width, height, font-size | 518, 519, 1423, 1424, 1731, 1732, 2162, 2163 … |
| dimension | `18px` | 8 | border-left, width, height, padding | 312, 318, 319, 786, 787, 815, 2293, 2294 |
| dimension | `96px` | 7 | max-width, min-height | 366, 1670, 1969, 2830, 3151, 3324, 3445 |
| dimension | `104px` | 6 | grid-auto-rows, max-height, grid-template-columns, grid-template-rows | 1097, 1666, 1676, 2138, 2593, 3275 |
| dimension | `14.142px` | 6 | background-size, background-position | 219, 219, 220, 2250, 2250, 2251 |
| dimension | `20px` | 6 | width, height, font-size | 328, 329, 821, 912, 3107, 3108 |
| dimension | `40px` | 5 | height, min-height, flex | 650, 670, 1652, 1674, 1675 |
| dimension | `0.5px` | 4 | background | 3459, 3459, 3459, 3459 |
| dimension | `17px` | 4 | font-size | 1786, 1827, 2512, 3100 |
| dimension | `24px` | 4 | font-size, padding | 427, 815, 2387, 2696 |
| dimension | `28px` | 4 | font-size, min-height, height, top | 433, 1885, 2185, 3162 |
| dimension | `60px` | 4 | grid-auto-rows, grid-template-rows | 2818, 3122, 3127, 3128 |
| dimension | `72px` | 4 | min-width, grid-auto-rows | 1080, 1906, 1976, 2710 |
| dimension | `9px` | 4 | border-right, top, width, background-image | 1155, 1277, 2191, 3585 |
| dimension | `120px` | 3 | min-height, grid-auto-rows | 1214, 2645, 2751 |
| dimension | `19px` | 3 | font-size | 727, 1187, 2479 |
| dimension | `22.627px` | 3 | background-size, background-position | 2222, 2222, 2223 |
| dimension | `32px` | 3 | height | 655, 2713, 3520 |
| dimension | `480px` | 3 | max-width | 106, 810, 1758 |
| dimension | `84px` | 3 | grid-auto-rows | 1661, 2642, 2822 |
| dimension | `-11px` | 2 | margin | 3660, 3660 |
| dimension | `-2px` | 2 | outline-offset | 2546, 3581 |
| dimension | `-8px` | 2 | margin | 3465, 3465 |
| dimension | `11.5px` | 2 | font-size | 2083, 3538 |
| dimension | `126px` | 2 | flex | 894, 928 |
| dimension | `7px` | 2 | gap, width | 2511, 2960 |
| dimension | `80px` | 2 | grid-template-columns, grid-auto-rows | 2593, 2826 |
| dimension | `82px` | 2 | max-height, min-height | 1132, 1972 |
| dimension | `-1.5px` | 1 | margin-top | 1153 |
| dimension | `-1px` | 1 | left | 640 |
| dimension | `-4px` | 1 | box-shadow | 3712 |
| dimension | `100px` | 1 | grid-auto-rows | 1957 |
| dimension | `112px` | 1 | grid-auto-rows | 3202 |
| dimension | `114px` | 1 | width | 3597 |
| dimension | `12.5px` | 1 | font-size | 3490 |
| dimension | `13.5px` | 1 | font-size | 3241 |
| dimension | `150px` | 1 | flex | 3085 |
| dimension | `160px` | 1 | flex | 3386 |
| dimension | `2.5px` | 1 | border | 331 |
| dimension | `240px` | 1 | min-height | 3456 |
| dimension | `300px` | 1 | flex | 3785 |
| dimension | `34px` | 1 | max-height | 1017 |
| dimension | `410px` | 1 | flex | 2731 |
| dimension | `420px` | 1 | width | 3793 |
| dimension | `42px` | 1 | max-height | 3076 |
| dimension | `460px` | 1 | flex | 2731 |
| dimension | `49px` | 1 | top | 1449 |
| dimension | `62px` | 1 | grid-auto-rows | 2815 |
| dimension | `86px` | 1 | grid-template-columns | 3035 |
| dimension | `88px` | 1 | grid-template-columns | 3772 |
| dimension | `98px` | 1 | min-height | 2044 |
| duration | `0.14s` | 1 | transition | 141 |
| duration | `0.2s` | 1 | transition | 1400 |
| fontWeight | `600` | 26 | font-weight | 357, 406, 437, 504, 533, 588, 734, 864 … |
| fontWeight | `700` | 25 | font-weight | 283, 680, 778, 868, 958, 1030, 1086, 1289 … |
| fontWeight | `800` | 18 | font-weight | 349, 428, 493, 728, 822, 913, 1008, 1188 … |
| fontWeight | `400` | 1 | font-weight | 1641 |
| fontWeight | `900` | 1 | font-weight | 2167 |
