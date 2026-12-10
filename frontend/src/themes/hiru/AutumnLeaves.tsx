import { FallingLeaf } from "./FallingLeaf";
import { LeafShadow } from "./LeafShadow";

// 昼の縁側の秋の葉。障子に映る紅葉の影と、ときどき余白に落ちる1枚
export function AutumnLeaves() {
  return (
    <>
      <LeafShadow />
      <FallingLeaf />
    </>
  );
}
