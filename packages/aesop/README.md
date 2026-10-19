# @lunelson/aesop

A Vite-native workbench for developing, testing and sharing React components.
A hard fork of [Ladle](https://github.com/tajo/ladle), rebuilt on Vite 8 and Oxc.

```bash
pnpm add -D @lunelson/aesop react react-dom
mkdir -p src
echo "export const World = () => <p>Hey</p>;" > src/hello.stories.tsx
pnpm aesop serve
```

Story format, configuration and differences from Ladle are documented in the
[repository README](https://github.com/lunelson/aesop#readme).
