type LogoMarkProps = {
  size?: number;
  priority?: boolean;
  className?: string;
  alt?: string;
};

export function LogoMark({
  size,
  className = "",
  alt = "Apna School",
}: LogoMarkProps) {
  return (
    <img
      src="/logo/logo.png"
      alt={alt}
      className={`object-contain ${className}`}
      style={size ? { width: size, height: "auto" } : undefined}
    />
  );
}
