import { readFile, writeFile } from "node:fs/promises";

const path = "android/app/src/main/AndroidManifest.xml";
let xml = await readFile(path, "utf8");
const permissions = [
  "android.permission.RECORD_AUDIO",
  "android.permission.CAMERA",
  "android.permission.ACCESS_COARSE_LOCATION",
  "android.permission.ACCESS_FINE_LOCATION",
  "android.permission.POST_NOTIFICATIONS"
];
let changed = false;
for (const permission of permissions) {
  if (!xml.includes(permission)) {
    const declaration = `    <uses-permission android:name="${permission}" />`;
    xml = xml.replace("<application", declaration + "\n    <application");
    changed = true;
  }
}
if (changed) await writeFile(path, xml);
console.log("Android manifest prepared for microphone, camera, location and notification permission requests.");
