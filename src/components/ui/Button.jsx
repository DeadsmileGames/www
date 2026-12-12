import { LoadingSpinner } from "./LoadingSpinner";

const MINECRAFT_BUTTON_CLASSES = {
  primary: "MC_Button_Primary MC_Style_Green_5",
  secondary: "MC_Button_Secondary MC_Style_Green_5",
  danger: "MC_Button_Primary MCR_Style_Red",
  ghost: "MC_Button_Secondary MC_Button_secondaryOutline",
  player: "MC_Button_Secondary MC_Style_Green_5",
};

export function Button({
  variant = "primary",
  as: As = "button",
  className = "",
  loading = false,
  disabled = false,
  children,
  ...props
}) {
  const classes = new Set([
    "btn",
    `btn--${variant}`,
    "MC_Button",
    MINECRAFT_BUTTON_CLASSES[variant] || MINECRAFT_BUTTON_CLASSES.primary,
    ...String(className).split(/\s+/).filter(Boolean),
  ]);
  const busy = Boolean(loading || props["aria-busy"]);
  const isUnavailable = Boolean(disabled || loading);
  const elementProps =
    As === "button"
      ? { disabled: isUnavailable, "aria-disabled": isUnavailable || undefined }
      : { "aria-disabled": isUnavailable || props["aria-disabled"] || undefined };

  return (
    <As
      className={[...classes].join(" ")}
      {...props}
      {...elementProps}
      aria-busy={busy || undefined}
    >
      <span className="MC_Button_label">
        {loading && <LoadingSpinner />}
        {children}
      </span>
    </As>
  );
}
