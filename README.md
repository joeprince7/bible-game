# 讀經遊戲

爬梯子抽一款 10 到 20 秒的小遊戲，玩完後看今日經文，也可以遮字背經。不需要安裝或編譯，放上 GitHub Pages 就能玩。

## 要改什麼，改哪個檔

| 想改的內容 | 檔案 |
|---|---|
| 開始日期、開始編號、暫停公告、標題、啟用哪些遊戲 | `config.json` |
| 新約、舊約經文 | `data/new-testament.csv`、`data/old-testament.csv` |
| 完成、未完成的回應（一行一句） | `data/reply-done.txt`、`data/reply-miss.txt` |
| 單一遊戲 | `games/` 裡同名的檔案 |
| 主角的樣子與頭貼 | `games/girl.js`（所有遊戲和首頁共用） |

經文檔每行是「編號,出處,經文」，第一行是標題。編號從 1 開始連續。存檔請用 UTF-8 編碼。

## config.json

- `startDate`、`startNumber`：從這一天開始，第 1 天新約這個編號、第 2 天舊約同一個編號、第 3 天新約下一個編號，依此類推。超過最後一句會回到 1。
- `firstBook`：`"new"` 從新約開始，`"old"` 從舊約開始。
- `paused`：改成 `true`，所有玩家會看到 `pausedText`，而且不能選號碼。
- `notes`：三段管理說明要不要給玩家看。
- `github`：填帳號 `owner` 和專案名稱 `repo`，管理頁面就會出現編輯連結。
- `games`：`on` 開關遊戲，`time` 是秒數，`full` 是三顆星的目標（一半就算完成）。

## 新增遊戲

1. 複製 `games/` 裡任一款，改檔名和裡面的 `id`。格式說明寫在 `games/kit.js` 最上面。
2. 在 `config.json` 的 `games` 加一行，`id` 和檔名相同。

拿掉遊戲只要把 `on` 改成 `false`。梯子上每次 5 款、都不相同；請至少開 6 款：只開 5 款時可能連續抽到同一款，不到 5 款時方塊會出現相同的遊戲。
