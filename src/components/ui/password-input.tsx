import { EyeClosedIcon, EyeIcon, KeyIcon } from "@phosphor-icons/react";
import type React from "react";
import { useState } from "react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "./input-group";

export function PasswordInput({ ...props }: React.ComponentProps<"input">) {
  const [isVisible, setIsVisible] = useState<boolean>(false);
  return (
    <InputGroup>
      <InputGroupInput type={isVisible ? "text" : "password"} {...props} />

      <InputGroupAddon>
        <KeyIcon />
      </InputGroupAddon>

      <InputGroupAddon align={"inline-end"}>
        <InputGroupButton onClick={() => setIsVisible(!isVisible)}>
          {isVisible ? <EyeIcon /> : <EyeClosedIcon />}
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  );
}
