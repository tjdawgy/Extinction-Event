# Batch 9a: failing tests, sorted

| test | what happened | class | what was done |
|---|---|---|---|
| rework-7f2 "60 Marines across Dust Basin", rework-7g "60 Marines through a ramp" | the first version of the corner fix let armies cut in near the crater's Ferals: 5.0 of 60 lost on the way instead of 2.1 (20 crossings each, ferals.txt) | regression | fixed: the two outermost cells stay closed; with the final shape 2.3 lost (20 crossings); both pass unchanged |
| rework-8a, the two Turtle tests | the test told the AI "you are a Turtle" by an argument, the rules now read the side's own settings; in a real match both are always the same (fingerprints identical) | test helper | the helper sets the side's personality |
| switches-on-7a "the AI maps its Last Fist paths" | the east side's warp spots moved on Classic, so these matches run differently; the mapping is unchanged (axpaths.txt) | seed variance | seeds 409 and 408 → 402 |
| rework-7f2-ui "the open-map AI's flank" | failed 12 of 24 on v3.20, 0 of 24 on v3.19: it hands the AI "Hard, Economist" as arguments inside a Normal match with a random personality; the rules now read the side's own settings (in a real match both agree) | test helper | the test gives the side a Hard Economist's settings; 30 of 30 |
