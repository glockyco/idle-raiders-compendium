import "./gameWindow.css";

export function GameWindow({
  title,
  onMove,
  className = "",
  children,
}: {
  title: React.ReactNode;
  // The arrows beside the title, like in the game's raider window.
  onMove?: (step: number) => void;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={"gameWindow " + className}>
      <div className="gameTitle">
        {onMove && (
          <button aria-label="Previous raider" onClick={() => onMove(-1)} />
        )}
        {title}
        {onMove && (
          <button aria-label="Next raider" onClick={() => onMove(1)} />
        )}
      </div>
      {children}
    </div>
  );
}
