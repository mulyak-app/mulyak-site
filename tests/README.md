# Tests

These files are not part of the Hugo publish output.

```sh
# one-time, outside the site tree is fine
npm install --prefix /tmp/b3-node jsdom
NODE_PATH=/tmp/b3-node/node_modules node --test tests/*.test.mjs
```

`hugo` must be on `PATH` (Extended 0.172.1).
