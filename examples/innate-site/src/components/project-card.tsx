import { ArrowUpRight } from "lucide-react";

import { CoverArt } from "@/components/cover-art";
import type { Project } from "@/lib/content";
import { labelColor, labelSurface } from "@/lib/hue";

function StatusDot({ status }: { status: Project["status"] }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        className="size-[5px] rounded-full"
        style={{
          background:
            status === "experimental"
              ? "var(--signal)"
              : "color-mix(in oklch, var(--foreground) 38%, transparent)",
        }}
        aria-hidden="true"
      />
      {status === "experimental" ? "在做" : "维护中"}
    </span>
  );
}

function TagChip({ tag }: { tag: string }) {
  return (
    <span
      className="inline-flex items-center rounded-full px-2 py-[3px] font-mono text-[10.5px] leading-none tracking-tight"
      style={{
        color: labelColor(tag),
        background: labelSurface(tag),
      }}
    >
      {tag}
    </span>
  );
}

export function ProjectCard({
  project,
  variant = "grid",
}: {
  project: Project;
  /** wide = 横向大卡（封面在左、文字在右）；grid = 常规竖卡。 */
  variant?: "grid" | "wide";
}) {
  const wide = variant === "wide";

  return (
    <a
      href={project.repo}
      target="_blank"
      rel="noreferrer"
      data-card
      className={
        "lift group flex flex-col overflow-hidden rounded-xl border border-border/80 bg-card shadow-[0_1px_2px_rgba(0,0,0,0.025)] focus-visible:outline-2 focus-visible:outline-offset-2 " +
        (wide ? "lg:flex-row" : "")
      }
    >
      <div
        className={
          wide
            ? "relative aspect-[16/10] overflow-hidden border-b border-border/70 lg:aspect-auto lg:w-[42%] lg:border-r lg:border-b-0"
            : "relative aspect-[4/3] overflow-hidden border-b border-border/70"
        }
      >
        <CoverArt
          motif={project.motif}
          seed={project.id}
          slice
          className="absolute inset-0 size-full transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.03]"
        />
      </div>

      <div
        className={
          wide
            ? "flex flex-1 flex-col p-6 sm:p-8 lg:p-10"
            : "flex flex-1 flex-col p-5"
        }
      >
        <div className="flex items-center justify-between gap-3">
          <span className="eyebrow text-[10px]">{project.title}</span>
          <StatusDot status={project.status} />
        </div>

        <h3
          className={
            wide
              ? "mt-3 text-[clamp(1.9rem,3.4vw,2.9rem)] leading-[1.02] font-medium tracking-[-0.045em]"
              : "mt-3 text-[19px] leading-[1.15] font-medium tracking-[-0.035em]"
          }
        >
          {project.name}
        </h3>

        <p
          className={
            wide
              ? "prose-note mt-3 max-w-[40ch] text-[15.5px]"
              : "prose-note mt-2.5 text-[14px]"
          }
        >
          {project.summary}
        </p>

        {wide ? (
          <p className="prose-note mt-3 max-w-[52ch] text-[14px]">
            {project.detail}
          </p>
        ) : null}

        <div className="mt-4 flex flex-wrap gap-1.5">
          {project.tags.slice(0, wide ? 4 : 3).map((tag) => (
            <TagChip key={tag} tag={tag} />
          ))}
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <span className="font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground uppercase">
            {project.language}
          </span>
          <span className="inline-flex items-center gap-1 text-[12.5px] text-muted-foreground transition-colors duration-200 group-hover:text-foreground">
            查看仓库
            <ArrowUpRight className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </a>
  );
}
