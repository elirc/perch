# Pagination stability

A page boundary is stable only when its continuation refers to the ordered data, not merely a count of rows already seen. Test pagination by inserting a record between requests and checking for both duplicates and omissions. A deterministic secondary key is required when primary sort values can tie.
