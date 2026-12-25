#!/bin/sh
cd "$(dirname "$0")"
{ cat src/01-page.html; echo '<script type="module">'; LC_ALL=C; for f in $(ls src/0[2-9]*.js | LC_ALL=C sort); do cat "$f"; done; echo '</script>'; echo '</body>'; echo '</html>'; } > index.html
ls -la index.html
