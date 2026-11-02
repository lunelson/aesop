import * as React from "react";

import {
  ActionType,
  ARG_CONTROL_TYPES,
  type Args,
  type ArgTypes,
  type ControlKind,
  type ControlState,
} from "../../../shared/types";
import { useAesopContext } from "../context";
import { getQueryControl } from "../history";

export const buildControls = (
  args: Args,
  argTypes: ArgTypes,
  currentControl: ControlState,
  locationSearch: string,
  onAction: (name: string) => (event: any) => void = () => () => {},
  activeStory?: string,
  defaultStory = "",
): ControlState => {
  const controls: ControlState = {};
  let bgControls = 0;
  Object.keys(args).forEach((argKey) => {
    const argValue = args[argKey];
    if (currentControl[argKey]) {
      controls[argKey] = {
        type: currentControl[argKey].type,
        defaultValue: argValue,
        value: currentControl[argKey].value,
        description: "",
      };
    } else {
      let type: ControlKind = "complex";
      switch (typeof argValue) {
        case "function":
          type = "function";
          break;
        case "boolean":
          type = "boolean";
          break;
        case "number":
          type = "number";
          break;
        case "string":
          type = "string";
          break;
      }
      controls[argKey] = {
        type,
        defaultValue: argValue,
        value: argValue,
        description: "",
      };
    }
  });
  Object.keys(argTypes).forEach((argKey) => {
    const argValue = argTypes[argKey];
    if (argValue && argValue.action) {
      controls[argKey] = {
        type: "action",
        defaultValue: onAction(argKey),
        value: onAction(argKey),
        description: "",
      };
      return;
    }
    if (!argValue?.control?.type) {
      throw new Error("argTypes should have control type specified");
    }
    if (!(ARG_CONTROL_TYPES as readonly string[]).includes(argValue.control.type)) {
      throw new Error(
        `only ${ARG_CONTROL_TYPES.join(
          ", ",
        )} argTypes are supported now. For strings, booleans and numbers use just args.`,
      );
    }
    if (argValue.control.type === "background") {
      bgControls++;
      if (bgControls > 1) {
        throw new Error(
          "There can be only single argType with the type background since it's used to change Aesop's background color.",
        );
      }
    }
    const defaultValue = args[argKey] === undefined ? argValue.defaultValue : args[argKey];
    controls[argKey] = {
      name: argValue.name,
      type: argValue.control.type,
      labels: argValue.control.labels,
      defaultValue,
      options: argValue.options,
      value: currentControl[argKey] ? currentControl[argKey].value : defaultValue,
      description: argValue.description || argKey,
      min: argValue.control.min,
      max: argValue.control.max,
      step: argValue.control.step,
    };
  });
  if (Object.keys(controls).length && locationSearch) {
    const urlValues = getQueryControl(locationSearch, controls, activeStory, defaultStory);
    Object.keys(urlValues).forEach((key) => {
      controls[key].value = urlValues[key].value;
    });
  }
  return controls;
};

export const mapControlProps = (
  control: ControlState,
  argTypes?: ArgTypes,
): { [key: string]: any } => {
  const mappingValue = (key: string, value: any) => {
    if (
      argTypes &&
      argTypes[key] &&
      argTypes[key].mapping &&
      Object.prototype.hasOwnProperty.call(argTypes[key].mapping, value)
    ) {
      return argTypes[key].mapping[value];
    }
    return value;
  };

  const props: { [key: string]: any } = {};
  Object.keys(control).forEach((key) => {
    if (Array.isArray(control[key].value)) {
      props[key] = control[key].value.map((value: any) => mappingValue(key, value));
    } else {
      props[key] = mappingValue(key, control[key].value);
    }
  });
  return props;
};

const ArgsProvider = ({
  component,
  args,
  argTypes,
  defaultStory = "",
}: {
  component: React.FC<any>;
  args: Args;
  argTypes: ArgTypes;
  defaultStory?: string;
}) => {
  const { globalState, dispatch } = useAesopContext();
  React.useEffect(() => {
    const actionLogger = (name: string) => (event: Event) => {
      dispatch({
        type: ActionType.UpdateAction,
        value: { name, event },
        clear: false,
      });
    };
    const controls = buildControls(
      args,
      argTypes,
      globalState.control,
      location.search,
      actionLogger,
      globalState.story,
      defaultStory,
    );
    if (Object.keys(controls).length) {
      if (
        !globalState.controlInitialized ||
        Object.keys(controls).some(
          (key) =>
            !globalState.control[key] || controls[key].value !== globalState.control[key].value,
        )
      ) {
        dispatch({
          type: ActionType.UpdateControl,
          value: controls,
        });
      }
    } else if (!globalState.controlInitialized) {
      dispatch({
        type: ActionType.UpdateControlIntialized,
        value: true,
      });
    }
  }, []);

  if (!globalState.controlInitialized) {
    return null;
  }
  return React.createElement(component, mapControlProps(globalState.control, argTypes));
};

export default ArgsProvider;
