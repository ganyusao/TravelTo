interface SectionTitleProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
}

export function SectionTitle({ eyebrow, title, subtitle }: SectionTitleProps) {
  return (
    <div className="space-y-2">
      {eyebrow ? (
        <p className="inline-flex items-center gap-2 text-sm font-semibold text-[#128564]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#b54315]" aria-hidden="true" />
          {eyebrow}
        </p>
      ) : null}
      <h2 className="text-2xl font-bold tracking-tight text-[#0b2820] md:text-4xl">
        {title}
      </h2>
      {subtitle ? (
        <p className="max-w-2xl text-base text-[#3d5a52]">{subtitle}</p>
      ) : null}
    </div>
  );
}
