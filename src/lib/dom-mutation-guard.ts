/**
 * Browser page translation (and some extensions) replace text nodes behind React's back.
 * React then removes/inserts against nodes that moved, the DOM throws NotFoundError and the
 * whole screen goes blank. Skipping those stale operations keeps the app on screen.
 */
export function installDomMutationGuard() {
  if (typeof Node !== "function" || !Node.prototype) return;
  const proto = Node.prototype as Node & { __omsGuarded?: boolean };
  if (proto.__omsGuarded) return;
  proto.__omsGuarded = true;

  const originalRemoveChild = proto.removeChild;
  proto.removeChild = function <T extends Node>(this: Node, child: T): T {
    if (child.parentNode !== this) {
      console.warn("Lewati penghapusan elemen yang sudah dipindahkan browser.");
      return child;
    }
    return originalRemoveChild.call(this, child) as T;
  };

  const originalInsertBefore = proto.insertBefore;
  proto.insertBefore = function <T extends Node>(this: Node, node: T, reference: Node | null): T {
    if (reference && reference.parentNode !== this) {
      console.warn("Lewati penyisipan di samping elemen yang sudah dipindahkan browser.");
      return node;
    }
    return originalInsertBefore.call(this, node, reference) as T;
  };
}
