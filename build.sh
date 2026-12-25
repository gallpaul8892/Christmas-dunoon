#!/bin/sh
cd "$(dirname "$0")"
{ cat src/01-page.html; echo '<script type="module">'; cat src/0[2-9]-*.js; echo '</script>'; echo '</body>'; echo '</html>'; } > index.html
ls -la index.html
