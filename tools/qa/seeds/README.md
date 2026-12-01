各職業的種子裝備存檔（`seedgear_<職業>.json`），給 `tools/qa/skill_econ.js` 等量測腳本使用。
重點：**每個職業用自己的種子**。共用的戰士種子含死靈專屬詞綴 `killEssence`，會讓魔力平均被灌高（量測假象）。
用法：`node tools/qa/skill_econ.js <暫存目錄> http://127.0.0.1:8080 - warrior,mage 45 $PWD`（種子目錄填 `-` 即用本目錄）。
BASE 網址結尾不可加斜線（否則 `//src` 會載入兩份模組，造成假失敗）。
