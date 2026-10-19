import type { Story } from "@lunelson/aesop";
import { useContext } from "react";

import { MyContext } from "../.aesop/components";

export const World: Story = () => {
  const value = useContext(MyContext);
  return <h1>Hello World - {value}</h1>;
};
