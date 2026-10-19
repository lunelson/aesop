// @ts-ignore
import { useAesopContext } from "@lunelson/aesop";

function Context() {
  const { globalState } = useAesopContext();
  return <div id="context-div">{JSON.stringify(globalState)}</div>;
}

export default Context;
