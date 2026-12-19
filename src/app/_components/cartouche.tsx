/** An inscription panel: white Nastaliq on cobalt, the way names are set into tiled walls. */
export function Cartouche({
  word,
  className = "",
}: {
  word: string;
  className?: string;
}) {
  return (
    <div className={`cartouche ${className}`}>
      <span lang="ur" dir="rtl">
        {word}
      </span>
    </div>
  );
}
