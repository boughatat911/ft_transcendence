import type { ReactNode } from "react";

export type RubberSegmentItem =
  | string
  | {
      value: string;
      label: string;
    };

export type RubberSegmentProps = {
  items: (string | { value: string; label: string })[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  trackColor?: string;
  thumbColor?: string;
  textColor?: string;
  activeTextColor?: string;
  size?: "sm" | "md" | "lg";
  radius?: number;
  inset?: number;
  equalSlots?: boolean;
  stretch?: number;
  squash?: number;
  speed?: number;
  glide?: number;
  draggable?: boolean;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
  children?: ReactNode;
};

declare function RubberSegment(props: RubberSegmentProps): React.JSX.Element;

export default RubberSegment;
