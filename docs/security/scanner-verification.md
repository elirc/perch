# Secret scanner verification exercise

1. On a disposable branch, add a file containing a provider's documented fake test credential.
2. Run gitleaks locally or open a draft PR and confirm the `secrets` job fails.
3. Remove the file and its commit from the disposable branch; never use a real credential.
4. Record the run link in your exercise notes, not in application source.

The repository intentionally does not commit a secret-shaped fixture because scanners inspect Git history, not only the final tree.
