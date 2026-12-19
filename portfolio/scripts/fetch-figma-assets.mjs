// Downloads the images used by the design into client/public/design.
// These Figma links expire 7 days after 8 Dec 2026. After that, export the layers from Figma
// by hand and save them under the same file names.
import { writeFile, mkdir } from 'node:fs/promises';

const assets = {
  'bg-dark-1.png': '5da6da0d-3d44-4544-aef6-2e1309a8f3f3.png',
  'bg-dark-2.png': 'd80d842e-d147-4d1f-85b3-b7a22e9a40d6.png',
  'bg-light-1.png': '35c2383e-c196-4e9c-9ea7-3efcb2eb2e24.png',
  'bg-light-2.png': 'fb02def1-9566-4f95-bae9-6c212ec4f274.png',
  'portrait.png': '24a21ba0-0969-450e-87e4-029624dd9ea0.png',
  'dot-dark.svg': 'b821f7cb-aad6-40d7-a4e7-1e0967daaccc.svg',
  'dot-light.svg': 'b1d08592-e9e5-4d65-957b-f2d0fc90409a.svg',
  'ring-outer-desktop-dark.svg': 'd1e0934b-6f46-4389-b494-cdad92438c32.svg',
  'ring-inner-desktop-dark.svg': 'ae699808-a5f7-4c3c-876b-c1b800ec797c.svg',
  'ring-outer-desktop-light.svg': '56e0082b-cb02-49a2-80fd-2c5bf09d6659.svg',
  'ring-inner-desktop-light.svg': 'db6d4408-3edc-469d-84d5-2481a6b5a423.svg',
  'ring-outer-tablet-dark.svg': '48fa544f-63ac-402a-a574-78445a68e5a6.svg',
  'ring-inner-tablet-dark.svg': '53ca9688-6df9-4131-b868-d1937b35c883.svg',
  'ring-outer-tablet-light.svg': 'afeb4880-27ba-4d74-88fd-dcf854dc1c3f.svg',
  'ring-inner-tablet-light.svg': '767ffab0-770a-4203-b89e-36a56019d375.svg',
  'ring-outer-mobile-dark.svg': '8f80c939-a682-43d5-8161-ebd72d90d4da.svg',
  'ring-inner-mobile-dark.svg': 'c1247ad3-5db4-48eb-b159-9af150aa28a4.svg',
  'ring-outer-mobile-light.svg': 'b3789c0f-0571-4c41-b9fd-80b3703c2c2d.svg',
  'ring-inner-mobile-light.svg': '36780f02-26e2-490e-8df9-4f5a6dd6c7c1.svg',
};

const dir = new URL('../client/public/design/', import.meta.url);
await mkdir(dir, { recursive: true });
let failed = 0;
for (const [name, id] of Object.entries(assets)) {
  try {
    const res = await fetch(`https://www.figma.com/api/mcp/asset/${id}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    await writeFile(new URL(name, dir), Buffer.from(await res.arrayBuffer()));
    console.log('saved', name);
  } catch (err) {
    failed++;
    console.error('failed', name, err.message);
  }
}
if (failed) process.exitCode = 1;
