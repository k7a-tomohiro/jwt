// 描画前に保存済みの言語・テーマを適用し、読み込み時のちらつきを防ぐ。
// CSP でインラインスクリプトを禁止しているため、別ファイルとして <head> で同期的に読み込む。
// キー名は src/ui/preferences.ts の STORAGE_KEYS と一致させること。
(function () {
  var root = document.documentElement;
  try {
    var theme = localStorage.getItem('jwt-debugger:theme');
    if (theme === 'light' || theme === 'dark') root.dataset.theme = theme;
    var locale = localStorage.getItem('jwt-debugger:locale');
    if (locale && locale !== 'en') {
      // 翻訳が適用されるまで本文を隠す（src/ui/site.ts が解除する）
      root.classList.add('i18n-pending');
      // スクリプトが失敗しても画面が消えたままにならないようにする
      setTimeout(function () {
        root.classList.remove('i18n-pending');
      }, 1500);
    }
  } catch {
    // ストレージが使えない環境では既定値のまま
  }
})();
