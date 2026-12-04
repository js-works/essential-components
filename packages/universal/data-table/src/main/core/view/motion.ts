export { reducedMotion };

// Whether the user asks for reduced motion: then the view's animations end at once.
function reducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
