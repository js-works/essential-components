export { addAnchorName, removeAnchorName };

// An element's inline `anchor-name` is a list: a button may be the anchor of its tooltip and of its menu (the kits add
// their names the same way). Inline: the names are only known at run time.
function addAnchorName(element: HTMLElement, name: string): void {
  const names = anchorNames(element);

  if (!names.includes(name)) {
    element.style.setProperty('anchor-name', [...names, name].join(', '));
  }
}

function removeAnchorName(element: HTMLElement, name: string): void {
  const names = anchorNames(element).filter((each) => each !== name);

  if (names.length > 0) {
    element.style.setProperty('anchor-name', names.join(', '));
  } else {
    element.style.removeProperty('anchor-name');
  }
}

function anchorNames(element: HTMLElement): string[] {
  return element.style
    .getPropertyValue('anchor-name')
    .split(',')
    .map((name) => name.trim())
    .filter((name) => name !== '' && name !== 'none');
}
