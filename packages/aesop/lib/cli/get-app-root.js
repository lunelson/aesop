import path from "path";
import { fileURLToPath } from "url";

const getAppRoot = () => path.join(path.dirname(fileURLToPath(import.meta.url)), "../app");

export default getAppRoot;
