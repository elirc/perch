# CSV is a grammar

CSV is not “split lines, then commas.” Delimiters may appear inside quoted fields, quote characters escape by doubling, and records can span physical lines. Treat parsing and serialization as inverse operations and generate adversarial fields—commas, quotes, CRLF, Unicode, and empty values—in property-based tests.
