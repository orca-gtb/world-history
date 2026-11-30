# PHASE 1: Daftar Timestamp Bermasalah

73 unit. Tanpa kutipan dialog. `act_frac` = porsi bingkai 10 ms di atas -55 dBFS; `ac_overlap` = porsi unit yang tumpang tindih dengan segmen akustik. Event musik/SFX panjang yang melintasi keheningan adalah pola umum Scribe (label event membentang), jadi EVENT_* adalah petunjuk, bukan kesalahan pasti.

| sumber | id | kelas | waktu (dtk) | durasi | act_frac | ac_overlap | flag |
|---|---|---|---|---|---|---|---|
| wehrmacht | wehrmacht-u001 | MUSIC | 2.24-35.08 | 32.84 | 0.808 | 0.837 | EVENT_LONG |
| wehrmacht | wehrmacht-u003 | SFX | 36.44-45.70 | 9.26 | 0.225 | 0.333 | EVENT_LONG, EVENT_OVER_SILENCE |
| wehrmacht | wehrmacht-u009 | SFX | 67.38-93.70 | 26.32 | 0.361 | 0.437 | EVENT_LONG |
| wehrmacht | wehrmacht-u014 | SFX | 116.34-121.50 | 5.16 | 0.289 | 0.386 | EVENT_LONG, EVENT_OVER_SILENCE |
| wehrmacht | wehrmacht-u020 | SFX | 149.76-160.36 | 10.6 | 0.146 | 0.24 | EVENT_LONG, EVENT_OVER_SILENCE |
| wehrmacht | wehrmacht-u023 | SFX | 170.34-179.88 | 9.54 | 0.543 | 0.634 | EVENT_LONG |
| wehrmacht | wehrmacht-u033 | SFX | 220.76-231.40 | 10.64 | 0.215 | 0.309 | EVENT_LONG, EVENT_OVER_SILENCE |
| wehrmacht | wehrmacht-u038 | SFX | 258.22-269.86 | 11.64 | 0.227 | 0.313 | EVENT_LONG, EVENT_OVER_SILENCE |
| wehrmacht | wehrmacht-u043 | SFX | 291.98-299.52 | 7.54 | 0.416 | 0.55 | EVENT_LONG |
| wehrmacht | wehrmacht-u046 | VOCAL_NONSPEECH | 307.44-317.30 | 9.86 | 0.552 | 0.602 | EVENT_LONG |
| wehrmacht | wehrmacht-u047 | DIALOG | 317.32-322.32 | 5.0 | 1.0 | 1.0 | ZERO_DUR |
| ostheer | ostheer-u001 | MUSIC | 14.86-14.86 | 0.0 | 0.0 | 1.0 | ZERO_DUR |
| ostheer | ostheer-u005 | SFX | 29.94-35.64 | 5.7 | 0.504 | 0.591 | EVENT_LONG |
| ostheer | ostheer-u013 | SFX | 65.62-77.62 | 12.0 | 0.188 | 0.265 | EVENT_LONG, EVENT_OVER_SILENCE |
| ostheer | ostheer-u015 | SFX | 78.68-84.84 | 6.16 | 0.513 | 0.583 | EVENT_LONG |
| ostheer | ostheer-u018 | SFX | 92.16-104.74 | 12.58 | 0.266 | 0.343 | EVENT_LONG, EVENT_OVER_SILENCE |
| ostheer | ostheer-u019 | DIALOG | 104.84-106.12 | 1.28 | 0.961 | 1.0 | ZERO_DUR, COLLAPSED, RATE_TOO_FAST |
| ostheer | ostheer-u020 | SFX | 106.12-112.72 | 6.6 | 0.312 | 0.386 | EVENT_LONG |
| ostheer | ostheer-u025 | SFX | 125.28-131.02 | 5.74 | 0.416 | 0.502 | EVENT_LONG |
| ostheer | ostheer-u030 | SFX | 154.02-163.52 | 9.5 | 0.591 | 0.696 | EVENT_LONG |
| ostheer | ostheer-u033 | SFX | 164.82-173.06 | 8.24 | 0.709 | 0.83 | EVENT_LONG |
| ostheer | ostheer-u038 | SFX | 189.40-195.10 | 5.7 | 0.314 | 0.391 | EVENT_LONG |
| ostheer | ostheer-u042 | SFX | 209.36-218.52 | 9.16 | 0.588 | 0.676 | EVENT_LONG |
| ostheer | ostheer-u047 | SFX | 240.70-247.98 | 7.28 | 0.326 | 0.394 | EVENT_LONG |
| ostheer | ostheer-u056 | MUSIC | 295.94-331.82 | 35.88 | 0.946 | 0.938 | EVENT_LONG |
| us | us-u003 | EVENT_OTHER | 18.96-31.84 | 12.88 | 0.15 | 0.231 | EVENT_LONG, EVENT_OVER_SILENCE |
| us | us-u006 | SFX | 39.96-45.80 | 5.84 | 0.565 | 0.651 | EVENT_LONG |
| us | us-u009 | EVENT_OTHER | 53.24-58.80 | 5.56 | 0.0 | 0.07 | EVENT_LONG, EVENT_OVER_SILENCE |
| us | us-u012 | SFX | 66.50-71.98 | 5.48 | 0.493 | 0.584 | EVENT_LONG |
| us | us-u014 | SFX | 73.10-79.02 | 5.92 | 0.551 | 0.635 | EVENT_LONG |
| us | us-u016 | SFX | 79.90-86.20 | 6.3 | 1.0 | 1.0 | EVENT_LONG |
| us | us-u018 | SFX | 86.70-92.86 | 6.16 | 0.274 | 0.356 | EVENT_LONG, EVENT_OVER_SILENCE |
| us | us-u022 | SFX | 107.64-114.56 | 6.92 | 0.568 | 0.603 | EVENT_LONG |
| us | us-u029 | SFX | 126.94-136.38 | 9.44 | 0.216 | 0.269 | EVENT_LONG, EVENT_OVER_SILENCE |
| us | us-u031 | EVENT_OTHER | 137.14-160.04 | 22.9 | 0.66 | 0.623 | EVENT_LONG |
| us | us-u035 | EVENT_OTHER | 168.44-178.46 | 10.02 | 0.67 | 0.72 | EVENT_LONG |
| us | us-u038 | SFX | 186.64-194.90 | 8.26 | 0.335 | 0.39 | EVENT_LONG |
| us | us-u040 | SFX | 196.14-202.62 | 6.48 | 0.293 | 0.367 | EVENT_LONG, EVENT_OVER_SILENCE |
| us | us-u042 | SFX | 203.70-210.34 | 6.64 | 0.148 | 0.223 | EVENT_LONG, EVENT_OVER_SILENCE |
| us | us-u044 | EVENT_OTHER | 211.60-220.02 | 8.42 | 0.311 | 0.391 | EVENT_LONG |
| us | us-u046 | SFX | 220.92-229.26 | 8.34 | 0.312 | 0.432 | EVENT_LONG |
| us | us-u048 | SFX | 229.98-236.56 | 6.58 | 0.318 | 0.389 | EVENT_LONG |
| us | us-u055 | SFX | 257.38-264.80 | 7.42 | 1.0 | 1.0 | EVENT_LONG |
| us | us-u057 | DIALOG | 265.42-265.42 | 0.0 | 1.0 | 1.0 | ZERO_DUR |
| us | us-u060 | SFX | 272.60-283.62 | 11.02 | 0.185 | 0.226 | EVENT_LONG, EVENT_OVER_SILENCE |
| us | us-u062 | SFX | 285.18-289.76 | 4.58 | 0.129 | 0.238 | EVENT_LONG, EVENT_OVER_SILENCE |
| us | us-u064 | SFX | 291.20-297.04 | 5.84 | 0.275 | 0.36 | EVENT_LONG, EVENT_OVER_SILENCE |
| us | us-u071 | DIALOG | 324.30-325.30 | 1.0 | 1.0 | 1.0 | ZERO_DUR, RATE_TOO_FAST |
| us | us-u073 | DIALOG | 330.16-332.40 | 2.24 | 1.0 | 1.0 | ZERO_DUR |
| soviet | soviet-u001 | MUSIC | 2.76-29.90 | 27.14 | 0.846 | 0.882 | EVENT_LONG |
| soviet | soviet-u005 | EVENT_OTHER | 44.90-58.66 | 13.76 | 0.249 | 0.322 | EVENT_LONG, EVENT_OVER_SILENCE |
| soviet | soviet-u006 | DIALOG | 58.66-59.40 | 0.74 | 1.0 | 1.0 | ZERO_DUR |
| soviet | soviet-u009 | EVENT_OTHER | 74.98-85.12 | 10.14 | 0.165 | 0.255 | EVENT_LONG, EVENT_OVER_SILENCE |
| soviet | soviet-u013 | EVENT_OTHER | 100.06-104.14 | 4.08 | 0.27 | 0.392 | EVENT_LONG, EVENT_OVER_SILENCE |
| soviet | soviet-u015 | EVENT_OTHER | 104.78-109.90 | 5.12 | 0.449 | 0.547 | EVENT_LONG |
| soviet | soviet-u016 | DIALOG | 109.90-109.90 | 0.0 | 1.0 | 1.0 | ZERO_DUR |
| soviet | soviet-u017 | EVENT_OTHER | 109.90-127.16 | 17.26 | 0.216 | 0.308 | EVENT_LONG, EVENT_OVER_SILENCE |
| soviet | soviet-u033 | EVENT_OTHER | 241.32-246.36 | 5.04 | 0.21 | 0.28 | EVENT_LONG, EVENT_OVER_SILENCE |
| soviet | soviet-u044 | EVENT_OTHER | 316.08-321.06 | 4.98 | 0.47 | 0.57 | EVENT_LONG |
| soviet | soviet-u049 | MUSIC | 356.22-356.22 | 0.0 | 1.0 | 1.0 | ZERO_DUR |
| active | active-u001 | MUSIC | 15.54-15.56 | 0.02 | 0.0 | 1.0 | EVENT_OVER_SILENCE |
| active | active-u007 | DIALOG | 49.50-51.10 | 1.6 | 1.0 | 1.0 | ZERO_DUR |
| active | active-u008 | DIALOG | 52.36-56.54 | 4.18 | 0.208 | 0.328 | LONG_WORD, WORD_OVER_SILENCE, PARTIAL_ACOUSTIC_MATCH |
| active | active-u014 | SFX | 82.94-89.58 | 6.64 | 0.104 | 0.179 | EVENT_LONG, EVENT_OVER_SILENCE |
| active | active-u015 | NOISE | 89.58-89.58 | 0.0 | 1.0 | 1.0 | ZERO_DUR |
| active | active-u016 | SFX | 89.58-89.58 | 0.0 | 1.0 | 1.0 | ZERO_DUR |
| active | active-u017 | VOCAL_NONSPEECH | 89.58-89.58 | 0.0 | 1.0 | 1.0 | ZERO_DUR |
| active | active-u022 | DIALOG | 93.28-141.28 | 48.0 | 0.507 | 0.559 | LONG_WORD, LONG_UNIT, RATE_TOO_SLOW |
| active | active-u023 | DIALOG | 146.76-155.28 | 8.52 | 0.592 | 0.65 | LONG_WORD |
| active | active-u025 | SPEECH_UNTRANSCRIBED | 156.30-169.80 | 13.5 | 0.135 | 0.17 | EVENT_LONG, EVENT_OVER_SILENCE |
| active | active-u026 | SPEECH_UNTRANSCRIBED | 169.80-169.84 | 0.04 | 0.25 | 1.0 | EVENT_OVER_SILENCE |
| active | active-u028 | SFX | 170.82-178.86 | 8.04 | 0.301 | 0.363 | EVENT_LONG |
| active | active-u031 | MUSIC | 187.92-226.36 | 38.44 | 0.903 | 0.874 | EVENT_LONG |

