// One outer structure for the readable teaching view and the runnable download.
export function assembleDocument(source,{headExtra='',beforeScript=''}={}){
 const css=source.css.replace(/<\/style/gi,'<\\/style'),js=source.js.replace(/<\/script/gi,'<\\/script');
 return `<!doctype html>
<html lang="ja">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>わたしのWeb作品</title>
${headExtra?headExtra+'\n':''}    <style>
${css}
    </style>
  </head>
  <body>
${source.html}
${beforeScript?beforeScript+'\n':''}    <script>
${js}
    </script>
  </body>
</html>`;
}
export const STRUCTURE_OUTLINE=assembleDocument({
 html:'    <!-- ここへHTMLタブのコードが入ります -->\n    <main>\n      <h1>画面に表示する作品名</h1>\n      <p>ゲームの紹介文</p>\n    </main>',
 css:'      /* ここへCSSタブのコードが入ります */',
 js:'      // ここへJavaScriptタブのコードが入ります'
});
