/** Draws the shared controls (navy by default) in the brand's own colour inside the clinic area. */
export function ClinicTheme({ color, className, children }: { color: string; className?: string; children: React.ReactNode }) {
  return (
    <div
      className={className}
      style={{
        ["--color-navy-900" as string]: color,
        ["--color-navy-800" as string]: `color-mix(in oklab, ${color} 86%, white)`,
        ["--color-navy-700" as string]: `color-mix(in oklab, ${color} 78%, white)`,
      }}
    >
      {children}
    </div>
  );
}
