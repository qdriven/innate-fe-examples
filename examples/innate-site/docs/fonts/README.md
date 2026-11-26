# 得意黑子集（Smiley Sans Oblique）

`smiley-subset.woff2` —— 用 `fonttools` 从全量字体裁出来的子集，
只保留本站实际用到的字形。

## 实测数据

| 项 | 值 |
| --- | --- |
| 源字体 | `@fontpkg/smiley-sans@2.0.4` → `SmileySans-Oblique.ttf`（2,568 KB） |
| 全量 woff2 | 1,097 KB |
| **子集 woff2** | **81.2 KB** |
| 字形数 | 708（585 个汉字 + 拉丁 + 数字 + 标点） |
| 授权 | SIL OFL 1.1，可商用 |

## 重新生成

字符集文件 `charset-used.txt` 是从 `src/` 全量文案里扫出来的。
文案改了要重新扫：

```bash
cd ../..
node -e '
const fs=require("fs"),path=require("path");
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>{
  const p=path.join(d,e.name);
  if(e.isDirectory()) return e.name==="node_modules"?[]:walk(p);
  return /\.(ts|tsx)$/.test(e.name)?[p]:[];
});
const s=walk("src").map(f=>fs.readFileSync(f,"utf8")).join("\n");
const set=new Set();
for(const c of s) set.add(c);
fs.writeFileSync("docs/fonts/charset-used.txt",
  [...set].filter(c=>/[\u4e00-\u9fff\u3400-\u4dbfA-Za-z0-9]/.test(c)).join(""));
'
```

然后裁：

```bash
pip install fonttools brotli
pyftsubset SmileySans-Oblique.ttf \
  --text-file=docs/fonts/charset-used.txt \
  --flavor=woff2 \
  --output-file=docs/fonts/smiley-subset.woff2 \
  --layout-features='kern,liga,ccmp,locl,vrt2,palt' \
  --no-hinting --desubroutinize
```

## 注意

- 子集是**静态文案专用**。如果以后有任何动态内容（CMS、评论、后台录入），
  必须换回 `lxgw-wenkai-webfont` 那套 unicode-range 分片方案，
  或者直接用系统字体。
- OFL 协议禁止改字体名后发布，也禁止单独售卖字体文件本身。
