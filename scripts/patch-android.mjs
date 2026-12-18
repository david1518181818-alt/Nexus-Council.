import { readFile, writeFile } from "node:fs/promises";

const path = "android/app/src/main/AndroidManifest.xml";
let xml = await readFile(path, "utf8");
const permission = '    <uses-permission android:name="android.permission.RECORD_AUDIO" />';
if (!xml.includes("android.permission.RECORD_AUDIO")) {
  xml = xml.replace("<application", permission + "\n    <application");
  await writeFile(path, xml);
}
console.log("Android manifest prepared for microphone permission requests.");
