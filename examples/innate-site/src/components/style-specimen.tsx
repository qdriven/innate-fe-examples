import type { DesignStyle } from "@/lib/design-styles";
import { styleVars } from "@/lib/design-styles";

/**
 * 图鉴迷你样张：首页每一格里那块缩略预览。
 *
 * 所有格子的标记完全相同，长相完全交给该款风格的
 * token（inline vars）与 .st-<slug> 签名块——
 * 样张本身就是「同一份首页内容换修饰层」这件事的最小演示。
 */
export function StyleSpecimen({ style }: { style: DesignStyle }) {
  return (
    <div className={`st-${style.slug}`} style={styleVars(style)}>
      <div className="specimen" aria-hidden="true">
        <div className="sp-top">
          <span>INNATE · {style.num}</span>
          <span>{style.en}</span>
        </div>
        <p className="sp-title">
          把 AI 装进
          <br />
          <span className="emph">真能用的</span>工具里。
        </p>
        <div className="sp-row">
          <span className="sp-chip">skills</span>
          <span className="sp-chip">cli</span>
          <span className="sp-cta">进入 →</span>
        </div>
      </div>
    </div>
  );
}
