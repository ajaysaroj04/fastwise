// Run after `npx cap add android`: copies the notification icon and sets the theme colour.
import { cpSync, mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
const res = 'android/app/src/main/res';
if (!existsSync(res)) { console.error('Run `npx cap add android` first'); process.exit(1); }
mkdirSync(`${res}/drawable`, { recursive: true });
cpSync('resources/ic_stat_fastwise.xml', `${res}/drawable/ic_stat_fastwise.xml`);
const colors = `${res}/values/colors.xml`;
writeFileSync(colors, `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="colorPrimary">#0F766E</color>
    <color name="colorPrimaryDark">#0B5A54</color>
    <color name="colorAccent">#14B8A6</color>
</resources>
`);
// Portrait only – the UI is designed for phones.
const manifest = 'android/app/src/main/AndroidManifest.xml';
let m = readFileSync(manifest, 'utf8');
if (!m.includes('screenOrientation')) m = m.replace('android:name=".MainActivity"', 'android:name=".MainActivity"\n            android:screenOrientation="portrait"');
writeFileSync(manifest, m);
console.log('Android project patched');
