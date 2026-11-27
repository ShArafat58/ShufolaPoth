type CropIconProps = { code: string; size?: number; className?: string };

/**
 * 3D crop icon (Microsoft Fluent Emoji, MIT licence) from /public/icons/crops.
 * Falls back to a seedling if a crop has no icon.
 */
export default function CropIcon({ code, size = 40, className = "" }: CropIconProps) {
  return (
    <img
      src={`/icons/crops/${code}.png`}
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      loading="lazy"
      className={`inline-block shrink-0 select-none object-contain ${className}`}
      onError={(event) => {
        const img = event.currentTarget;
        if (!img.src.endsWith("/default.png")) img.src = "/icons/crops/default.png";
      }}
    />
  );
}
