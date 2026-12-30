// wg-water-token.js — 自来水 ntAuth 自动提取(试用 0.1.0)
// 请求侧只读: 打开自来水小程序时,从请求头提取 ntAuth 写入正式版存储 wg_water_token,
// 与 wg-water-cron 共用同一存储键,正式版采集自动改用新令牌,免手动粘贴。
// 不修改请求;不记录/不通知令牌值,只报长度。
(function () {
  var K_WTOKEN = "wg_water_token", K_CAP = "wg_water_token_capture";
  function now() { return Date.now(); }
  function loadJ(k) { try { var s = $persistentStore.read(k); return s ? JSON.parse(s) : null; } catch (e) { return null; } }
  function saveJ(k, o) { try { $persistentStore.write(JSON.stringify(o), k); } catch (e) {} }
  try {
    var headers = ($request && $request.headers) || {};
    var token = null;
    for (var name in headers) {
      if (name.toLowerCase() === "ntauth") { token = headers[name]; break; }
    }
    if (token && typeof token === "string" && token.length >= 20) {
      var prev = loadJ(K_WTOKEN) || {};
      var cap = loadJ(K_CAP) || {};
      var changed = prev.value !== token;
      if (changed) {
        saveJ(K_WTOKEN, { value: token, ts: now(), updated: prev.updated || 0 });
      }
      var stale = !cap.ts || (now() - cap.ts > 24 * 3600 * 1000);
      saveJ(K_CAP, { ts: now(), len: token.length, changed: changed });
      if (changed) {
        $notification.post("💧 自来水 token 已自动提取", "", "新令牌已写入正式版存储(长度 " + token.length + "),无需手动粘贴。");
      } else if (stale) {
        $notification.post("💧 自来水 token 提取正常", "", "已抓到令牌(长度 " + token.length + "),与现有相同,无需更新。");
      }
    }
  } catch (e) {}
  $done({});
})();
