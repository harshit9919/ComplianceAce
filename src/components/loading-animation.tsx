import './loading-animation.css';

export function LoadingAnimation() {
  return (
    <div className="flex flex-col items-center justify-center gap-4">
      <div className="shape-loader"></div>
      <p className="text-sm text-muted-foreground animate-pulse">
        Loading Section...
      </p>
    </div>
  );
}
