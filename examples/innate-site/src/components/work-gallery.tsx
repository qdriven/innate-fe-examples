import { ProjectCard } from "@/components/project-card";
import { Reveal } from "@/components/reveal";
import { projects } from "@/lib/content";

export function WorkGallery() {
  const [featured, ...rest] = projects;

  return (
    <section id="work" className="scroll-mt-20 border-b border-border/60">
      <div className="mx-auto max-w-[1360px] px-5 py-16 sm:px-8 sm:py-24">
        <Reveal className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 border-b border-border/60 pb-5">
          <div>
            <span className="eyebrow">Selected Work / 精选作品</span>
            <h2 className="display mt-3 text-[clamp(1.65rem,3.2vw,2.6rem)]">
              手上在跑的<span className="emph">东西</span>
            </h2>
          </div>
          <p className="max-w-[46ch] text-[14px] leading-[1.6] text-muted-foreground">
            大多是解决了自己某个具体麻烦的小工具。开源的意义在于：别人遇到同样的麻烦时，可以直接拿去用，或者拿来改。
          </p>
        </Reveal>

        {/* 第一个项目给一张横向大卡：最近在做的事，值得占更多版面 */}
        <div className="mt-8">
          <Reveal>
            <ProjectCard project={featured} variant="wide" />
          </Reveal>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((project, i) => (
            <Reveal key={project.id} delay={i * 55}>
              <ProjectCard project={project} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
